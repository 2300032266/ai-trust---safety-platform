export type UserRole = 'ADMIN' | 'SAFETY_ANALYST' | 'SELLER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  orderId: string;
  userId: string;
  userName: string;
  userTrustScore: number;
  userAccountAgeDays: number;
  sellerId: string;
  sellerName: string;
  sellerRating: number;
  amount: number;
  paymentMethod: 'CREDIT_CARD' | 'COD' | 'DIGITAL_WALLET' | 'BANK_TRANSFER';
  shippingAddress: string;
  billingAddress: string;
  isDiffShipping: boolean;
  ipAddress: string;
  ipCountry: string;
  deviceId: string;
  deviceFingerprint: string;
  isProxyOrVpn: boolean;
  orderItems: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
  }[];
  createdAt: string;
  status: 'PENDING' | 'APPROVED' | 'FLAGGED' | 'BLOCKED';
}

export interface ShapValue {
  feature: string;
  value: number | string;
  shapValue: number; // positive increases fraud risk, negative decreases
  description: string;
}

export interface RiskAssessment {
  transactionId: string;
  riskScore: number; // 0 - 100
  fraudProbability: number; // 0.0 - 1.0
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  primaryRiskFactor: string;
  reasons: string[];
  recommendedAction: 'APPROVE' | 'MANUAL_REVIEW' | 'FLAG' | 'BLOCK';
  shapValues: ShapValue[];
  ruleTriggered?: string;
  agentConfidence: number; // 0 - 100
  modelMetrics: {
    xgboostProbability: number;
    lightgbmProbability: number;
    catboostProbability: number;
    randomForestProbability: number;
  };
  processedAt: string;
}

export interface CounterfeitCase {
  id: string;
  productId: string;
  productName: string;
  brand: string;
  claimedBrand: string;
  sellerId: string;
  sellerName: string;
  price: number;
  msrp: number;
  priceDiscountPercent: number;
  images: string[];
  logoDetection: {
    detected: boolean;
    brandDetected: string;
    confidence: number;
    bbox?: [number, number, number, number]; // x, y, width, height
    isAuthenticLogo: boolean;
  };
  packagingComparison: {
    authenticPackagingScore: number; // 0 - 100
    defectNotes: string[];
  };
  reverseImageSearch: {
    matchFound: boolean;
    matchedSource?: string;
    similarityScore: number; // 0 - 100
  };
  duplicateListingScore: number; // 0 - 100
  counterfeitScore: number; // 0 - 100
  recommendation: 'APPROVE_LISTING' | 'HOLD_LISTING' | 'REJECT_AND_BAN';
  confidence: number;
  reasons: string[];
  processedAt: string;
  status: 'UNDER_REVIEW' | 'HELD' | 'APPROVED' | 'REJECTED';
}

export interface ReviewCase {
  id: string;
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
  reviewTimestamp: string;
  sentimentScore: number; // -1.0 to 1.0
  aiGeneratedProbability: number; // 0 - 100
  repeatedTextSimilarity: number; // 0 - 100
  burstActivityDetected: boolean;
  ringMemberDetected: boolean;
  ringId?: string;
  reviewScore: number; // 0 - 100 (Suspicion level)
  classification: 'GENUINE' | 'SPAM' | 'AI_GENERATED' | 'REVIEW_FARM' | 'REVIEW_RING';
  reasons: string[];
  recommendedAction: 'KEEP' | 'FLAG_FOR_REVIEW' | 'REMOVE_REVIEW' | 'SUSPEND_REVIEWER';
  confidence: number;
  processedAt: string;
}

export interface Seller {
  id: string;
  name: string;
  email: string;
  brandName: string;
  trustScore: number; // 0 - 100
  totalListings: number;
  heldListings: number;
  totalOrders: number;
  returnRatePercent: number;
  chargebackRatePercent: number;
  verificationStatus: 'VERIFIED' | 'PENDING' | 'SUSPECTED' | 'SUSPENDED';
  joinedDate: string;
}

export interface RuleCondition {
  field: string;
  operator: 'EQUALS' | 'NOT_EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'CONTAINS' | 'IN';
  value: any;
}

export interface Rule {
  id: string;
  name: string;
  category: 'RISK' | 'COUNTERFEIT' | 'REVIEW';
  description: string;
  conditions: RuleCondition[];
  conditionLogic: 'AND' | 'OR';
  action: string;
  scoreImpact: number; // Score adjustment +/-
  enabled: boolean;
  creatorRole?: UserRole;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  agentName: 'Risk Scoring Agent' | 'Authenticity Agent' | 'Review Moderation Agent' | 'Rules Engine' | 'System Admin';
  action: string;
  targetId: string; // Order, Product, Review, or Rule ID
  details: string;
  performer: string;
  confidenceScore?: number;
  status: 'SUCCESS' | 'WARNING' | 'ALERT';
}

export interface ModelMetrics {
  name: string;
  category: 'Fraud' | 'Counterfeit' | 'Review';
  precision: number;
  recall: number;
  f1Score: number;
  rocAuc?: number;
  mAP?: number;
  accuracy?: number;
}

export interface SystemMetrics {
  totalTransactionsToday: number;
  flaggedTransactionsToday: number;
  totalListingsScreened: number;
  counterfeitsBlocked: number;
  totalReviewsModerated: number;
  fakeReviewsRemoved: number;
  avgResponseTimeMs: number;
  activeAgentsCount: number;
  systemHealth: 'OPTIMAL' | 'DEGRADED' | 'ATTENTION_REQUIRED';
}
