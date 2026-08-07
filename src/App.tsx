import React, { useState, useEffect } from 'react';
import {
  User,
  UserRole,
  Transaction,
  CounterfeitCase,
  ReviewCase,
  Seller,
  Rule,
  AuditLog,
  SystemMetrics,
  ModelMetrics,
  RiskAssessment
} from './types';
import { LoginPage } from './components/LoginPage';
import { Header } from './components/Header';
import { Sidebar, NavTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { RiskAgentView } from './components/RiskAgentView';
import { CounterfeitAgentView } from './components/CounterfeitAgentView';
import { ReviewAgentView } from './components/ReviewAgentView';
import { SellerManagementView } from './components/SellerManagementView';
import { RulesEngineView } from './components/RulesEngineView';
import { AuditLogsView } from './components/AuditLogsView';
import { ReportsView } from './components/ReportsView';
import { DiagramsView } from './components/DiagramsView';
import { SecurityView } from './components/SecurityView';
import { CopilotModal } from './components/CopilotModal';
import { MultiAgentPipelineModal } from './components/MultiAgentPipelineModal';
import { GraphNetworkModal } from './components/GraphNetworkModal';
import { HumanReviewModal } from './components/HumanReviewModal';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'USR_101',
    name: 'Sarah Connor',
    email: 'sarah.c@trustmarket.io',
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    createdAt: new Date().toISOString()
  });

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  // Application State
  const [metrics, setMetrics] = useState<SystemMetrics>({
    totalTransactionsToday: 14250,
    flaggedTransactionsToday: 382,
    totalListingsScreened: 8940,
    counterfeitsBlocked: 214,
    totalReviewsModerated: 24500,
    fakeReviewsRemoved: 1120,
    avgResponseTimeMs: 142,
    activeAgentsCount: 3,
    systemHealth: 'OPTIMAL'
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [counterfeitCases, setCounterfeitCases] = useState<CounterfeitCase[]>([]);
  const [reviewCases, setReviewCases] = useState<ReviewCase[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [modelMetrics, setModelMetrics] = useState<ModelMetrics[]>([]);

  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | undefined>(undefined);
  const [selectedCounterfeit, setSelectedCounterfeit] = useState<CounterfeitCase | undefined>(undefined);
  const [selectedReview, setSelectedReview] = useState<ReviewCase | undefined>(undefined);

  // Modal Visibility States
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isPipelineOpen, setIsPipelineOpen] = useState(false);
  const [isGraphOpen, setIsGraphOpen] = useState(false);
  const [isHumanReviewOpen, setIsHumanReviewOpen] = useState(false);
  const [humanReviewCase, setHumanReviewCase] = useState<any>({
    id: 'TXN-88402',
    type: 'RISK',
    title: 'High COD Refusal & Empty Box Fraud Threat',
    subtitle: 'Order ORD-99102 • User David Miller (Trust 18%)',
    score: 82,
    reasons: [
      'SHAP Factor +0.38: High COD Payment Amount ($1,499.99)',
      'SHAP Factor +0.28: Account Age < 3 days with Proxy/VPN IP (185.220.101.4)',
      'SHAP Factor +0.22: Seller Velocity Bargains (SEL_903) return rate high (34%)'
    ]
  });

  // Initial Data Fetching from Express API
  const fetchDashboardData = async () => {
    try {
      const res = await fetch('/api/dashboard');
      if (res.ok) {
        const data = await res.json();
        setMetrics(data.metrics);
        setTransactions(data.transactions || []);
        setCounterfeitCases(data.counterfeitCases || []);
        setReviewCases(data.reviewCases || []);
        setAuditLogs(data.auditLogs || []);
      }
    } catch (err) {
      console.warn('Dashboard fetch error:', err);
    }
  };

  const fetchRules = async () => {
    try {
      const res = await fetch('/api/rules');
      if (res.ok) {
        const data = await res.json();
        setRules(data);
      }
    } catch (err) {
      console.warn('Rules fetch error:', err);
    }
  };

  const fetchSellers = async () => {
    try {
      const res = await fetch('/api/sellers');
      if (res.ok) {
        const data = await res.json();
        setSellers(data);
      }
    } catch (err) {
      console.warn('Sellers fetch error:', err);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports');
      if (res.ok) {
        const data = await res.json();
        setModelMetrics(data.modelMetrics || []);
      }
    } catch (err) {
      console.warn('Reports fetch error:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchRules();
    fetchSellers();
    fetchReports();
  }, []);

  // Handlers for Agents
  const handleEvaluateRisk = async (txnData: Transaction): Promise<RiskAssessment> => {
    const res = await fetch('/api/agent/risk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(txnData)
    });
    const result = await res.json();
    fetchDashboardData();
    return result;
  };

  const handleInspectCounterfeit = async (productData: any): Promise<CounterfeitCase> => {
    const res = await fetch('/api/agent/counterfeit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });
    const result = await res.json();
    fetchDashboardData();
    return result;
  };

  const handleModerateReview = async (reviewData: any): Promise<ReviewCase> => {
    const res = await fetch('/api/agent/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData)
    });
    const result = await res.json();
    fetchDashboardData();
    return result;
  };

  const handleAddReview = (newRev: ReviewCase) => {
    setReviewCases(prev => [newRev, ...prev]);
  };

  const handleCreateRule = async (ruleData: Omit<Rule, 'id' | 'createdAt'>) => {
    const res = await fetch('/api/rules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ruleData)
    });
    if (res.ok) {
      fetchRules();
    }
  };

  const handleUpdateRule = async (id: string, updates: Partial<Rule>) => {
    const res = await fetch(`/api/rules/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (res.ok) {
      fetchRules();
    }
  };

  const handleDeleteRule = async (id: string) => {
    const res = await fetch(`/api/rules/${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchRules();
    }
  };

  const handleVerifySeller = async (id: string, status: Seller['verificationStatus']) => {
    const res = await fetch(`/api/sellers/${id}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      fetchSellers();
      fetchDashboardData();
    }
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    if (user.role === 'SELLER') {
      setActiveTab('sellers');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleRoleChange = (role: UserRole) => {
    setCurrentUser(prev => ({ ...prev, role }));
    if (role === 'SELLER') {
      setActiveTab('sellers');
    } else if (role === 'SAFETY_ANALYST') {
      if (activeTab === 'security') setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  const allowedTabsByRole: Record<UserRole, NavTab[]> = {
    SELLER: ['sellers', 'counterfeit_agent', 'rules', 'reports'],
    SAFETY_ANALYST: ['dashboard', 'risk_agent', 'counterfeit_agent', 'review_agent', 'sellers', 'rules', 'reports', 'diagrams', 'audit'],
    ADMIN: ['dashboard', 'risk_agent', 'counterfeit_agent', 'review_agent', 'sellers', 'rules', 'audit', 'reports', 'diagrams', 'security']
  };

  const currentRoleAllowedTabs = allowedTabsByRole[currentUser.role] || allowedTabsByRole.ADMIN;
  const activeViewTab = currentRoleAllowedTabs.includes(activeTab) ? activeTab : currentRoleAllowedTabs[0];

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div id="trust-guard-app" className="min-h-screen bg-[#0A0A0C] text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Fixed Header */}
      <Header
        currentUser={currentUser}
        onRoleChange={handleRoleChange}
        activeAgentCount={metrics.activeAgentsCount}
        systemHealth={metrics.systemHealth}
        onOpenCopilot={() => setIsCopilotOpen(true)}
        onOpenPipeline={() => setIsPipelineOpen(true)}
        onOpenGraph={() => setIsGraphOpen(true)}
        onLogout={handleLogout}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeViewTab}
          onTabChange={tab => setActiveTab(tab)}
          pendingFlaggedCount={transactions.filter(t => t.status === 'FLAGGED').length}
          heldListingsCount={counterfeitCases.filter(c => c.status === 'HELD').length}
          userRole={currentUser.role}
        />

        {/* Main View Area */}
        <main className="flex-1 overflow-y-auto p-6 max-w-[1600px] mx-auto w-full">
          {activeViewTab === 'dashboard' && (
            <DashboardView
              metrics={metrics}
              transactions={transactions}
              counterfeitCases={counterfeitCases}
              reviewCases={reviewCases}
              auditLogs={auditLogs}
              onSelectTransaction={t => {
                setSelectedTransaction(t);
                setActiveTab('risk_agent');
              }}
              onSelectCounterfeit={c => {
                setSelectedCounterfeit(c);
                setActiveTab('counterfeit_agent');
              }}
              onSelectReview={r => {
                setSelectedReview(r);
                setActiveTab('review_agent');
              }}
              onNavigateTab={tab => setActiveTab(tab)}
            />
          )}

          {activeViewTab === 'risk_agent' && (
            <RiskAgentView
              transactions={transactions}
              selectedTransaction={selectedTransaction}
              onEvaluate={handleEvaluateRisk}
            />
          )}

          {activeViewTab === 'counterfeit_agent' && (
            <CounterfeitAgentView
              counterfeitCases={counterfeitCases}
              selectedCase={selectedCounterfeit}
              onInspect={handleInspectCounterfeit}
            />
          )}

          {activeViewTab === 'review_agent' && (
            <ReviewAgentView
              reviewCases={reviewCases}
              selectedReview={selectedReview}
              onModerate={handleModerateReview}
              onAddReview={handleAddReview}
            />
          )}

          {activeViewTab === 'sellers' && (
            <SellerManagementView
              sellers={sellers}
              onVerifySeller={handleVerifySeller}
              currentUser={currentUser}
            />
          )}

          {activeViewTab === 'rules' && (
            <RulesEngineView
              rules={rules}
              currentUser={currentUser}
              onCreateRule={handleCreateRule}
              onUpdateRule={handleUpdateRule}
              onDeleteRule={handleDeleteRule}
            />
          )}

          {activeViewTab === 'audit' && (
            <AuditLogsView auditLogs={auditLogs} />
          )}

          {activeViewTab === 'reports' && (
            <ReportsView modelMetrics={modelMetrics} />
          )}

          {activeViewTab === 'diagrams' && (
            <DiagramsView />
          )}

          {activeViewTab === 'security' && (
            <SecurityView />
          )}
        </main>
      </div>

      {/* Technical Data Grid Footer Status Bar */}
      <footer className="h-7 bg-[#08080A] border-t border-white/5 flex items-center px-6 justify-between text-[10px] font-mono text-slate-500 shrink-0">
        <div className="flex items-center space-x-4">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span> STATUS: ONLINE</span>
          <span>CLUSTER: US-EAST1-A</span>
          <span>PIPELINE: PROD-AI-ORCH-v2</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>LATENCY: 14MS</span>
          <span>AGENTS: 3/3 READY</span>
          <span>ENCRYPTION: AES-256</span>
        </div>
      </footer>

      {/* Enterprise AI Modals */}
      <CopilotModal
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
      />

      <MultiAgentPipelineModal
        isOpen={isPipelineOpen}
        onClose={() => setIsPipelineOpen(false)}
      />

      <GraphNetworkModal
        isOpen={isGraphOpen}
        onClose={() => setIsGraphOpen(false)}
      />

      <HumanReviewModal
        isOpen={isHumanReviewOpen}
        onClose={() => setIsHumanReviewOpen(false)}
        caseData={humanReviewCase}
        onReviewSubmitted={fetchDashboardData}
      />
    </div>
  );
}
