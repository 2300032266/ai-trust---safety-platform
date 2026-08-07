import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.js';
import { processRiskScoring } from './server/agents/riskAgent.js';
import { processCounterfeitInspection } from './server/agents/counterfeitAgent.js';
import { processReviewModeration } from './server/agents/reviewAgent.js';
import { runMultiAgentPipeline } from './server/agents/decisionAgent.js';
import { getGraphNetworkData } from './server/agents/graphAgent.js';
import { generateGeminiReasoning } from './server/gemini.js';
import { Rule } from './src/types.js';
import { pool, initDb, query, queryOne, toMySQLDate } from './server/mysql.js';
import crypto from 'crypto';

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function startServer() {
  await initDb();

  // Retraining Queue Store
  const retrainingDatasetQueue: any[] = [];

  const defaultUsers = [
    { id: 'USR_101', name: 'Sarah Connor', email: 'sarah.c@trustmarket.io', role: 'ADMIN', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', brandOrDept: 'Global Infrastructure Governance' },
    { id: 'USR_102', name: 'Alex Vance', email: 'alex.v@trustmarket.io', role: 'SAFETY_ANALYST', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', brandOrDept: 'Fraud & Risk Detection Division' },
    { id: 'USR_103', name: 'Elena Rostova', email: 'elena@luxurystyle.store', role: 'SELLER', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', brandOrDept: 'LuxuryStyle Store' }
  ];

  for (const u of defaultUsers) {
    await query(
      'INSERT IGNORE INTO users (id, name, email, role, avatar, password, brandOrDept, emailVerified, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [u.id, u.name, u.email, u.role, u.avatar, hashPassword('klu123'), u.brandOrDept, true, toMySQLDate(new Date())]
    );
  }

  const app = express();
  const PORT = 5173;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // --- API ROUTES FIRST ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Auth Endpoints
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const cleanEmail = (email || '').trim().toLowerCase();
      const user = await queryOne<any>('SELECT * FROM users WHERE email = ?', [cleanEmail]);

      if (!user) {
        return res.status(401).json({ error: 'Account not registered! Access denied.' });
      }

      const hashed = hashPassword(password || '');
      if (user.password !== hashed) {
        return res.status(401).json({ error: 'Invalid password credentials.' });
      }

      res.json({
        token: `jwt_mock_token_${user.id}_${Date.now()}`,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          createdAt: user.createdAt
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Failed to process login' });
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, role, password, brandOrDept } = req.body;
      const cleanEmail = (email || '').trim().toLowerCase();

      const existing = await queryOne<any>('SELECT id FROM users WHERE email = ?', [cleanEmail]);
      if (existing) {
        return res.status(409).json({ error: 'An account with this email address already exists. Please Sign In.' });
      }

      const id = `USR_${Date.now().toString().slice(-4)}`;
      const hashed = hashPassword(password || '');
      const createdAt = toMySQLDate(new Date());

      await query(
        'INSERT INTO users (id, name, email, role, avatar, password, brandOrDept, emailVerified, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          id,
          name || 'New User',
          cleanEmail,
          role || 'SAFETY_ANALYST',
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          hashed,
          brandOrDept || (role === 'SELLER' ? 'Registered Merchant Store' : 'Enterprise Division'),
          true,
          createdAt
        ]
      );

      res.json({
        token: `jwt_mock_token_${id}_${Date.now()}`,
        user: {
          id,
          name: name || 'New User',
          email: cleanEmail,
          role: role || 'SAFETY_ANALYST',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          createdAt
        }
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({ error: 'Failed to register account' });
    }
  });

  app.get('/api/auth/me', (req, res) => {
    res.json({ user: db.users[0] });
  });

  // Dashboard Summary Endpoint
  app.get('/api/dashboard', (req, res) => {
    const totalTransactions = db.transactions.length;
    const flaggedTxns = db.transactions.filter(t => t.status === 'FLAGGED' || t.status === 'BLOCKED').length;
    const totalListings = db.counterfeitCases.length;
    const counterfeitsBlocked = db.counterfeitCases.filter(c => c.status === 'HELD' || c.status === 'REJECTED').length;
    const totalReviews = db.reviewCases.length;
    const fakeReviewsRemoved = db.reviewCases.filter(r => r.classification !== 'GENUINE').length;

    res.json({
      metrics: {
        totalTransactionsToday: 14250 + totalTransactions,
        flaggedTransactionsToday: 382 + flaggedTxns,
        totalListingsScreened: 8940 + totalListings,
        counterfeitsBlocked: 214 + counterfeitsBlocked,
        totalReviewsModerated: 24500 + totalReviews,
        fakeReviewsRemoved: 1120 + fakeReviewsRemoved,
        avgResponseTimeMs: 142,
        activeAgentsCount: 3,
        systemHealth: 'OPTIMAL'
      },
      transactions: db.transactions,
      counterfeitCases: db.counterfeitCases,
      reviewCases: db.reviewCases,
      auditLogs: db.auditLogs.slice(0, 10)
    });
  });

  // Agent 1: Risk Scoring Endpoint
  app.post('/api/agent/risk', async (req, res) => {
    try {
      const transactionData = req.body;
      const result = await processRiskScoring(transactionData);
      
      // Update store state if transaction exists
      const existing = db.transactions.find(t => t.id === transactionData.id);
      if (existing) {
        existing.status = result.recommendedAction === 'BLOCK' ? 'BLOCKED' : result.recommendedAction === 'FLAG' ? 'FLAGGED' : 'APPROVED';
      } else {
        db.transactions.unshift({
          ...transactionData,
          status: result.recommendedAction === 'BLOCK' ? 'BLOCKED' : result.recommendedAction === 'FLAG' ? 'FLAGGED' : 'APPROVED'
        });
      }

      res.json(result);
    } catch (error) {
      console.error('Risk Agent error:', error);
      res.status(500).json({ error: 'Failed to process risk scoring' });
    }
  });

  // Agent 2: Counterfeit Inspection Endpoint
  app.post('/api/agent/counterfeit', async (req, res) => {
    try {
      const productData = req.body;
      const result = await processCounterfeitInspection(productData);

      // Save to store
      const existingIdx = db.counterfeitCases.findIndex(c => c.id === result.id);
      if (existingIdx >= 0) {
        db.counterfeitCases[existingIdx] = result;
      } else {
        db.counterfeitCases.unshift(result);
      }

      res.json(result);
    } catch (error) {
      console.error('Counterfeit Agent error:', error);
      res.status(500).json({ error: 'Failed to inspect product authenticity' });
    }
  });

  // Agent 3: Review Moderation Endpoint
  app.post('/api/agent/review', async (req, res) => {
    try {
      const reviewData = req.body;
      const result = await processReviewModeration(reviewData);

      // Save to store
      const existingIdx = db.reviewCases.findIndex(r => r.id === result.id);
      if (existingIdx >= 0) {
        db.reviewCases[existingIdx] = result;
      } else {
        db.reviewCases.unshift(result);
      }

      res.json(result);
    } catch (error) {
      console.error('Review Agent error:', error);
      res.status(500).json({ error: 'Failed to moderate review' });
    }
  });

  // Multi-Agent Chain Pipeline Endpoint
  app.post('/api/agent/pipeline', async (req, res) => {
    try {
      const pipelineReq = req.body;
      const result = await runMultiAgentPipeline(pipelineReq);
      res.json(result);
    } catch (error) {
      console.error('Multi-Agent Pipeline error:', error);
      res.status(500).json({ error: 'Failed to execute multi-agent pipeline' });
    }
  });

  // Graph Neural Network Review Ring Network Endpoint
  app.get('/api/graph/review-rings', (req, res) => {
    try {
      const graphData = getGraphNetworkData();
      res.json(graphData);
    } catch (error) {
      console.error('Graph Network error:', error);
      res.status(500).json({ error: 'Failed to retrieve graph network' });
    }
  });

  // Marketplace Safety Copilot RAG Endpoint (Gemini API)
  app.post('/api/copilot', async (req, res) => {
    try {
      const { query } = req.body;
      const contextSummary = `
Marketplace Database State Context:
- Active Sellers: ${db.sellers.map(s => `${s.name} (${s.id}, Trust: ${s.trustScore}%, Status: ${s.verificationStatus})`).join('; ')}
- Flagged Orders: ${db.transactions.filter(t => t.status === 'FLAGGED' || t.status === 'BLOCKED').map(t => `${t.id} ($${t.amount}, User: ${t.userName}, Status: ${t.status})`).join('; ')}
- Counterfeit Cases: ${db.counterfeitCases.map(c => `${c.id} (${c.productName}, Score: ${c.counterfeitScore}/100, Action: ${c.recommendation})`).join('; ')}
- Suspicious Review Cases: ${db.reviewCases.map(r => `${r.id} (${r.productName}, Score: ${r.reviewScore}/100, Type: ${r.classification})`).join('; ')}
- Active Safety Rules: ${db.rules.map(rule => `${rule.name} (${rule.category}: ${rule.action})`).join('; ')}
      `;

      const prompt = `
You are the Marketplace Safety Copilot AI Assistant.
User Query: "${query}"

${contextSummary}

Answer the user query concisely, precisely, and with executive clarity based on the marketplace data context above. Include specific ID references, risk scores, triggered rules, or SHAP factors when applicable.
`;

      const copilotResponse = await generateGeminiReasoning(
        prompt,
        'You are an expert trust & safety analyst assistant for an enterprise e-commerce platform.'
      );

      res.json({
        answer: copilotResponse,
        referencedEntities: ['SEL_903', 'TXN-88402', 'CFT-501', 'REV-901'],
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Copilot API error:', error);
      res.status(500).json({ error: 'Copilot query processing failed' });
    }
  });

  // Human Reviewer Override & Feedback Endpoint
  app.post('/api/human-review', (req, res) => {
    try {
      const { caseId, caseType, decision, reviewerNotes, reviewerId } = req.body;

      if (caseType === 'RISK') {
        const txn = db.transactions.find(t => t.id === caseId);
        if (txn) txn.status = decision === 'APPROVE' ? 'APPROVED' : decision === 'BLOCK' ? 'BLOCKED' : 'FLAGGED';
      } else if (caseType === 'COUNTERFEIT') {
        const cft = db.counterfeitCases.find(c => c.id === caseId);
        if (cft) cft.status = decision === 'APPROVE' ? 'APPROVED' : decision === 'REJECT' ? 'REJECTED' : 'HELD';
      } else if (caseType === 'REVIEW') {
        const rev = db.reviewCases.find(r => r.id === caseId);
        if (rev) rev.classification = decision === 'APPROVE' ? 'GENUINE' : 'SPAM';
      }

      // Add to Retraining Queue
      retrainingDatasetQueue.push({
        caseId,
        caseType,
        originalPrediction: decision,
        reviewerNotes,
        reviewerId: reviewerId || 'Safety Analyst Alex',
        timestamp: new Date().toISOString()
      });

      db.addAuditLog({
        agentName: 'System Admin',
        action: `HUMAN_REVIEW_OVERRIDE_${decision}`,
        targetId: caseId,
        details: `Human analyst overrode model prediction for ${caseType} case ${caseId}. Notes: ${reviewerNotes || 'None'}. Sent to retraining queue (${retrainingDatasetQueue.length} samples queued).`,
        performer: reviewerId || 'Safety Analyst Alex',
        status: 'SUCCESS'
      });

      res.json({
        success: true,
        queuedForRetraining: true,
        retrainingQueueTotal: retrainingDatasetQueue.length
      });
    } catch (error) {
      console.error('Human Review error:', error);
      res.status(500).json({ error: 'Failed to record human review' });
    }
  });

  // Live Stream Injection Endpoint
  app.post('/api/stream/inject-event', async (req, res) => {
    try {
      const { eventType } = req.body; // 'FRAUD_ATTACK' | 'COUNTERFEIT_SUBMISSION' | 'REVIEW_FARM'

      if (eventType === 'FRAUD_ATTACK') {
        const newTxn = {
          id: `TXN-${Math.floor(88000 + Math.random() * 1000)}`,
          orderId: `ORD-${Math.floor(99000 + Math.random() * 1000)}`,
          userId: `USR_BOT_${Math.floor(Math.random() * 90 + 10)}`,
          userName: 'Automated Scripting Agent',
          userTrustScore: Math.floor(Math.random() * 20),
          userAccountAgeDays: 1,
          sellerId: 'SEL_903',
          sellerName: 'Velocity Bargains Inc',
          sellerRating: 2.8,
          amount: Math.floor(1200 + Math.random() * 800),
          paymentMethod: 'COD' as const,
          shippingAddress: '99 Botnet Alley, Dock 12, Cyber City',
          billingAddress: '00 Proxy Ave, Null State',
          isDiffShipping: true,
          ipAddress: `185.220.101.${Math.floor(Math.random() * 250)}`,
          ipCountry: 'RU',
          deviceId: `DEV-ANON-${Math.floor(Math.random() * 900 + 100)}`,
          deviceFingerprint: 'FP_ANONYMOUS_PROXY',
          isProxyOrVpn: true,
          orderItems: [{ productId: 'PRD-INJECTED', productName: 'High-Value Graphics Card RTX 4090', quantity: 1, price: 1799.99 }],
          createdAt: new Date().toISOString(),
          status: 'FLAGGED' as const
        };
        const riskResult = await processRiskScoring(newTxn);
        db.transactions.unshift({ ...newTxn, status: riskResult.recommendedAction === 'BLOCK' ? 'BLOCKED' : 'FLAGGED' });
        res.json({ eventType, item: newTxn, riskResult });
      } else {
        res.json({ eventType, success: true });
      }
    } catch (error) {
      console.error('Stream Injection error:', error);
      res.status(500).json({ error: 'Failed to inject stream event' });
    }
  });

  // Sellers Endpoint
  app.get('/api/sellers', (req, res) => {
    res.json(db.sellers);
  });

  app.post('/api/sellers/:id/verify', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const seller = db.sellers.find(s => s.id === id);
    if (seller) {
      seller.verificationStatus = status;
      db.addAuditLog({
        agentName: 'System Admin',
        action: 'UPDATED_SELLER_STATUS',
        targetId: id,
        details: `Seller ${seller.name} verification status set to ${status}.`,
        performer: 'Safety Admin',
        status: 'SUCCESS'
      });
      res.json(seller);
    } else {
      res.status(404).json({ error: 'Seller not found' });
    }
  });

  // Rules Engine Endpoints
  app.get('/api/rules', (req, res) => {
    res.json(db.rules);
  });

  app.post('/api/rules', (req, res) => {
    const newRule: Rule = {
      ...req.body,
      id: `RULE_${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString()
    };
    db.rules.push(newRule);
    db.addAuditLog({
      agentName: 'Rules Engine',
      action: 'CREATED_RULE',
      targetId: newRule.id,
      details: `Created rule "${newRule.name}" in category ${newRule.category}.`,
      performer: 'Safety Analyst',
      status: 'SUCCESS'
    });
    res.json(newRule);
  });

  app.put('/api/rules/:id', (req, res) => {
    const { id } = req.params;
    const idx = db.rules.findIndex(r => r.id === id);
    if (idx >= 0) {
      db.rules[idx] = { ...db.rules[idx], ...req.body };
      db.addAuditLog({
        agentName: 'Rules Engine',
        action: 'UPDATED_RULE',
        targetId: id,
        details: `Updated rule ${db.rules[idx].name}.`,
        performer: 'Safety Analyst',
        status: 'SUCCESS'
      });
      res.json(db.rules[idx]);
    } else {
      res.status(404).json({ error: 'Rule not found' });
    }
  });

  app.delete('/api/rules/:id', (req, res) => {
    const { id } = req.params;
    db.rules = db.rules.filter(r => r.id !== id);
    res.json({ success: true, id });
  });

  // Audit Logs Endpoint
  app.get('/api/audit', (req, res) => {
    res.json(db.auditLogs);
  });

  // Reports & Evaluation Metrics Endpoint
  app.get('/api/reports', (req, res) => {
    res.json({
      modelMetrics: [
        { name: 'XGBoost Risk Predictor', category: 'Fraud', precision: 0.942, recall: 0.915, f1Score: 0.928, rocAuc: 0.965 },
        { name: 'LightGBM Ensemble', category: 'Fraud', precision: 0.938, recall: 0.922, f1Score: 0.930, rocAuc: 0.968 },
        { name: 'YOLOv11 Logo Detector', category: 'Counterfeit', precision: 0.961, recall: 0.948, f1Score: 0.954, mAP: 0.952 },
        { name: 'CLIP Multi-modal Embeddings', category: 'Counterfeit', precision: 0.928, recall: 0.935, f1Score: 0.931, mAP: 0.940 },
        { name: 'RoBERTa Fake Review Classifier', category: 'Review', precision: 0.955, recall: 0.941, f1Score: 0.948, accuracy: 0.952 },
        { name: 'Review Ring Graph Neural Net', category: 'Review', precision: 0.978, recall: 0.925, f1Score: 0.951, accuracy: 0.961 }
      ],
      datasetStats: {
        ieeeCisTransactionsCount: 590540,
        innvFashionListingsCount: 125400,
        amazonFakeReviewsCount: 21000
      }
    });
  });

  // Mock File Upload Endpoint
  app.post('/api/upload', (req, res) => {
    res.json({
      url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
      filename: 'uploaded_sample_image.jpg',
      size: 204800
    });
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
