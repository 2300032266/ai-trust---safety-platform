import { Rule, Transaction, CounterfeitCase, ReviewCase } from '../src/types.js';

export const defaultRules: Rule[] = [
  // Risk Rules
  {
    id: 'RULE_R01',
    name: 'New User + High Value COD + Address Mismatch',
    category: 'RISK',
    description: 'Triggers when a account under 14 days places a high-value COD order to a different shipping address.',
    conditionLogic: 'AND',
    conditions: [
      { field: 'userAccountAgeDays', operator: 'LESS_THAN', value: 14 },
      { field: 'paymentMethod', operator: 'EQUALS', value: 'COD' },
      { field: 'amount', operator: 'GREATER_THAN', value: 250 },
      { field: 'isDiffShipping', operator: 'EQUALS', value: true }
    ],
    action: 'FLAG',
    scoreImpact: 45,
    enabled: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'RULE_R02',
    name: 'Proxy/VPN High Frequency Location Switch',
    category: 'RISK',
    description: 'Triggers when connection originates from known proxy or VPN.',
    conditionLogic: 'AND',
    conditions: [
      { field: 'isProxyOrVpn', operator: 'EQUALS', value: true }
    ],
    action: 'INCREASE_SCORE',
    scoreImpact: 30,
    enabled: true,
    createdAt: new Date().toISOString()
  },

  // Counterfeit Rules
  {
    id: 'RULE_C01',
    name: 'Extreme Discount Luxury MSRP Anomaly',
    category: 'COUNTERFEIT',
    description: 'Price is less than 50% of recognized Brand MSRP.',
    conditionLogic: 'AND',
    conditions: [
      { field: 'priceDiscountPercent', operator: 'GREATER_THAN', value: 50 }
    ],
    action: 'HOLD_LISTING',
    scoreImpact: 40,
    enabled: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'RULE_C02',
    name: 'Unverified Logo / High Packaging Deviation',
    category: 'COUNTERFEIT',
    description: 'Logo detection returns mismatch or packaging similarity < 60%.',
    conditionLogic: 'OR',
    conditions: [
      { field: 'logoDetection.isAuthenticLogo', operator: 'EQUALS', value: false },
      { field: 'packagingComparison.authenticPackagingScore', operator: 'LESS_THAN', value: 60 }
    ],
    action: 'HOLD_LISTING',
    scoreImpact: 50,
    enabled: true,
    createdAt: new Date().toISOString()
  },

  // Review Rules
  {
    id: 'RULE_REV01',
    name: 'Review Burst + Suspicious IP Velocity',
    category: 'REVIEW',
    description: 'Multiple 5-star reviews from same IP range or account burst within 1 hour.',
    conditionLogic: 'AND',
    conditions: [
      { field: 'burstActivityDetected', operator: 'EQUALS', value: true }
    ],
    action: 'FLAG_FOR_REVIEW',
    scoreImpact: 35,
    enabled: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'RULE_REV02',
    name: 'Synthesized Review / Copied Text Pattern',
    category: 'REVIEW',
    description: 'AI Generated probability > 80% or Repeated Text similarity > 75%.',
    conditionLogic: 'OR',
    conditions: [
      { field: 'aiGeneratedProbability', operator: 'GREATER_THAN', value: 80 },
      { field: 'repeatedTextSimilarity', operator: 'GREATER_THAN', value: 75 }
    ],
    action: 'REMOVE_REVIEW',
    scoreImpact: 50,
    enabled: true,
    createdAt: new Date().toISOString()
  }
];

export function evaluateRuleCondition(condition: Rule['conditions'][0], target: any): boolean {
  const parts = condition.field.split('.');
  let val = target;
  for (const part of parts) {
    if (val === undefined || val === null) return false;
    val = val[part];
  }

  switch (condition.operator) {
    case 'EQUALS':
      return val === condition.value;
    case 'NOT_EQUALS':
      return val !== condition.value;
    case 'GREATER_THAN':
      return typeof val === 'number' && val > Number(condition.value);
    case 'LESS_THAN':
      return typeof val === 'number' && val < Number(condition.value);
    case 'CONTAINS':
      return typeof val === 'string' && val.toLowerCase().includes(String(condition.value).toLowerCase());
    case 'IN':
      return Array.isArray(condition.value) && condition.value.includes(val);
    default:
      return false;
  }
}

export function evaluateRules(category: 'RISK' | 'COUNTERFEIT' | 'REVIEW', target: any, rules: Rule[]) {
  const categoryRules = rules.filter(r => r.enabled && r.category === category);
  let totalAdjustment = 0;
  const triggeredRules: string[] = [];

  for (const rule of categoryRules) {
    let triggered = false;
    if (rule.conditionLogic === 'AND') {
      triggered = rule.conditions.every(cond => evaluateRuleCondition(cond, target));
    } else {
      triggered = rule.conditions.some(cond => evaluateRuleCondition(cond, target));
    }

    if (triggered) {
      triggeredRules.push(rule.name);
      totalAdjustment += rule.scoreImpact;
    }
  }

  return { totalAdjustment, triggeredRules };
}
