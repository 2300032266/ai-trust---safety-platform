import { RiskAssessment, CounterfeitCase, ReviewCase, Transaction, CounterfeitCase as CounterfeitCaseType, ReviewCase as ReviewCaseType } from '../../src/types.js';
import { db } from '../db.js';
import { processRiskScoring } from './riskAgent.js';
import { processCounterfeitInspection } from './counterfeitAgent.js';
import { processReviewModeration } from './reviewAgent.js';
import { generateGeminiReasoning } from '../gemini.ts';

export interface PipelineRequest {
  transaction: Transaction;
  productListing?: {
    productId: string;
    productName: string;
    brand: string;
    claimedBrand: string;
    price: number;
    msrp: number;
    images: string[];
  };
  reviewSample?: {
    reviewId: string;
    reviewerName: string;
    reviewerIp: string;
    reviewerAccountAgeDays: number;
    rating: number;
    reviewTitle: string;
    reviewText: string;
  };
}

export interface PipelineResult {
  pipelineId: string;
  timestamp: string;
  riskAssessment: RiskAssessment;
  counterfeitCase?: CounterfeitCase;
  reviewCase?: ReviewCase;
  holisticMarketplaceScore: number; // 0 - 100
  threatLevel: 'LOW' | 'ELEVATED' | 'HIGH' | 'CRITICAL_THREAT';
  orchestratedActions: string[];
  agentGraphExecution: {
    agentName: string;
    stepOrder: number;
    score: number;
    status: 'PASS' | 'WARNING' | 'ALERT';
    executionTimeMs: number;
  }[];
  executiveReport: string;
  autoEnforcementExecuted: {
    blockSellerAccount: boolean;
    freezeSellerFunds: boolean;
    holdAllProductListings: boolean;
    flagForHumanAnalyst: boolean;
  };
}

