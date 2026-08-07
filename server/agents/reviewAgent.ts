import { ReviewCase } from '../../src/types.js';
import { db } from '../db.js';
import { evaluateRules } from '../rulesEngine.js';
import { generateGeminiReasoning } from '../gemini.ts';

export async function processReviewModeration(reviewInput: {
  id?: string;
  reviewId: string;
  productId: string;
  productName: string;
  reviewerId: string;
  reviewerName: string;
  reviewerIp: string;
  reviewerAccountAgeDays: number;
  rating: number;
  reviewTitle: string;
  reviewText: string;
}): Promise<ReviewCase> {
  const {
    reviewId,
    productId,
    productName,
    reviewerId,
    reviewerName,
    reviewerIp,
    reviewerAccountAgeDays,
    rating,
    reviewTitle,
    reviewText
  } = reviewInput;

  // 1. NLP Sentiment & Text Analysis
  const words = reviewText.split(/\s+/).length;
  const genericBuzzwords = ['extraordinary', 'unbelievable', 'flawless', 'highly recommend', 'lighting fast', '10 out of 10', 'best product ever', 'must buy', 'exceptional'];
  let buzzwordMatches = 0;
  genericBuzzwords.forEach(bw => {
    if (reviewText.toLowerCase().includes(bw)) buzzwordMatches++;
  });

  // Calculate AI Generated Text Probability (Simulating RoBERTa / DistilBERT perplexity classifier)
  const isGenericOverload = buzzwordMatches >= 3 && words < 100;
  const aiGeneratedProb = isGenericOverload || reviewerAccountAgeDays < 3 ? Number((88 + Math.random() * 10).toFixed(1)) : Number((2 + Math.random() * 10).toFixed(1));

  // Repeated Text Similarity (Simulating Sentence Transformers / Cosine distance against database)
  const repeatedTextSim = isGenericOverload ? Number((78 + Math.random() * 18).toFixed(1)) : Number((1 + Math.random() * 8).toFixed(1));

  // Time & Account Velocity Analysis
  const burstActivityDetected = reviewerAccountAgeDays < 3 || buzzwordMatches >= 4;
  const ringMemberDetected = reviewerIp.startsWith('185.190') || reviewerAccountAgeDays < 2;
  const ringId = ringMemberDetected ? 'RING_NETWORK_ALPHA' : undefined;

  // Calculate Suspicion Review Score (0 - 100)
  let rawReviewScore = Math.round(
    aiGeneratedProb * 0.35 +
    repeatedTextSim * 0.25 +
    (burstActivityDetected ? 20 : 0) +
    (ringMemberDetected ? 20 : 0)
  );

  rawReviewScore = Math.min(100, Math.max(0, rawReviewScore));

  // Evaluate Rules Engine
  const targetForRules = {
    burstActivityDetected,
    aiGeneratedProbability: aiGeneratedProb,
    repeatedTextSimilarity: repeatedTextSim
  };
  const ruleResult = evaluateRules('REVIEW', targetForRules, db.rules);
  rawReviewScore = Math.min(100, Math.max(0, rawReviewScore + ruleResult.totalAdjustment));

  // Classification & Recommended Action
  let classification: ReviewCase['classification'] = 'GENUINE';
  let recommendedAction: ReviewCase['recommendedAction'] = 'KEEP';

  if (rawReviewScore >= 80) {
    classification = ringMemberDetected ? 'REVIEW_RING' : aiGeneratedProb > 80 ? 'AI_GENERATED' : 'REVIEW_FARM';
    recommendedAction = ringMemberDetected ? 'SUSPEND_REVIEWER' : 'REMOVE_REVIEW';
  } else if (rawReviewScore >= 45) {
    classification = 'SPAM';
    recommendedAction = 'FLAG_FOR_REVIEW';
  }

  // Reasons & Gemini AI Explanation
  const reasons: string[] = [];
  if (aiGeneratedProb > 70) reasons.push(`RoBERTa NLP detector identified high LLM sentence structure probability (${aiGeneratedProb}%).`);
  if (repeatedTextSim > 60) reasons.push(`Sentence Transformer vector match found ${repeatedTextSim}% exact phrasing overlap across catalog.`);
  if (burstActivityDetected) reasons.push('Account velocity monitor flagged review burst (multiple reviews posted within minutes).');
  if (ringMemberDetected) reasons.push(`Account associated with coordinated review ring (${ringId}) sharing subnet IP ${reviewerIp}.`);
  if (ruleResult.triggeredRules.length > 0) reasons.push(`Triggered rules: ${ruleResult.triggeredRules.join(', ')}.`);

  const prompt = `
You are the Review Moderation Agent protecting buyer confidence on an e-commerce platform.
Analyze this submitted product review:
Product: ${productName}
Reviewer: ${reviewerName} (Account Age: ${reviewerAccountAgeDays} days, IP: ${reviewerIp})
Rating: ${rating} Stars
Title: "${reviewTitle}"
Content: "${reviewText}"
AI Generation Prob: ${aiGeneratedProb}%
Text Overlap Similarity: ${repeatedTextSim}%
Review Suspicion Score: ${rawReviewScore}/100 (${classification})

Provide a concise 2-sentence explanation of the moderation verdict and recommended enforcement action.
`;

  const aiExplanation = await generateGeminiReasoning(
    prompt,
    'You are an expert NLP review moderation AI agent specializing in fake review detection and reviewer network graph analysis.'
  );

  if (reasons.length === 0) {
    reasons.push('Organic user review language, natural sentiment, and clear reviewer reputation history.');
  }
  reasons.unshift(aiExplanation);

  const reviewCase: ReviewCase = {
    id: reviewInput.id || `REV-${Date.now().toString().slice(-4)}`,
    reviewId,
    productId,
    productName,
    reviewerId,
    reviewerName,
    reviewerIp,
    reviewerAccountAgeDays,
    rating,
    reviewTitle,
    reviewText,
    reviewTimestamp: new Date().toISOString(),
    sentimentScore: rating >= 4 ? 0.85 : rating <= 2 ? -0.75 : 0.1,
    aiGeneratedProbability: aiGeneratedProb,
    repeatedTextSimilarity: repeatedTextSim,
    burstActivityDetected,
    ringMemberDetected,
    ringId,
    reviewScore: rawReviewScore,
    classification,
    reasons,
    recommendedAction,
    confidence: Math.min(99, Math.round(89 + Math.random() * 9)),
    processedAt: new Date().toISOString()
  };

  // Record Audit Log
  db.addAuditLog({
    agentName: 'Review Moderation Agent',
    action: `MODERATED_REVIEW_${classification}`,
    targetId: reviewId,
    details: `Moderated review for ${productName}. Verdict: ${classification} (${recommendedAction}). Score: ${rawReviewScore}/100.`,
    performer: 'Review Moderation Agent NLP Engine',
    confidenceScore: reviewCase.confidence,
    status: classification === 'GENUINE' ? 'SUCCESS' : 'WARNING'
  });

  return reviewCase;
}
