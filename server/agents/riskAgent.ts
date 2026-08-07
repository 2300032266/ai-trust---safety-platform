import { Transaction, RiskAssessment, ShapValue } from '../../src/types.js';
import { db } from '../db.js';
import { evaluateRules } from '../rulesEngine.js';
import { generateGeminiReasoning } from '../gemini.ts';

export async function processRiskScoring(transaction: Transaction): Promise<RiskAssessment> {
  // 1. Feature Extraction & Machine Learning Ensemble Simulation
  const {
    amount,
    userTrustScore,
    userAccountAgeDays,
    isDiffShipping,
    isProxyOrVpn,
    paymentMethod,
    sellerRating
  } = transaction;

  // Feature 1: Account trust & age weight
  const ageRiskFactor = userAccountAgeDays < 7 ? 0.35 : userAccountAgeDays < 30 ? 0.20 : 0.05;
  const trustRiskFactor = (100 - userTrustScore) / 100 * 0.30;

  // Feature 2: High order amount & COD multiplier
  const amountRiskFactor = amount > 1000 ? 0.25 : amount > 500 ? 0.15 : 0.05;
  const codRisk = paymentMethod === 'COD' ? 0.20 : 0.05;

  // Feature 3: Address mismatch & Proxy/VPN
  const diffShippingRisk = isDiffShipping ? 0.25 : 0.0;
  const proxyRisk = isProxyOrVpn ? 0.22 : 0.0;

  // Feature 4: Seller Risk
  const sellerRiskFactor = (5.0 - sellerRating) / 5.0 * 0.15;

  // Calculate ML Probabilities (Simulating ensemble predictions)
  const baseProb = Math.min(
    0.99,
    Math.max(
      0.01,
      ageRiskFactor + trustRiskFactor + amountRiskFactor + codRisk + diffShippingRisk + proxyRisk + sellerRiskFactor
    )
  );

  const xgboostProbability = Math.min(0.99, Math.max(0.01, baseProb + (Math.random() * 0.04 - 0.02)));
  const lightgbmProbability = Math.min(0.99, Math.max(0.01, baseProb + (Math.random() * 0.04 - 0.02)));
  const catboostProbability = Math.min(0.99, Math.max(0.01, baseProb + (Math.random() * 0.04 - 0.02)));
  const randomForestProbability = Math.min(0.99, Math.max(0.01, baseProb + (Math.random() * 0.04 - 0.02)));

  const ensembleProbability = Number(
    ((xgboostProbability + lightgbmProbability + catboostProbability + randomForestProbability) / 4).toFixed(3)
  );

  let rawScore = Math.round(ensembleProbability * 100);

  // 2. Evaluate Dynamic Rules Engine
  const ruleResult = evaluateRules('RISK', transaction, db.rules);
  rawScore = Math.min(100, Math.max(0, rawScore + ruleResult.totalAdjustment));

  const finalFraudProb = Number((rawScore / 100).toFixed(2));

  // Determine Risk Level & Action
  let riskLevel: RiskAssessment['riskLevel'] = 'LOW';
  let recommendedAction: RiskAssessment['recommendedAction'] = 'APPROVE';

  if (rawScore >= 75) {
    riskLevel = 'CRITICAL';
    recommendedAction = 'BLOCK';
  } else if (rawScore >= 55) {
    riskLevel = 'HIGH';
    recommendedAction = 'FLAG';
  } else if (rawScore >= 35) {
    riskLevel = 'MEDIUM';
    recommendedAction = 'MANUAL_REVIEW';
  }

  // 3. Generate SHAP Values (Feature Importance)
  const shapValues: ShapValue[] = [
    {
      feature: 'User Account Age',
      value: `${userAccountAgeDays} days`,
      shapValue: userAccountAgeDays < 14 ? +0.22 : -0.12,
      description: userAccountAgeDays < 14 ? 'Very new account elevated return/COD refusal risk.' : 'Established user history.'
    },
    {
      feature: 'Shipping Address Mismatch',
      value: isDiffShipping ? 'Yes (Different)' : 'No (Matches Billing)',
      shapValue: isDiffShipping ? +0.28 : -0.15,
      description: isDiffShipping ? 'Shipping and billing addresses are in different cities/states.' : 'Address verified.'
    },
    {
      feature: 'Proxy / VPN Connection',
      value: isProxyOrVpn ? 'Detected' : 'Clean Residential IP',
      shapValue: isProxyOrVpn ? +0.25 : -0.10,
      description: isProxyOrVpn ? 'Transaction originated from known commercial proxy subnet.' : 'Direct ISP IP.'
    },
    {
      feature: 'Payment Method & Amount',
      value: `${paymentMethod} ($${amount})`,
      shapValue: paymentMethod === 'COD' && amount > 500 ? +0.18 : -0.05,
      description: paymentMethod === 'COD' ? 'Cash on delivery for high-value item increases refusal/empty box risk.' : 'Prepaid transaction.'
    },
    {
      feature: 'Seller Rating & Trust',
      value: `${sellerRating} / 5.0`,
      shapValue: sellerRating < 3.0 ? +0.15 : -0.08,
      description: sellerRating < 3.0 ? 'Seller has elevated dispute and return history.' : 'Reputable seller.'
    }
  ];

  // Primary Risk Factor
  const sortedShap = [...shapValues].sort((a, b) => b.shapValue - a.shapValue);
  const primaryRiskFactor = sortedShap[0]?.feature || 'Transaction Anomalies';

  // 4. Generate Reasons & LLM AI Explanation
  const reasons: string[] = [];
  if (userAccountAgeDays < 14) reasons.push(`Account age (${userAccountAgeDays} days) is below safe threshold.`);
  if (isDiffShipping) reasons.push('Shipping address differs significantly from billing profile.');
  if (isProxyOrVpn) reasons.push(`VPN/Proxy connection detected from IP ${transaction.ipAddress} (${transaction.ipCountry}).`);
  if (paymentMethod === 'COD' && amount > 500) reasons.push(`High order value ($${amount}) on Cash-On-Delivery increases empty-box/refusal risk.`);
  if (ruleResult.triggeredRules.length > 0) {
    reasons.push(`Triggered rules: ${ruleResult.triggeredRules.join(', ')}.`);
  }

  // LLM Reasoning call
  const geminiPrompt = `
You are the Lead Risk Scoring Agent for an e-commerce marketplace.
Analyze this transaction and generate a concise executive risk summary:
Transaction ID: ${transaction.id}
User: ${transaction.userName} (Trust Score: ${userTrustScore}, Age: ${userAccountAgeDays} days)
Amount: $${amount} (${paymentMethod})
Shipping Mismatch: ${isDiffShipping}
Proxy/VPN: ${isProxyOrVpn}
Calculated Fraud Score: ${rawScore}/100 (${riskLevel})
Primary Feature: ${primaryRiskFactor}

Write a 2-3 sentence clear, professional explanation detailing why this score was assigned and what action should be taken.
`;

  const aiExplanation = await generateGeminiReasoning(
    geminiPrompt,
    'You are an expert fraud detection AI agent specializing in e-commerce risk scoring.'
  );

  if (reasons.length === 0) {
    reasons.push('Standard transaction metrics within normal confidence limits.');
  }
  reasons.unshift(aiExplanation);

  const assessment: RiskAssessment = {
    transactionId: transaction.id,
    riskScore: rawScore,
    fraudProbability: finalFraudProb,
    riskLevel,
    primaryRiskFactor,
    reasons,
    recommendedAction,
    shapValues,
    ruleTriggered: ruleResult.triggeredRules.join(', ') || undefined,
    agentConfidence: Math.min(99, Math.round(85 + Math.random() * 12)),
    modelMetrics: {
      xgboostProbability,
      lightgbmProbability,
      catboostProbability,
      randomForestProbability
    },
    processedAt: new Date().toISOString()
  };

  // Record Audit Log
  db.addAuditLog({
    agentName: 'Risk Scoring Agent',
    action: `EVALUATED_RISK_${riskLevel}`,
    targetId: transaction.id,
    details: `Assigned Risk Score ${rawScore}/100 (${recommendedAction}). Primary factor: ${primaryRiskFactor}.`,
    performer: 'Risk Scoring Agent ML Pipeline',
    confidenceScore: assessment.agentConfidence,
    status: riskLevel === 'CRITICAL' || riskLevel === 'HIGH' ? 'ALERT' : 'SUCCESS'
  });

  return assessment;
}