export async function runMultiAgentPipeline(request: PipelineRequest): Promise<PipelineResult> {
  const startTime = Date.now();
  const executionGraph = [];

  // Step 1: Risk Agent Execution
  const t1 = Date.now();
  const riskAssessment = await processRiskScoring(request.transaction);
  executionGraph.push({
    agentName: 'Risk Scoring Agent (XGBoost/CatBoost)',
    stepOrder: 1,
    score: riskAssessment.riskScore,
    status: riskAssessment.riskScore > 60 ? ('ALERT' as const) : riskAssessment.riskScore > 35 ? ('WARNING' as const) : ('PASS' as const),
    executionTimeMs: Date.now() - t1
  });

  // Step 2: Counterfeit Agent Execution
  let counterfeitCase: CounterfeitCase | undefined;
  if (request.productListing) {
    const t2 = Date.now();
    counterfeitCase = await processCounterfeitInspection({
      ...request.productListing,
      sellerId: request.transaction.sellerId,
      sellerName: request.transaction.sellerName
    });
    executionGraph.push({
      agentName: 'Authenticity Agent (YOLOv11/CLIP)',
      stepOrder: 2,
      score: counterfeitCase.counterfeitScore,
      status: counterfeitCase.counterfeitScore > 60 ? ('ALERT' as const) : counterfeitCase.counterfeitScore > 35 ? ('WARNING' as const) : ('PASS' as const),
      executionTimeMs: Date.now() - t2
    });
  }

  // Step 3: Review Moderation Agent Execution
  let reviewCase: ReviewCase | undefined;
  if (request.reviewSample) {
    const t3 = Date.now();
    reviewCase = await processReviewModeration({
      ...request.reviewSample,
      productId: request.productListing?.productId || 'PRD-DEFAULT',
      productName: request.productListing?.productName || 'Marketplace Item',
      reviewerId: `USR_${Date.now().toString().slice(-4)}`
    });
    executionGraph.push({
      agentName: 'Review Moderation Agent (RoBERTa/GraphSAGE)',
      stepOrder: 3,
      score: reviewCase.reviewScore,
      status: reviewCase.reviewScore > 60 ? ('ALERT' as const) : reviewCase.reviewScore > 35 ? ('WARNING' as const) : ('PASS' as const),
      executionTimeMs: Date.now() - t3
    });
  }

  // Step 4: Marketplace Safety Decision Agent Synthesis
  const riskWeight = 0.40;
  const counterfeitWeight = counterfeitCase ? 0.35 : 0;
  const reviewWeight = reviewCase ? 0.25 : 0;
  const totalWeight = riskWeight + counterfeitWeight + reviewWeight;

  const rawHolistic = (
    riskAssessment.riskScore * riskWeight +
    (counterfeitCase ? counterfeitCase.counterfeitScore * counterfeitWeight : 0) +
    (reviewCase ? reviewCase.reviewScore * reviewWeight : 0)
  ) / totalWeight;

  const holisticScore = Math.round(rawHolistic);

  let threatLevel: PipelineResult['threatLevel'] = 'LOW';
  if (holisticScore >= 75) threatLevel = 'CRITICAL_THREAT';
  else if (holisticScore >= 55) threatLevel = 'HIGH';
  else if (holisticScore >= 35) threatLevel = 'ELEVATED';

  // Orchestrate Automated Enforcement Actions
  const actions: string[] = [];
  const autoEnforce = {
    blockSellerAccount: false,
    freezeSellerFunds: false,
    holdAllProductListings: false,
    flagForHumanAnalyst: false
  };

  if (holisticScore >= 80 || riskAssessment.riskScore >= 85 || (counterfeitCase && counterfeitCase.counterfeitScore >= 85)) {
    actions.push('CRITICAL: Blocked Seller Account & Issued Account Freeze.');
    actions.push('FINANCIAL: Suspended Pending Payouts & Escrow Funds.');
    actions.push('CATALOG: Placed Immediate Lock on Seller Product Listings.');
    autoEnforce.blockSellerAccount = true;
    autoEnforce.freezeSellerFunds = true;
    autoEnforce.holdAllProductListings = true;
  } else if (holisticScore >= 50) {
    actions.push('WARNING: Escaped Threshold - Route Case to Priority Human Analyst Queue.');
    actions.push('SECURITY: Enforce mandatory 2FA and identity verification re-check on seller.');
    autoEnforce.flagForHumanAnalyst = true;
  } else {
    actions.push('APPROVED: Transaction cleared multi-agent inspection with high confidence.');
  }

  // Step 5: Gemini Executive Report Synthesis
  const prompt = `
You are the Marketplace Safety Chief AI Orchestrator supervising multi-agent threat responses.
Synthesize the cross-agent analysis:
- Order ID: ${request.transaction.orderId} (Seller: ${request.transaction.sellerName})
- Agent 1 Risk Score: ${riskAssessment.riskScore}/100 (${riskAssessment.primaryRiskFactor})
- Agent 2 Counterfeit Score: ${counterfeitCase ? counterfeitCase.counterfeitScore + '/100' : 'N/A'}
- Agent 3 Review Fraud Score: ${reviewCase ? reviewCase.reviewScore + '/100' : 'N/A'}
- Holistic Threat Level: ${holisticScore}/100 (${threatLevel})

Generate a 3-bullet executive investigation briefing highlighting:
1. Primary multi-agent correlation pattern
2. Financial & brand risk exposure
3. Enforcement actions taken
`;

  const executiveReport = await generateGeminiReasoning(
    prompt,
    'You are an executive marketplace trust & safety officer synthesizing multi-agent intelligence.'
  );

  const pipelineResult: PipelineResult = {
    pipelineId: `PIPE-${Date.now().toString().slice(-6)}`,
    timestamp: new Date().toISOString(),
    riskAssessment,
    counterfeitCase,
    reviewCase,
    holisticMarketplaceScore: holisticScore,
    threatLevel,
    orchestratedActions: actions,
    agentGraphExecution: executionGraph,
    executiveReport,
    autoEnforcementExecuted: autoEnforce
  };

  // Add Multi-Agent Decision Audit Log
  db.addAuditLog({
    agentName: 'System Admin',
    action: `MULTI_AGENT_CHAIN_EVALUATED`,
    targetId: request.transaction.orderId,
    details: `Multi-agent chain completed in ${Date.now() - startTime}ms. Holistic Threat Score: ${holisticScore}/100 (${threatLevel}). Actions: ${actions.join(' | ')}.`,
    performer: 'Marketplace Safety Agent Orchestrator',
    confidenceScore: 98,
    status: threatLevel === 'CRITICAL_THREAT' || threatLevel === 'HIGH' ? 'ALERT' : 'SUCCESS'
  });

  return pipelineResult;
}
