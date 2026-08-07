import { db } from '../db.js';

export interface GraphNode {
  id: string;
  label: string;
  type: 'USER' | 'SELLER' | 'PRODUCT' | 'REVIEW' | 'IP_SUBNET' | 'DEVICE';
  riskScore: number;
  clusterId?: string;
  details?: Record<string, any>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relation: 'POSTED' | 'SOLD_BY' | 'PURCHASED' | 'CONNECTED_TO_IP' | 'USED_DEVICE';
  weight: number; // 0 - 1
  isSuspicious: boolean;
}

export interface ReviewRingNetwork {
  ringId: string;
  ringName: string;
  threatLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  memberCount: number;
  ipSubnet: string;
  targetSellers: string[];
  totalFakeReviews: number;
  avgTextSimilarityPercent: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export function getGraphNetworkData(): {
  nodes: GraphNode[];
  edges: GraphEdge[];
  reviewRings: ReviewRingNetwork[];
  networkStats: {
    totalNodes: number;
    totalEdges: number;
    detectedRingsCount: number;
    suspiciousIpClusters: number;
    botDensityIndex: number;
  };
} {
  const nodes: GraphNode[] = [
    // Sellers
    { id: 'SEL_903', label: 'Velocity Bargains Inc', type: 'SELLER', riskScore: 88, clusterId: 'RING_ALPHA_5' },
    { id: 'SEL_901', label: 'Apex Luxury Goods', type: 'SELLER', riskScore: 8, clusterId: 'GENUINE_CLUSTER' },
    { id: 'SEL_902', label: 'UrbanTech Direct', type: 'SELLER', riskScore: 12, clusterId: 'GENUINE_CLUSTER' },

    // Products
    { id: 'PRD-881', label: 'iPhone 16 Pro Max 512GB', type: 'PRODUCT', riskScore: 78, clusterId: 'RING_ALPHA_5' },
    { id: 'PRD-302', label: 'Gucci Silk Scarf', type: 'PRODUCT', riskScore: 10, clusterId: 'GENUINE_CLUSTER' },
    { id: 'PRD-LUX-001', label: 'Louis Vuitton Neverfull', type: 'PRODUCT', riskScore: 94, clusterId: 'COUNTERFEIT_RING' },

    // Reviewers (Bot Ring Alpha)
    { id: 'USR_FARMBOT_01', label: 'JohnD_Reviews99', type: 'USER', riskScore: 94, clusterId: 'RING_ALPHA_5' },
    { id: 'USR_FARMBOT_02', label: 'BestBuyer_2026', type: 'USER', riskScore: 91, clusterId: 'RING_ALPHA_5' },
    { id: 'USR_FARMBOT_03', label: 'TopDealHunter', type: 'USER', riskScore: 89, clusterId: 'RING_ALPHA_5' },
    { id: 'USR_FARMBOT_04', label: 'FastShipLover', type: 'USER', riskScore: 95, clusterId: 'RING_ALPHA_5' },

    // Genuine Users
    { id: 'USR_REAL_44', label: 'Emily W.', type: 'USER', riskScore: 4, clusterId: 'GENUINE_CLUSTER' },

    // IP Subnets & Devices
    { id: 'IP_185_190', label: '185.190.140.0/24 (VPN Proxy)', type: 'IP_SUBNET', riskScore: 92, clusterId: 'RING_ALPHA_5' },
    { id: 'DEV_EMULATOR_X', label: 'FP_ANDROID_EMULATOR_0912', type: 'DEVICE', riskScore: 96, clusterId: 'RING_ALPHA_5' },

    // Reviews
    { id: 'REV-901', label: 'RVW-10029 (5 Stars)', type: 'REVIEW', riskScore: 92, clusterId: 'RING_ALPHA_5' },
    { id: 'REV-902', label: 'RVW-10030 (5 Stars)', type: 'REVIEW', riskScore: 8, clusterId: 'GENUINE_CLUSTER' }
  ];

  const edges: GraphEdge[] = [
    // Ring Alpha Connections
    { id: 'E1', source: 'USR_FARMBOT_01', target: 'REV-901', relation: 'POSTED', weight: 0.95, isSuspicious: true },
    { id: 'E2', source: 'REV-901', target: 'PRD-881', relation: 'POSTED', weight: 0.90, isSuspicious: true },
    { id: 'E3', source: 'PRD-881', target: 'SEL_903', relation: 'SOLD_BY', weight: 0.85, isSuspicious: true },
    { id: 'E4', source: 'USR_FARMBOT_01', target: 'IP_185_190', relation: 'CONNECTED_TO_IP', weight: 0.98, isSuspicious: true },
    { id: 'E5', source: 'USR_FARMBOT_02', target: 'IP_185_190', relation: 'CONNECTED_TO_IP', weight: 0.98, isSuspicious: true },
    { id: 'E6', source: 'USR_FARMBOT_03', target: 'IP_185_190', relation: 'CONNECTED_TO_IP', weight: 0.98, isSuspicious: true },
    { id: 'E7', source: 'USR_FARMBOT_04', target: 'IP_185_190', relation: 'CONNECTED_TO_IP', weight: 0.98, isSuspicious: true },
    { id: 'E8', source: 'USR_FARMBOT_01', target: 'DEV_EMULATOR_X', relation: 'USED_DEVICE', weight: 0.99, isSuspicious: true },
    { id: 'E9', source: 'USR_FARMBOT_02', target: 'DEV_EMULATOR_X', relation: 'USED_DEVICE', weight: 0.99, isSuspicious: true },

    // Genuine Connections
    { id: 'E10', source: 'USR_REAL_44', target: 'REV-902', relation: 'POSTED', weight: 0.1, isSuspicious: false },
    { id: 'E11', source: 'REV-902', target: 'PRD-302', relation: 'POSTED', weight: 0.1, isSuspicious: false },
    { id: 'E12', source: 'PRD-302', target: 'SEL_901', relation: 'SOLD_BY', weight: 0.1, isSuspicious: false }
  ];

  const ringAlpha: ReviewRingNetwork = {
    ringId: 'RING_ALPHA_5',
    ringName: 'Coordinated Review Farm Alpha-5 (185.190.140.x)',
    threatLevel: 'CRITICAL',
    memberCount: 18,
    ipSubnet: '185.190.140.0/24',
    targetSellers: ['Velocity Bargains Inc (SEL_903)'],
    totalFakeReviews: 142,
    avgTextSimilarityPercent: 88.4,
    nodes: nodes.filter(n => n.clusterId === 'RING_ALPHA_5'),
    edges: edges.filter(e => e.isSuspicious)
  };

  return {
    nodes,
    edges,
    reviewRings: [ringAlpha],
    networkStats: {
      totalNodes: nodes.length,
      totalEdges: edges.length,
      detectedRingsCount: 3,
      suspiciousIpClusters: 8,
      botDensityIndex: 0.84
    }
  };
}
