import { Transaction, CounterfeitCase, ReviewCase, Seller, Rule, AuditLog, User } from '../src/types.js';
import { defaultRules } from './rulesEngine.js';

// Seed Initial Users
export const users: User[] = [
  {
    id: 'USR_101',
    name: 'Sarah Connor',
    email: 'sarah.c@trustmarket.io',
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    createdAt: '2025-01-10T08:00:00Z'
  },
  {
    id: 'USR_102',
    name: 'Alex Vance',
    email: 'alex.v@trustmarket.io',
    role: 'SAFETY_ANALYST',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    createdAt: '2025-02-01T10:00:00Z'
  },
  {
    id: 'USR_103',
    name: 'Elena Rostova',
    email: 'elena@luxurystyle.store',
    role: 'SELLER',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    createdAt: '2025-03-15T12:00:00Z'
  }
];

// Seed Sellers
export const sellers: Seller[] = [
  {
    id: 'SEL_901',
    name: 'Apex Luxury Goods',
    email: 'contact@apexluxury.com',
    brandName: 'Apex Luxury',
    trustScore: 92,
    totalListings: 450,
    heldListings: 2,
    totalOrders: 12800,
    returnRatePercent: 1.8,
    chargebackRatePercent: 0.1,
    verificationStatus: 'VERIFIED',
    joinedDate: '2024-05-12'
  },
  {
    id: 'SEL_902',
    name: 'UrbanTech Direct',
    email: 'support@urbantech.net',
    brandName: 'UrbanTech',
    trustScore: 88,
    totalListings: 120,
    heldListings: 0,
    totalOrders: 4300,
    returnRatePercent: 2.4,
    chargebackRatePercent: 0.3,
    verificationStatus: 'VERIFIED',
    joinedDate: '2024-09-01'
  },
  {
    id: 'SEL_903',
    name: 'Velocity Bargains Inc',
    email: 'deals@velocitybargains.top',
    brandName: 'Velocity Deals',
    trustScore: 34,
    totalListings: 85,
    heldListings: 14,
    totalOrders: 310,
    returnRatePercent: 18.5,
    chargebackRatePercent: 4.8,
    verificationStatus: 'SUSPECTED',
    joinedDate: '2026-06-20'
  }
];

