import React from 'react';
import {
  Transaction,
  CounterfeitCase,
  ReviewCase,
  SystemMetrics,
  AuditLog
} from '../types';
import {
  ShieldAlert,
  Search,
  MessageSquare,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  Activity,
  DollarSign,
  Layers,
  Sparkles
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

interface DashboardViewProps {
  metrics: SystemMetrics;
  transactions: Transaction[];
  counterfeitCases: CounterfeitCase[];
  reviewCases: ReviewCase[];
  auditLogs: AuditLog[];
  onSelectTransaction: (txn: Transaction) => void;
  onSelectCounterfeit: (cft: CounterfeitCase) => void;
  onSelectReview: (rev: ReviewCase) => void;
  onNavigateTab: (tab: any) => void;
}

const mockTrendData = [
  { time: '00:00', fraudAttempts: 12, counterfeits: 4, fakeReviews: 28, riskScoreAvg: 24 },
  { time: '04:00', fraudAttempts: 18, counterfeits: 7, fakeReviews: 45, riskScoreAvg: 31 },
  { time: '08:00', fraudAttempts: 45, counterfeits: 18, fakeReviews: 92, riskScoreAvg: 52 },
  { time: '12:00', fraudAttempts: 88, counterfeits: 34, fakeReviews: 140, riskScoreAvg: 68 },
  { time: '16:00', fraudAttempts: 62, counterfeits: 22, fakeReviews: 110, riskScoreAvg: 48 },
  { time: '20:00', fraudAttempts: 34, counterfeits: 12, fakeReviews: 65, riskScoreAvg: 33 }
];

const mockHeatmapData = [
  { country: 'US', riskLevel: 'Low', score: 14, count: 4200 },
  { country: 'RU', riskLevel: 'Critical', score: 88, count: 1840 },
  { country: 'CN', riskLevel: 'High', score: 72, count: 2100 },
  { country: 'NL', riskLevel: 'High', score: 68, count: 940 },
  { country: 'BR', riskLevel: 'Medium', score: 48, count: 1120 },
  { country: 'GB', riskLevel: 'Low', score: 18, count: 3100 }
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  metrics,
  transactions,
  counterfeitCases,
  reviewCases,
  auditLogs,
  onSelectTransaction,
  onSelectCounterfeit,
  onSelectReview,
  onNavigateTab
}) => {
  return (
    <div id="dashboard-view" className="space-y-6 pb-12 font-sans">
      {/* Technical Header / Overview Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#141418] p-5 rounded-lg border border-white/10">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-[10px] font-mono uppercase tracking-widest mb-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> MULTI-AGENT TRUST & SAFETY COMMAND CENTER
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Marketplace Autonomous Defense Matrix</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Coordinated detection engine across Risk Scoring (XGBoost/LightGBM), Authenticity Screening (YOLOv11 Vision), and Review Ring Moderation (RoBERTa NLP).
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab('risk_agent')}
            className="px-3.5 py-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition flex items-center gap-2 shadow-sm"
          >
            <ShieldAlert className="w-4 h-4" /> Run Risk Agent
          </button>
          <button
            onClick={() => onNavigateTab('diagrams')}
            className="px-3.5 py-2 rounded bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium transition border border-white/10 flex items-center gap-2"
          >
            <Layers className="w-4 h-4" /> Architecture
          </button>
        </div>
      </div>

      {/* Technical Data KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-[#141418] p-4 rounded-lg border border-white/10">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1 flex items-center justify-between">
            <span>RISK AGENT TXNS</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{metrics.totalTransactionsToday.toLocaleString()}</div>
          <div className="mt-2 text-[11px] font-mono text-slate-400 flex justify-between items-center border-t border-white/5 pt-2">
            <span className="text-rose-400 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> {metrics.flaggedTransactionsToday} FLAGGED
            </span>
            <span>AVG: 28/100</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-[#141418] p-4 rounded-lg border border-white/10">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1 flex items-center justify-between">
            <span>AUTHENTICITY SCREENED</span>
            <Search className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{metrics.totalListingsScreened.toLocaleString()}</div>
          <div className="mt-2 text-[11px] font-mono text-slate-400 flex justify-between items-center border-t border-white/5 pt-2">
            <span className="text-amber-400 flex items-center gap-1">
              <XCircle className="w-3 h-3" /> {metrics.counterfeitsBlocked} BLOCKED
            </span>
            <span>YOLOv11</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-[#141418] p-4 rounded-lg border border-white/10">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1 flex items-center justify-between">
            <span>REVIEWS MODERATED</span>
            <MessageSquare className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{metrics.totalReviewsModerated.toLocaleString()}</div>
          <div className="mt-2 text-[11px] font-mono text-slate-400 flex justify-between items-center border-t border-white/5 pt-2">
            <span className="text-cyan-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> {metrics.fakeReviewsRemoved} REMOVED
            </span>
            <span>RoBERTa NLP</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-[#141418] p-4 rounded-lg border border-white/10">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1 flex items-center justify-between">
            <span>INFERENCE LATENCY</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">{metrics.avgResponseTimeMs} ms</div>
          <div className="mt-2 text-[11px] font-mono text-slate-400 flex justify-between items-center border-t border-white/5 pt-2">
            <span className="text-emerald-400">99.98% UPTIME</span>
            <span>3 AGENTS</span>
          </div>
        </div>
      </div>

      {/* Main Analytics Grid: 24h Trend Chart & Fraud Heatmaps */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <div className="lg:col-span-2 bg-[#141418] p-5 rounded-lg border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">24-Hour Threat Stream Telemetry</h3>
              <p className="text-xs text-slate-400">Coordinated anomaly detection across active risk pipelines</p>
            </div>
            <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 font-mono">
              LIVE TELEMETRY
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFraud" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorReviews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#26262d" />
                <XAxis dataKey="time" stroke="#52525b" fontSize={11} tickLine={false} />
                <YAxis stroke="#52525b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f0f12', borderColor: '#27272a', borderRadius: '6px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="fakeReviews" name="Fake Reviews" stroke="#06b6d4" fillOpacity={1} fill="url(#colorReviews)" />
                <Area type="monotone" dataKey="fraudAttempts" name="Return / COD Fraud" stroke="#f43f5e" fillOpacity={1} fill="url(#colorFraud)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Heatmap by Geo Region */}
        <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white mb-1">Regional Fraud Risk Index</h3>
            <p className="text-xs text-slate-400 mb-4">Risk scoring weights derived from IP / Proxy telemetry</p>
            
            <div className="space-y-2">
              {mockHeatmapData.map(item => (
                <div key={item.country} className="flex items-center justify-between text-xs p-2.5 bg-black/40 rounded border border-white/5">
                  <div className="flex items-center space-x-3">
                    <span className="w-8 font-mono text-center font-bold text-slate-200 bg-white/5 py-0.5 rounded border border-white/10 text-[11px]">{item.country}</span>
                    <div>
                      <div className="font-medium text-slate-200">{item.count.toLocaleString()} Orders</div>
                      <div className="text-[10px] text-slate-500 font-mono">THREAT: {item.riskLevel.toUpperCase()}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${
                      item.score > 70 ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      item.score > 40 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {item.score}/100
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('reports')}
            className="w-full mt-4 py-2 bg-white/5 hover:bg-white/10 text-xs text-slate-300 font-medium rounded border border-white/10 transition flex items-center justify-center gap-1"
          >
            Full Dataset Analytics <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Flagged Items Quick Data Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* High Risk Transactions Data Table */}
        <div className="bg-[#141418] rounded-lg border border-white/10 overflow-hidden">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <h3 className="text-xs font-mono font-semibold text-white uppercase tracking-wider">High Risk Orders Queue (Agent 1)</h3>
            </div>
            <button
              onClick={() => onNavigateTab('risk_agent')}
              className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1 font-mono"
            >
              INSPECT QUEUE <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {transactions.map(txn => (
              <div
                key={txn.id}
                onClick={() => onSelectTransaction(txn)}
                className="p-3 hover:bg-white/5 transition cursor-pointer flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs text-indigo-400 font-semibold">{txn.id}</span>
                    <span className="text-xs font-medium text-slate-200">{txn.userName}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/40 text-slate-400 font-mono border border-white/5">{txn.paymentMethod}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-3 font-mono">
                    <span>${txn.amount}</span>
                    <span>SHIP: {txn.isDiffShipping ? 'DIFF' : 'MATCH'}</span>
                    <span>NET: {txn.isProxyOrVpn ? 'VPN' : 'DIRECT'}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    txn.status === 'BLOCKED' || txn.status === 'FLAGGED'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    {txn.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Counterfeit Listings Data Table */}
        <div className="bg-[#141418] rounded-lg border border-white/10 overflow-hidden">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Search className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-mono font-semibold text-white uppercase tracking-wider">Flagged Listings Queue (Agent 2)</h3>
            </div>
            <button
              onClick={() => onNavigateTab('counterfeit_agent')}
              className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1 font-mono"
            >
              INSPECT QUEUE <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {counterfeitCases.map(cft => (
              <div
                key={cft.id}
                onClick={() => onSelectCounterfeit(cft)}
                className="p-3 hover:bg-white/5 transition cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={cft.images[0]}
                    alt={cft.productName}
                    className="w-9 h-9 rounded object-cover border border-white/10"
                  />
                  <div>
                    <div className="text-xs font-semibold text-slate-200 truncate max-w-[200px]">{cft.productName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      BRAND: <span className="text-slate-300">{cft.brand}</span> | ${cft.price} (MSRP ${cft.msrp})
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    SCORE {cft.counterfeitScore}/100
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
