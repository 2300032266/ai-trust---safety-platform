import React, { useState } from 'react';
import { GitMerge, ShieldAlert, Search, MessageSquare, ShieldCheck, X, ArrowRight, Play, CheckCircle2, AlertTriangle, FileText, Bot } from 'lucide-react';

interface MultiAgentPipelineModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MultiAgentPipelineModal: React.FC<MultiAgentPipelineModalProps> = ({ isOpen, onClose }) => {
  const [running, setRunning] = useState(false);
  const [pipelineResult, setPipelineResult] = useState<any>(null);

  if (!isOpen) return null;

  const handleRunPipeline = async () => {
    setRunning(true);
    setPipelineResult(null);

    const samplePayload = {
      transaction: {
        id: `TXN-${Math.floor(88000 + Math.random() * 1000)}`,
        orderId: `ORD-${Math.floor(99000 + Math.random() * 1000)}`,
        userId: 'USR_701',
        userName: 'David Miller',
        userTrustScore: 18,
        userAccountAgeDays: 3,
        sellerId: 'SEL_903',
        sellerName: 'Velocity Bargains Inc',
        sellerRating: 2.8,
        amount: 1499.99,
        paymentMethod: 'COD' as const,
        shippingAddress: '404 Phantom Way, Newark, NJ 07102',
        billingAddress: '12 Gateway Blvd, Miami, FL 33101',
        isDiffShipping: true,
        ipAddress: '185.220.101.4',
        ipCountry: 'RU',
        deviceId: 'DEV-F928A',
        deviceFingerprint: 'FP_ANDROID_EMULATOR_0912',
        isProxyOrVpn: true,
        orderItems: [{ productId: 'PRD-881', productName: 'iPhone 16 Pro Max 512GB', quantity: 1, price: 1499.99 }],
        createdAt: new Date().toISOString(),
        status: 'FLAGGED' as const
      },
      productListing: {
        productId: 'PRD-LUX-001',
        productName: 'Louis Vuitton Neverfull MM Damier Ebene Handbag',
        brand: 'Louis Vuitton',
        claimedBrand: 'Louis Vuitton',
        price: 349.00,
        msrp: 2030.00,
        images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600']
      },
      reviewSample: {
        reviewId: 'RVW-10029',
        reviewerName: 'JohnD_Reviews99',
        reviewerIp: '185.190.140.22',
        reviewerAccountAgeDays: 1,
        rating: 5,
        reviewTitle: 'Unbelievable product extraordinary performance!',
        reviewText: 'I am extremely satisfied with this exceptional purchase. The device arrived in flawless condition. Highly recommend!'
      }
    };

    try {
      const res = await fetch('/api/agent/pipeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(samplePayload)
      });
      const data = await res.json();
      setPipelineResult(data);
    } catch (err) {
      console.error('Pipeline error:', err);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in duration-200">
      <div className="bg-[#141418] border border-white/10 rounded-xl w-full max-w-3xl overflow-hidden shadow-2xl space-y-0">
        {/* Header */}
        <div className="p-4 bg-[#18181f] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <GitMerge className="w-5 h-5 text-indigo-400 animate-pulse" />
            <div>
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                MULTI-AGENT ORCHESTRATED CHAIN PIPELINE
              </h3>
              <p className="text-[10px] text-slate-400">Sequential Chain: Risk Agent ➔ Counterfeit Agent ➔ Review Agent ➔ Marketplace Safety Decision Agent</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5 max-h-[520px] overflow-y-auto">
          {/* Controls */}
          <div className="flex items-center justify-between bg-black/40 p-4 rounded-lg border border-white/10">
            <div>
              <div className="text-xs font-bold text-white">Execute Full Multi-Agent Risk Sequence</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Runs transaction risk scoring, authenticity vision check, review farm NLP, and decision synthesis.</div>
            </div>
            <button
              onClick={handleRunPipeline}
              disabled={running}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded font-mono text-xs font-bold flex items-center space-x-2 shrink-0 shadow-lg shadow-indigo-600/30"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{running ? 'Orchestrating Agents...' : 'Run Pipeline'}</span>
            </button>
          </div>

          {/* Pipeline Visual Steps */}
          <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono">
            <div className="p-3 bg-[#18181f] rounded border border-indigo-500/30 space-y-1">
              <div className="text-indigo-400 font-bold text-[10px] uppercase">1. RISK AGENT</div>
              <div className="text-slate-300 text-[11px]">XGBoost / CatBoost</div>
              <div className="text-[10px] text-slate-500">Transaction & COD</div>
            </div>

            <div className="p-3 bg-[#18181f] rounded border border-amber-500/30 space-y-1">
              <div className="text-amber-400 font-bold text-[10px] uppercase">2. AUTHENTICITY</div>
              <div className="text-slate-300 text-[11px]">YOLOv11 & CLIP</div>
              <div className="text-[10px] text-slate-500">Logo & Packaging</div>
            </div>

            <div className="p-3 bg-[#18181f] rounded border border-cyan-500/30 space-y-1">
              <div className="text-cyan-400 font-bold text-[10px] uppercase">3. REVIEW AGENT</div>
              <div className="text-slate-300 text-[11px]">RoBERTa / GNN</div>
              <div className="text-[10px] text-slate-500">Review Farm Rings</div>
            </div>

            <div className="p-3 bg-[#18181f] rounded border border-rose-500/30 space-y-1">
              <div className="text-rose-400 font-bold text-[10px] uppercase">4. DECISION AGENT</div>
              <div className="text-slate-300 text-[11px]">Gemini AI Synthesis</div>
              <div className="text-[10px] text-slate-500">Auto Enforcement</div>
            </div>
          </div>

          {/* Pipeline Results */}
          {pipelineResult && (
            <div className="space-y-4 animate-in fade-in duration-300">
              {/* Threat Score Banner */}
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-white font-mono">
                      HOLISTIC MARKETPLACE THREAT SCORE: {pipelineResult.holisticMarketplaceScore}/100 ({pipelineResult.threatLevel})
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      Pipeline ID: {pipelineResult.pipelineId} • Multi-Agent Confidence: 98%
                    </div>
                  </div>
                </div>
              </div>

              {/* Execution Steps Detail Table */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-indigo-400 uppercase tracking-wider">
                  EXECUTION LOG & AGENT GRAPH:
                </div>
                <div className="bg-black/50 rounded border border-white/10 p-3 space-y-2 text-xs font-mono">
                  {pipelineResult.agentGraphExecution.map((step: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between border-b border-white/5 pb-2 last:border-none last:pb-0">
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-slate-200">{step.agentName}</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-slate-400">{step.executionTimeMs}ms</span>
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          step.score > 60 ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                          SCORE: {step.score}/100
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Automated Enforcement Actions */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-rose-400 uppercase tracking-wider">
                  ORCHESTRATED ENFORCEMENT ACTIONS EXECUTED:
                </div>
                <div className="bg-rose-500/5 p-3 rounded border border-rose-500/20 space-y-1.5 text-xs text-rose-200 font-mono">
                  {pipelineResult.orchestratedActions.map((act: string, idx: number) => (
                    <div key={idx} className="flex items-start space-x-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                      <span>{act}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Executive Gemini Synthesis */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5" /> EXECUTIVE GEMINI REPORT BRIEFING:
                </div>
                <div className="bg-[#18181f] p-3 rounded border border-white/10 text-xs text-slate-300 font-sans leading-relaxed whitespace-pre-line">
                  {pipelineResult.executiveReport}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