// IEEE-CIS Fraud Dataset Inspired Transactions
export const initialTransactions: Transaction[] = [
  {
    id: 'TXN-88402',
    orderId: 'ORD-99104',
    userId: 'USR_701',
    userName: 'David Miller',
    userTrustScore: 18,
    userAccountAgeDays: 3,
    sellerId: 'SEL_903',
    sellerName: 'Velocity Bargains Inc',
    sellerRating: 2.8,
    amount: 1499.99,
    paymentMethod: 'COD',
    shippingAddress: '404 Phantom Way, Suite 9B, Newark, NJ 07102',
    billingAddress: '12 Gateway Blvd, Miami, FL 33101',
    isDiffShipping: true,
    ipAddress: '185.220.101.4',
    ipCountry: 'RU',
    deviceId: 'DEV-F928A',
    deviceFingerprint: 'FP_ANDROID_EMULATOR_0912',
    isProxyOrVpn: true,
    orderItems: [
      { productId: 'PRD-881', productName: 'iPhone 16 Pro Max 512GB (Factory Unlocked)', quantity: 1, price: 1499.99 }
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    status: 'FLAGGED'
  },
  {
    id: 'TXN-88403',
    orderId: 'ORD-99105',
    userId: 'USR_702',
    userName: 'Samantha Reed',
    userTrustScore: 95,
    userAccountAgeDays: 840,
    sellerId: 'SEL_901',
    sellerName: 'Apex Luxury Goods',
    sellerRating: 4.9,
    amount: 285.00,
    paymentMethod: 'CREDIT_CARD',
    shippingAddress: '742 Evergreen Terrace, Springfield, OR 97477',
    billingAddress: '742 Evergreen Terrace, Springfield, OR 97477',
    isDiffShipping: false,
    ipAddress: '68.12.90.14',
    ipCountry: 'US',
    deviceId: 'DEV-IOS-881',
    deviceFingerprint: 'FP_APPLE_SAFARI_18_2',
    isProxyOrVpn: false,
    orderItems: [
      { productId: 'PRD-302', productName: 'Gucci Silk Scarf Floral Print', quantity: 1, price: 285.00 }
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    status: 'APPROVED'
  },
  {
    id: 'TXN-88404',
    orderId: 'ORD-99106',
    userId: 'USR_703',
    userName: 'Vikram Patel',
    userTrustScore: 42,
    userAccountAgeDays: 12,
    sellerId: 'SEL_903',
    sellerName: 'Velocity Bargains Inc',
    sellerRating: 2.8,
    amount: 820.00,
    paymentMethod: 'COD',
    shippingAddress: '108 Commercial St, Dock 4, Seattle, WA 98104',
    billingAddress: '55 Park Ave, New York, NY 10016',
    isDiffShipping: true,
    ipAddress: '194.26.29.112',
    ipCountry: 'NL',
    deviceId: 'DEV-WIN-332',
    deviceFingerprint: 'FP_CHROME_HEADLESS_AGENT',
    isProxyOrVpn: true,
    orderItems: [
      { productId: 'PRD-109', productName: 'Sony PlayStation 5 Pro Console', quantity: 1, price: 820.00 }
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    status: 'FLAGGED'
  }
];

// INNV Luxury Fashion & Counterfeit Dataset Inspired Listings
export const initialCounterfeitCases: CounterfeitCase[] = [
  {
    id: 'CFT-501',
    productId: 'PRD-LUX-001',
    productName: 'Louis Vuitton Neverfull MM Damier Ebene Handbag',
    brand: 'Louis Vuitton',
    claimedBrand: 'Louis Vuitton',
    sellerId: 'SEL_903',
    sellerName: 'Velocity Bargains Inc',
    price: 349.00,
    msrp: 2030.00,
    priceDiscountPercent: 82.8,
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600'
    ],
    logoDetection: {
      detected: true,
      brandDetected: 'Louis Vuitton (Altered Font)',
      confidence: 88,
      bbox: [120, 150, 80, 45],
      isAuthenticLogo: false
    },
    packagingComparison: {
      authenticPackagingScore: 32,
      defectNotes: [
        'Dustbag stitching density is 4 stitches/cm vs authentic 10 stitches/cm.',
        'Monogram placement misaligned along seam by 14mm.',
        'Brass hardware lacks laser engraved brand logo signature.'
      ]
    },
    reverseImageSearch: {
      matchFound: true,
      matchedSource: 'Public Counterfeit Repository - Batch #2024-C9',
      similarityScore: 96.4
    },
    duplicateListingScore: 91,
    counterfeitScore: 94,
    recommendation: 'REJECT_AND_BAN',
    confidence: 96,
    reasons: [
      'Price is 82.8% below brand MSRP ($349 vs $2030).',
      'Logo detection identified font weight and spacing deviations.',
      'Reverse image search matched catalog photo from known counterfeit seller database.',
      'Packaging comparison score failed authentic threshold (32/100).'
    ],
    processedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    status: 'HELD'
  },
  {
    id: 'CFT-502',
    productId: 'PRD-WATCH-002',
    productName: 'Rolex Submariner Date Oystersteel 41mm',
    brand: 'Rolex',
    claimedBrand: 'Rolex',
    sellerId: 'SEL_903',
    sellerName: 'Velocity Bargains Inc',
    price: 1250.00,
    msrp: 10250.00,
    priceDiscountPercent: 87.8,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'
    ],
    logoDetection: {
      detected: true,
      brandDetected: 'Rolex Crown',
      confidence: 74,
      bbox: [200, 180, 50, 50],
      isAuthenticLogo: false
    },
    packagingComparison: {
      authenticPackagingScore: 28,
      defectNotes: [
        'Cyclops lens magnification ratio is 1.5x instead of genuine 2.5x.',
        'Dial text font width inconsistent on Submariner lettering.'
      ]
    },
    reverseImageSearch: {
      matchFound: true,
      matchedSource: 'Stock image re-uploaded across 4 suspicious domains',
      similarityScore: 89.0
    },
    duplicateListingScore: 88,
    counterfeitScore: 92,
    recommendation: 'HOLD_LISTING',
    confidence: 94,
    reasons: [
      'Severe price anomaly: Listing at $1,250 vs official MSRP of $10,250.',
      'Magnification lens cyclops ratio mismatch.',
      'Known stock image reused across suspicious marketplaces.'
    ],
    processedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    status: 'HELD'
  }
];

// Amazon Fake Reviews & OpSpam Dataset Inspired Reviews
export const initialReviewCases: ReviewCase[] = [
  {
    id: 'REV-901',
    reviewId: 'RVW-10029',
    productId: 'PRD-881',
    productName: 'iPhone 16 Pro Max 512GB',
    reviewerId: 'USR_FARMBOT_01',
    reviewerName: 'JohnD_Reviews99',
    reviewerIp: '185.190.140.22',
    reviewerAccountAgeDays: 1,
    rating: 5,
    reviewTitle: 'Unbelievable product extraordinary performance top tier quality!',
    reviewText: 'I am extremely satisfied with this exceptional purchase. The device arrived in flawless condition. The build quality exceeds all expectations, and the shipping speed was lighting fast. I highly recommend everyone to purchase from this seller without any hesitation! Truly a 10 out of 10 experience!',
    reviewTimestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    sentimentScore: 0.98,
    aiGeneratedProbability: 94.5,
    repeatedTextSimilarity: 88.2,
    burstActivityDetected: true,
    ringMemberDetected: true,
    ringId: 'RING_ALPHA_5',
    reviewScore: 92,
    classification: 'REVIEW_RING',
    reasons: [
      'Account created < 24 hours ago and posted 42 5-star reviews in 10 minutes.',
      'AI text generation detection score: 94.5% (LLM perplexity anomaly).',
      '88.2% exact textual overlap with 14 other reviews across the seller catalog.',
      'Identified as node in Review Ring ALPHA_5 sharing IP subnet 185.190.140.x.'
    ],
    recommendedAction: 'REMOVE_REVIEW',
    confidence: 97,
    processedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString()
  },
  {
    id: 'REV-902',
    reviewId: 'RVW-10030',
    productId: 'PRD-302',
    productName: 'Gucci Silk Scarf Floral Print',
    reviewerId: 'USR_REAL_44',
    reviewerName: 'Emily W.',
    reviewerIp: '72.14.201.88',
    reviewerAccountAgeDays: 450,
    rating: 5,
    reviewTitle: 'Beautiful fabric and vivid colors',
    reviewText: 'Bought this as a gift for my mother. The silk is very soft, hand-rolled edges look premium, and it came nicely packaged in the original box. Very pleased with the purchase.',
    reviewTimestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    sentimentScore: 0.82,
    aiGeneratedProbability: 4.2,
    repeatedTextSimilarity: 2.1,
    burstActivityDetected: false,
    ringMemberDetected: false,
    reviewScore: 8,
    classification: 'GENUINE',
    reasons: [
      'Natural language flow and organic user vocabulary.',
      'Account age 450 days with verified purchase history.',
      'No burst or review ring network indicators.'
    ],
    recommendedAction: 'KEEP',
    confidence: 98,
    processedAt: new Date(Date.now() - 1000 * 60 * 175).toISOString()
  }
];

// Audit Log Initial History
export const initialAuditLogs: AuditLog[] = [
  {
    id: 'AUD-1001',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    agentName: 'Risk Scoring Agent',
    action: 'FLAGGED_TRANSACTION',
    targetId: 'TXN-88402',
    details: 'Flagged transaction due to COD + Address mismatch + VPN proxy IP (Score: 88/100).',
    performer: 'Risk Agent Auto-Engine',
    confidenceScore: 94,
    status: 'ALERT'
  },
  {
    id: 'AUD-1002',
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    agentName: 'Authenticity Agent',
    action: 'HELD_LISTING',
    targetId: 'CFT-501',
    details: 'Placed hold on Louis Vuitton handbag listing due to 82.8% discount vs MSRP and logo font deviation.',
    performer: 'Authenticity Agent Auto-Engine',
    confidenceScore: 96,
    status: 'ALERT'
  },
  {
    id: 'AUD-1003',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    agentName: 'Review Moderation Agent',
    action: 'REMOVED_REVIEW',
    targetId: 'REV-901',
    details: 'Removed review RVW-10029 for Review Ring detection and 94.5% AI-generated text confidence.',
    performer: 'Review Agent Auto-Engine',
    confidenceScore: 97,
    status: 'WARNING'
  }
];

// In-Memory Database Store
export class Store {
  users: User[] = [...users];
  sellers: Seller[] = [...sellers];
  transactions: Transaction[] = [...initialTransactions];
  counterfeitCases: CounterfeitCase[] = [...initialCounterfeitCases];
  reviewCases: ReviewCase[] = [...initialReviewCases];
  rules: Rule[] = [...defaultRules];
  auditLogs: AuditLog[] = [...initialAuditLogs];

  addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>) {
    const newLog: AuditLog = {
      ...log,
      id: `AUD-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString()
    };
    this.auditLogs.unshift(newLog);
    return newLog;
  }
}

export const db = new Store();
