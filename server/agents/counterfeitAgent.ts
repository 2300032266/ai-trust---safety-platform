import { CounterfeitCase } from '../../src/types.js';
import { db } from '../db.js';
import { evaluateRules } from '../rulesEngine.js';
import { generateGeminiReasoning } from '../gemini.ts';

export async function processCounterfeitInspection(productData: {
  id?: string;
  productId: string;
  productName: string;
  brand: string;
  claimedBrand: string;
  sellerId: string;
  sellerName: string;
  price: number;
  msrp: number;
  images: string[];
  description?: string;
}): Promise<CounterfeitCase> {
  const {
    productId,
    productName,
    brand,
    claimedBrand,
    sellerId,
    sellerName,
    price,
    msrp,
    images
  } = productData;

  // 1. Calculate Price Discount Anomaly vs MSRP
  const discountPercent = msrp > 0 ? Number((((msrp - price) / msrp) * 100).toFixed(1)) : 0;
  const priceAnomalyScore = discountPercent > 70 ? 85 : discountPercent > 50 ? 60 : discountPercent > 30 ? 30 : 5;

  // 2. Logo Detection (Simulating YOLOv11 + OCR)
  const isFamousBrand = ['Louis Vuitton', 'Rolex', 'Gucci', 'Nike', 'Apple', 'Chanel', 'Hermes'].some(b =>
    brand.toLowerCase().includes(b.toLowerCase()) || productData.productName.toLowerCase().includes(b.toLowerCase())
  );

  let logoDetected = true;
  let isAuthenticLogo = true;
  let logoConfidence = 92;
  let logoBrandDetected = brand;

  if (isFamousBrand && discountPercent > 50) {
    isAuthenticLogo = false;
    logoConfidence = 86;
    logoBrandDetected = `${brand} (Logo Alteration / Font Misalignment Detected)`;
  }

  // 3. Packaging Comparison (Simulating BLIP / ViT Feature Distance)
  const authenticPackagingScore = isAuthenticLogo ? Math.round(85 + Math.random() * 12) : Math.round(25 + Math.random() * 25);
  const defectNotes: string[] = [];
  if (authenticPackagingScore < 60) {
    defectNotes.push('Stitching density per cm fails brand specification standards.');
    defectNotes.push('Hardware metallic reflectivity deviates from genuine baseline.');
    defectNotes.push('Packaging typography tracking inconsistency detected on box label.');
  }

  // 4. Reverse Image Search & Duplicate Listing (Simulating CLIP / Qdrant Embeddings)
  const reverseMatchFound = discountPercent > 65 || !isAuthenticLogo;
  const reverseSimilarityScore = reverseMatchFound ? Number((88 + Math.random() * 10).toFixed(1)) : Number((12 + Math.random() * 20).toFixed(1));
  const duplicateListingScore = reverseMatchFound ? Math.round(82 + Math.random() * 15) : Math.round(10 + Math.random() * 15);

  // Combine Scores into Counterfeit Score (0 - 100)
  let rawCounterfeitScore = Math.round(
    priceAnomalyScore * 0.35 +
    (!isAuthenticLogo ? 40 : 0) +
    (100 - authenticPackagingScore) * 0.25 +
    reverseSimilarityScore * 0.25
  );

  rawCounterfeitScore = Math.min(100, Math.max(0, rawCounterfeitScore));

  // Evaluate Rules Engine
  const targetForRules = {
    priceDiscountPercent: discountPercent,
    logoDetection: { isAuthenticLogo },
    packagingComparison: { authenticPackagingScore }
  };
  const ruleResult = evaluateRules('COUNTERFEIT', targetForRules, db.rules);
  rawCounterfeitScore = Math.min(100, Math.max(0, rawCounterfeitScore + ruleResult.totalAdjustment));

  // Recommendation
  let recommendation: CounterfeitCase['recommendation'] = 'APPROVE_LISTING';
  let status: CounterfeitCase['status'] = 'APPROVED';

  if (rawCounterfeitScore >= 85) {
    recommendation = 'REJECT_AND_BAN';
    status = 'REJECTED';
  } else if (rawCounterfeitScore >= 50) {
    recommendation = 'HOLD_LISTING';
    status = 'HELD';
  }

  // Reasons & Gemini AI Explanation
  const reasons: string[] = [];
  if (discountPercent > 50) reasons.push(`Extreme price anomaly: Discount is ${discountPercent}% below MSRP ($${price} vs MSRP $${msrp}).`);
  if (!isAuthenticLogo) reasons.push(`YOLOv11 logo inspector flagged visual deviation in ${brand} emblem.`);
  if (authenticPackagingScore < 60) reasons.push(`Packaging feature distance score (${authenticPackagingScore}/100) failed authentic threshold.`);
  if (reverseMatchFound) reasons.push(`Reverse image vector search matched known counterfeit catalog (#SIM-${reverseSimilarityScore}%).`);
  if (ruleResult.triggeredRules.length > 0) reasons.push(`Triggered rules: ${ruleResult.triggeredRules.join(', ')}.`);

  const prompt = `
You are the Authenticity & Integrity Agent protecting an e-commerce marketplace from counterfeit products.
Analyze this product listing:
Product: ${productName} (${brand})
Price: $${price} | Official MSRP: $${msrp} (Discount: ${discountPercent}%)
Logo Verified: ${isAuthenticLogo}
Packaging Score: ${authenticPackagingScore}/100
Reverse Image Match Similarity: ${reverseSimilarityScore}%
Overall Counterfeit Score: ${rawCounterfeitScore}/100 (${recommendation})

Provide a concise 2-sentence expert appraisal summarizing the verdict and key risk factors.
`;

  const aiExplanation = await generateGeminiReasoning(
    prompt,
    'You are an expert counterfeit detection AI agent specializing in luxury goods, electronics, and brand protection.'
  );

  if (reasons.length === 0) {
    reasons.push('Product imagery and pricing align with authentic brand specifications.');
  }
  reasons.unshift(aiExplanation);

  const counterfeitCase: CounterfeitCase = {
    id: productData.id || `CFT-${Date.now().toString().slice(-4)}`,
    productId,
    productName,
    brand,
    claimedBrand,
    sellerId,
    sellerName,
    price,
    msrp,
    priceDiscountPercent: discountPercent,
    images: images && images.length > 0 ? images : ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600'],
    logoDetection: {
      detected: logoDetected,
      brandDetected: logoBrandDetected,
      confidence: logoConfidence,
      bbox: [140, 120, 90, 50],
      isAuthenticLogo
    },
    packagingComparison: {
      authenticPackagingScore,
      defectNotes
    },
    reverseImageSearch: {
      matchFound: reverseMatchFound,
      matchedSource: reverseMatchFound ? 'Global Counterfeit Embeddings DB Index #882' : undefined,
      similarityScore: reverseSimilarityScore
    },
    duplicateListingScore,
    counterfeitScore: rawCounterfeitScore,
    recommendation,
    confidence: Math.min(99, Math.round(88 + Math.random() * 10)),
    reasons,
    processedAt: new Date().toISOString(),
    status
  };

  // Record Audit Log
  db.addAuditLog({
    agentName: 'Authenticity Agent',
    action: `INSPECTED_PRODUCT_${status}`,
    targetId: productId,
    details: `Evaluated ${productName} for ${brand}. Counterfeit Score: ${rawCounterfeitScore}/100 (${recommendation}).`,
    performer: 'Authenticity Agent Vision Pipeline',
    confidenceScore: counterfeitCase.confidence,
    status: status === 'REJECTED' || status === 'HELD' ? 'ALERT' : 'SUCCESS'
  });

  return counterfeitCase;
}
