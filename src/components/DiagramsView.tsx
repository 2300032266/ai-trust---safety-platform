import React, { useState } from 'react';
import { GitFork, Database, Layers, ArrowRight, Activity, ShieldCheck, Box, Network } from 'lucide-react';

export const DiagramsView: React.FC = () => {
  const [activeDiagram, setActiveDiagram] = useState<'architecture' | 'er' | 'sequence' | 'usecase' | 'flowchart'>('architecture');

  return (
    <div id="diagrams-view" className="space-y-6 pb-12 font-sans">
      {/* Header */}
      <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-purple-400 text-[10px] font-mono uppercase tracking-widest mb-1">
            <GitFork className="w-3.5 h-3.5" /> SYSTEM ENGINEERING DIAGRAMS & BLUEPRINT
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Full-Stack Platform Architecture & Flow Diagrams</h2>
          <p className="text-xs text-slate-400 mt-1">
            Visual representations of microservice architecture, database schemas, sequence interactions, use cases & agent decision flowcharts.
          </p>
        </div>

        {/* Diagram Selector Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-black/40 p-1.5 rounded-lg border border-white/10 text-xs font-mono">
          <button
            onClick={() => setActiveDiagram('architecture')}
            className={`px-3 py-1.5 rounded text-[11px] font-semibold transition ${
              activeDiagram === 'architecture' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            System Microservices
          </button>
          <button
            onClick={() => setActiveDiagram('er')}
            className={`px-3 py-1.5 rounded text-[11px] font-semibold transition ${
              activeDiagram === 'er' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Database ER Diagram
          </button>
          <button
            onClick={() => setActiveDiagram('sequence')}
            className={`px-3 py-1.5 rounded text-[11px] font-semibold transition ${
              activeDiagram === 'sequence' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Agent Sequence
          </button>
          <button
            onClick={() => setActiveDiagram('usecase')}
            className={`px-3 py-1.5 rounded text-[11px] font-semibold transition ${
              activeDiagram === 'usecase' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Use Case
          </button>
          <button
            onClick={() => setActiveDiagram('flowchart')}
            className={`px-3 py-1.5 rounded text-[11px] font-semibold transition ${
              activeDiagram === 'flowchart' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Decision Flowchart
          </button>
        </div>
      </div>

      {/* Diagram Canvas Container */}
      <div className="bg-[#141418] p-6 rounded-lg border border-white/10 min-h-[480px] flex items-center justify-center">
        {/* DIAGRAM 1: Microservices Architecture */}
        {activeDiagram === 'architecture' && (
          <div className="w-full space-y-6">
            <div className="text-center space-y-1 mb-6">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Full-Stack Microservice Architecture</h3>
              <p className="text-xs text-slate-400">Frontend React SPA ➔ Express Gateway ➔ 3 AI Agents ➔ Multi-Database Layer</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
              {/* Frontend */}
              <div className="p-4 bg-black/40 rounded-lg border border-indigo-500/30 text-center space-y-2">
                <div className="text-indigo-400 font-bold uppercase text-[11px]">1. Frontend Layer</div>
                <div className="p-2 bg-[#141418] rounded border border-white/5 text-slate-200">React 19 + TypeScript</div>
                <div className="p-2 bg-[#141418] rounded border border-white/5 text-slate-200">Tailwind CSS + Recharts</div>
                <div className="p-2 bg-[#141418] rounded border border-white/5 text-slate-200">Redux Toolkit State</div>
              </div>

              {/* Gateway & Auth */}
              <div className="p-4 bg-black/40 rounded-lg border border-cyan-500/30 text-center space-y-2">
                <div className="text-cyan-400 font-bold uppercase text-[11px]">2. API Gateway</div>
                <div className="p-2 bg-[#141418] rounded border border-white/5 text-slate-200">Express Node.js Server</div>
                <div className="p-2 bg-[#141418] rounded border border-white/5 text-slate-200">JWT Auth & RBAC</div>
                <div className="p-2 bg-[#141418] rounded border border-white/5 text-slate-200">Rules Engine Router</div>
              </div>

              {/* AI Agents Layer */}
              <div className="p-4 bg-black/40 rounded-lg border border-amber-500/30 text-center space-y-2">
                <div className="text-amber-400 font-bold uppercase text-[11px]">3. AI Agent Orchestrator</div>
                <div className="p-2 bg-rose-500/10 text-rose-300 rounded border border-rose-500/30">Agent 1: Risk (XGBoost/SHAP)</div>
                <div className="p-2 bg-amber-500/10 text-amber-300 rounded border border-amber-500/30">Agent 2: Authenticity (YOLO/CLIP)</div>
                <div className="p-2 bg-cyan-500/10 text-cyan-300 rounded border border-cyan-500/30">Agent 3: Review (RoBERTa/GNN)</div>
              </div>

              {/* Data Persistence */}
              <div className="p-4 bg-black/40 rounded-lg border border-emerald-500/30 text-center space-y-2">
                <div className="text-emerald-400 font-bold uppercase text-[11px]">4. Persistence Layer</div>
                <div className="p-2 bg-[#141418] rounded border border-white/5 text-slate-200">PostgreSQL (Relational)</div>
                <div className="p-2 bg-[#141418] rounded border border-white/5 text-slate-200">Qdrant Vector DB (Embeddings)</div>
                <div className="p-2 bg-[#141418] rounded border border-white/5 text-slate-200">Redis Cache & MinIO Storage</div>
              </div>
            </div>
          </div>
        )}

        {/* DIAGRAM 2: Database ER Diagram */}
        {activeDiagram === 'er' && (
          <div className="w-full space-y-6">
            <div className="text-center space-y-1 mb-4">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Database Entity-Relationship (ER) Schema</h3>
              <p className="text-xs text-slate-400">PostgreSQL Relational Tables with Foreign Key Constraints</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-4 bg-black/40 rounded-lg border border-white/10 space-y-1">
                <div className="font-bold text-indigo-400 border-b border-white/10 pb-1">Users Table</div>
                <div className="text-slate-300">id (PK, String)</div>
                <div className="text-slate-400">name, email, role</div>
                <div className="text-slate-400">userTrustScore, accountAgeDays</div>
              </div>

              <div className="p-4 bg-black/40 rounded-lg border border-white/10 space-y-1">
                <div className="font-bold text-indigo-400 border-b border-white/10 pb-1">Sellers Table</div>
                <div className="text-slate-300">id (PK, String)</div>
                <div className="text-slate-400">brandName, trustScore</div>
                <div className="text-slate-400">returnRatePercent, verificationStatus</div>
              </div>

              <div className="p-4 bg-black/40 rounded-lg border border-white/10 space-y-1">
                <div className="font-bold text-indigo-400 border-b border-white/10 pb-1">Transactions Table</div>
                <div className="text-slate-300">id (PK), orderId, userId (FK), sellerId (FK)</div>
                <div className="text-slate-400">amount, paymentMethod, isDiffShipping</div>
                <div className="text-slate-400">ipAddress, deviceId, status</div>
              </div>

              <div className="p-4 bg-black/40 rounded-lg border border-white/10 space-y-1">
                <div className="font-bold text-indigo-400 border-b border-white/10 pb-1">CounterfeitCases Table</div>
                <div className="text-slate-300">id (PK), productId, sellerId (FK)</div>
                <div className="text-slate-400">price, msrp, counterfeitScore</div>
                <div className="text-slate-400">recommendation, status</div>
              </div>

              <div className="p-4 bg-black/40 rounded-lg border border-white/10 space-y-1">
                <div className="font-bold text-indigo-400 border-b border-white/10 pb-1">ReviewCases Table</div>
                <div className="text-slate-300">id (PK), reviewId, reviewerId (FK)</div>
                <div className="text-slate-400">aiGeneratedProbability, reviewScore</div>
                <div className="text-slate-400">classification, recommendedAction</div>
              </div>

              <div className="p-4 bg-black/40 rounded-lg border border-white/10 space-y-1">
                <div className="font-bold text-indigo-400 border-b border-white/10 pb-1">AuditLogs Table</div>
                <div className="text-slate-300">id (PK), timestamp, agentName</div>
                <div className="text-slate-400">targetId, details, performer</div>
                <div className="text-slate-400">confidenceScore, status</div>
              </div>
            </div>
          </div>
        )}

        {/* DIAGRAM 3: Sequence Diagram */}
        {activeDiagram === 'sequence' && (
          <div className="w-full space-y-4">
            <div className="text-center mb-4">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Agent Multi-Agent Coordination Sequence</h3>
              <p className="text-xs text-slate-400">Sequential request flow across Gateway ➔ Agent Pipeline ➔ Rules Engine ➔ Audit Ledger</p>
            </div>

            <div className="bg-black/40 p-5 rounded-lg border border-white/10 text-xs font-mono space-y-3">
              <div className="flex items-center space-x-3 text-slate-300">
                <span className="text-indigo-400 font-bold">1. Client Request</span> ➔ Post /api/agent/risk (Transaction Payload)
              </div>
              <div className="flex items-center space-x-3 text-slate-300 pl-4 border-l-2 border-indigo-500">
                <span className="text-cyan-400 font-bold">2. Feature Extraction</span> ➔ Extract Account Age, COD, Shipping Mismatch, Proxy IP
              </div>
              <div className="flex items-center space-x-3 text-slate-300 pl-8 border-l-2 border-cyan-500">
                <span className="text-amber-400 font-bold">3. ML Ensemble Compute</span> ➔ XGBoost + LightGBM + CatBoost + Random Forest
              </div>
              <div className="flex items-center space-x-3 text-slate-300 pl-12 border-l-2 border-amber-500">
                <span className="text-rose-400 font-bold">4. Rules Engine Evaluation</span> ➔ Check IF/THEN policies (+45 score for COD mismatch)
              </div>
              <div className="flex items-center space-x-3 text-slate-300 pl-16 border-l-2 border-rose-500">
                <span className="text-emerald-400 font-bold">5. Gemini LLM Reasoning</span> ➔ Generate 2-sentence executive summary & SHAP attributions
              </div>
              <div className="flex items-center space-x-3 text-slate-300 pl-20 border-l-2 border-emerald-500">
                <span className="text-purple-400 font-bold">6. Audit Log Write</span> ➔ Store record in Audit Ledger & return response JSON
              </div>
            </div>
          </div>
        )}

        {/* DIAGRAM 4: Use Case Diagram */}
        {activeDiagram === 'usecase' && (
          <div className="w-full space-y-4">
            <div className="text-center mb-4">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">System Use Case & Role Boundaries</h3>
              <p className="text-xs text-slate-400">Role-Based Access Control (RBAC) capabilities</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-4 bg-black/40 rounded-lg border border-indigo-500/30 space-y-2">
                <div className="font-bold text-indigo-400">Role: Admin</div>
                <div className="text-slate-300">• Full platform access</div>
                <div className="text-slate-300">• Create & delete dynamic rules</div>
                <div className="text-slate-300">• Verify or suspend marketplace sellers</div>
                <div className="text-slate-300">• Export compliance reports</div>
              </div>

              <div className="p-4 bg-black/40 rounded-lg border border-cyan-500/30 space-y-2">
                <div className="font-bold text-cyan-400">Role: Safety Analyst</div>
                <div className="text-slate-300">• Inspect flagged transactions</div>
                <div className="text-slate-300">• Approve / Hold counterfeit listings</div>
                <div className="text-slate-300">• Review fake review ring clusters</div>
                <div className="text-slate-300">• View audit logs & SHAP attributions</div>
              </div>

              <div className="p-4 bg-black/40 rounded-lg border border-emerald-500/30 space-y-2">
                <div className="font-bold text-emerald-400">Role: Seller</div>
                <div className="text-slate-300">• View seller trust rating</div>
                <div className="text-slate-300">• Submit product listings for screening</div>
                <div className="text-slate-300">• View held listing resolution notes</div>
              </div>
            </div>
          </div>
        )}

        {/* DIAGRAM 5: Decision Flowchart */}
        {activeDiagram === 'flowchart' && (
          <div className="w-full space-y-4 text-xs font-mono">
            <div className="text-center mb-4">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Counterfeit Listing Inspection Decision Flowchart</h3>
            </div>

            <div className="flex flex-col items-center space-y-3 max-w-md mx-auto">
              <div className="p-3 bg-black/40 rounded-lg border border-white/10 text-white w-full text-center">
                New Product Listing Submitted
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 rotate-90" />

              <div className="p-3 bg-black/40 rounded-lg border border-amber-500/40 text-amber-300 w-full text-center">
                Check MSRP Discount Anomaly &gt; 50%?
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 rotate-90" />

              <div className="p-3 bg-black/40 rounded-lg border border-indigo-500/40 text-indigo-300 w-full text-center">
                YOLOv11 Logo & BLIP Packaging Feature Match?
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 rotate-90" />

              <div className="p-3 bg-black/40 rounded-lg border border-rose-500/40 text-rose-300 w-full text-center">
                Score &gt;= 85 ➔ Reject Listing & Ban Seller<br />
                Score 50-84 ➔ Hold Listing for Analyst Review<br />
                Score &lt; 50 ➔ Approve Listing
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
