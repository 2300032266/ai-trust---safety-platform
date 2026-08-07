import React, { useState } from 'react';
import { Transaction, RiskAssessment } from '../types';
import { ShieldAlert, Cpu, Sparkles, CheckCircle2, AlertTriangle, XCircle, Sliders, Play, RefreshCw, BarChart2, Plus, UserPlus, X } from 'lucide-react';

interface RiskAgentViewProps {
  transactions: Transaction[];
  selectedTransaction?: Transaction;
  onEvaluate: (txnData: Transaction) => Promise<RiskAssessment>;
  onAddTransaction?: (txn: Transaction) => void;
}

export const RiskAgentView: React.FC<RiskAgentViewProps> = ({
  transactions,
  selectedTransaction,
  onEvaluate,
  onAddTransaction
}) => {
  const defaultTxn = selectedTransaction || transactions[0];

  // Editable Form Sandbox State
  const [formData, setFormData] = useState<Transaction>({ ...defaultTxn });
  const [assessment, setAssessment] = useState<RiskAssessment | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // New Transaction Form State
  const [newUserName, setNewUserName] = useState('Sarah Jenkins');
  const [newUserEmail, setNewUserEmail] = useState('sjenkins@mail.com');
  const [newAmount, setNewAmount] = useState(899.99);
  const [newPayment, setNewPayment] = useState<'COD' | 'CREDIT_CARD' | 'DIGITAL_WALLET' | 'BANK_TRANSFER'>('COD');
  const [newAddrMismatch, setNewAddrMismatch] = useState(true);
  const [newProxy, setNewProxy] = useState(true);
  const [newTrustScore, setNewTrustScore] = useState(25);
  const [newAccountAge, setNewAccountAge] = useState(4);

  const handleSelectTransaction = (txn: Transaction) => {
    setFormData({ ...txn });
    setAssessment(null);
  };

  const handleRunEvaluation = async () => {
    setLoading(true);
    try {
      const res = await onEvaluate(formData);
      setAssessment(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewOrder = () => {
    const newTxn: Transaction = {
      id: `TXN-${Math.floor(88000 + Math.random() * 1000)}`,
      orderId: `ORD-${Math.floor(99000 + Math.random() * 1000)}`,
      userId: `USR_${Date.now().toString().slice(-4)}`,
      userName: newUserName,
      userTrustScore: Number(newTrustScore),
      userAccountAgeDays: Number(newAccountAge),
      sellerId: 'SEL_903',
      sellerName: 'Velocity Bargains Inc',
      sellerRating: 3.2,
      amount: Number(newAmount),
      paymentMethod: newPayment,
      shippingAddress: '742 Evergreen Terrace, Springfield, OR',
      billingAddress: '100 Industrial Parkway, Seattle, WA',
      isDiffShipping: newAddrMismatch,
      ipAddress: `185.220.${Math.floor(Math.random()*100)}.${Math.floor(Math.random()*250)}`,
      ipCountry: newProxy ? 'RU' : 'US',
      deviceId: `DEV-${Math.floor(1000 + Math.random()*9000)}`,
      deviceFingerprint: newProxy ? 'FP_ANONYMOUS_PROXY' : 'FP_STANDARD_CHROME',
      isProxyOrVpn: newProxy,
      orderItems: [{ productId: 'PRD-CUSTOM', productName: 'Custom Monitored Order Item', quantity: 1, price: Number(newAmount) }],
      createdAt: new Date().toISOString(),
      status: 'FLAGGED'
    };

    if (onAddTransaction) onAddTransaction(newTxn);
    setFormData(newTxn);
    setShowAddModal(false);
    setAssessment(null);
  };

  return (
    <div id="risk-agent-view" className="space-y-6 pb-12 font-sans">
      {/* Header Banner */}
      <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-rose-400 text-[10px] font-mono uppercase tracking-widest mb-1">
            <ShieldAlert className="w-3.5 h-3.5" /> AGENT 1: RISK SCORING & FRAUD CLASSIFIER
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Predictive Return, COD Refusal & Empty-Box Fraud Detection</h2>
          <p className="text-xs text-slate-400 mt-1">
            Ensemble pipeline combining XGBoost, LightGBM, CatBoost & Random Forest with SHAP feature attribution & dynamic rule evaluation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRunEvaluation}
            disabled={loading}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded shadow-sm flex items-center gap-2 transition"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Evaluate Fraud Score
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Transaction Selector & Simulator Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Select Transactions */}
          <div className="bg-[#141418] p-4 rounded-lg border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Select User Transaction</h3>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-2.5 py-1 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-300 font-mono text-[11px] font-semibold rounded flex items-center gap-1 transition"
              >
                <Plus className="w-3 h-3" />
                <span>Add User Order</span>
              </button>
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {transactions.map(t => (
                <button
                  key={t.id}
                  onClick={() => handleSelectTransaction(t)}
                  className={`w-full text-left p-2.5 rounded border text-xs transition flex items-center justify-between font-mono ${
                    formData.id === t.id
                      ? 'bg-white/10 border-indigo-500 text-white font-semibold'
                      : 'bg-black/40 border-white/5 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  <div>
                    <div className="text-indigo-400 font-bold">{t.id} - ${t.amount}</div>
                    <div className="text-[10px] text-slate-400 font-sans">{t.userName} ({t.paymentMethod})</div>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">{t.isDiffShipping ? 'DIFF ADDR' : 'MATCHED'}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Feature Sandbox Form */}
          <div className="bg-[#141418] p-5 rounded-lg border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-xs font-mono font-semibold text-white uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" /> Interactive Feature Simulator
              </h3>
              <span className="text-[10px] font-mono text-slate-500">IEEE-CIS</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-mono text-[11px]">Order Amount ($)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">User Trust Score (0-100)</label>
                  <input
                    type="number"
                    value={formData.userTrustScore}
                    onChange={e => setFormData({ ...formData, userTrustScore: Number(e.target.value) })}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">Account Age (Days)</label>
                  <input
                    type="number"
                    value={formData.userAccountAgeDays}
                    onChange={e => setFormData({ ...formData, userAccountAgeDays: Number(e.target.value) })}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono text-[11px]">Payment Method</label>
                <select
                  value={formData.paymentMethod}
                  onChange={e => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono focus:border-indigo-500 outline-none"
                >
                  <option value="COD">Cash On Delivery (COD)</option>
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="DIGITAL_WALLET">Digital Wallet</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <label className="flex items-center space-x-2 text-slate-300 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={formData.isDiffShipping}
                    onChange={e => setFormData({ ...formData, isDiffShipping: e.target.checked })}
                    className="rounded bg-black/50 border-white/10 text-indigo-600"
                  />
                  <span>Address Mismatch</span>
                </label>

                <label className="flex items-center space-x-2 text-slate-300 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={formData.isProxyOrVpn}
                    onChange={e => setFormData({ ...formData, isProxyOrVpn: e.target.checked })}
                    className="rounded bg-black/50 border-white/10 text-indigo-600"
                  />
                  <span>VPN / Proxy</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Inspection Output & SHAP Waterfall (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {assessment ? (
            <div className="space-y-6">
              {/* Score Banner */}
              <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">ASSIGNED RISK SCORE</div>
                  <div className="flex items-baseline space-x-3 mt-1">
                    <span className={`text-3xl font-bold font-mono ${
                      assessment.riskScore >= 75 ? 'text-rose-400' :
                      assessment.riskScore >= 40 ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {assessment.riskScore}/100
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold font-mono uppercase ${
                      assessment.riskLevel === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      assessment.riskLevel === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {assessment.riskLevel} RISK
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-mono uppercase">RECOMMENDED ACTION</div>
                  <div className="text-sm font-bold text-white mt-1 font-mono uppercase">{assessment.recommendedAction}</div>
                  <div className="text-[10px] text-cyan-400 mt-0.5 font-mono">CONFIDENCE: {assessment.agentConfidence}%</div>
                </div>
              </div>

              {/* Gemini Reasoning Executive Explanation */}
              <div className="bg-[#141418] p-4 rounded-lg border border-white/10 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-indigo-400 font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> AI REASONING (GEMINI 3.6 PRO)
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-sans">
                  {assessment.reasons[0]}
                </p>
              </div>

              {/* SHAP Feature Importance Waterfall */}
              <div className="bg-[#141418] p-5 rounded-lg border border-white/10 space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="text-xs font-mono font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-indigo-400" /> SHAP Feature Impact Breakdown
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono">Tree Attributions</span>
                </div>

                <div className="space-y-2.5">
                  {assessment.shapValues.map((s, idx) => (
                    <div key={idx} className="space-y-1 text-xs">
                      <div className="flex justify-between text-slate-300 font-mono">
                        <span>{s.feature} ({s.value})</span>
                        <span className={`font-bold ${s.shapValue > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {s.shapValue > 0 ? `+${s.shapValue}` : s.shapValue}
                        </span>
                      </div>
                      <div className="w-full bg-black/50 h-1.5 rounded overflow-hidden flex">
                        <div
                          style={{ width: `${Math.abs(s.shapValue) * 200}%` }}
                          className={`h-full rounded ${s.shapValue > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                        />
                      </div>
                      <div className="text-[10px] text-slate-400">{s.description}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ML Model Ensemble Probabilities */}
              <div className="bg-[#141418] p-4 rounded-lg border border-white/10">
                <div className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-3">Ensemble Model Predictor Outputs</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-2.5 bg-black/40 rounded border border-white/5">
                    <div className="text-[10px] text-slate-500 font-mono">XGBoost</div>
                    <div className="text-sm font-bold text-white font-mono mt-1">{(assessment.modelMetrics.xgboostProbability * 100).toFixed(1)}%</div>
                  </div>
                  <div className="p-2.5 bg-black/40 rounded border border-white/5">
                    <div className="text-[10px] text-slate-500 font-mono">LightGBM</div>
                    <div className="text-sm font-bold text-white font-mono mt-1">{(assessment.modelMetrics.lightgbmProbability * 100).toFixed(1)}%</div>
                  </div>
                  <div className="p-2.5 bg-black/40 rounded border border-white/5">
                    <div className="text-[10px] text-slate-500 font-mono">CatBoost</div>
                    <div className="text-sm font-bold text-white font-mono mt-1">{(assessment.modelMetrics.catboostProbability * 100).toFixed(1)}%</div>
                  </div>
                  <div className="p-2.5 bg-black/40 rounded border border-white/5">
                    <div className="text-[10px] text-slate-500 font-mono">Random Forest</div>
                    <div className="text-sm font-bold text-white font-mono mt-1">{(assessment.modelMetrics.randomForestProbability * 100).toFixed(1)}%</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#141418] border border-dashed border-white/10 rounded-lg p-12 text-center text-slate-400 space-y-3">
              <Cpu className="w-10 h-10 mx-auto text-indigo-400 opacity-60" />
              <div className="text-sm font-medium text-slate-200">No Evaluation Loaded</div>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Select a transaction on the left or adjust features in the simulator and click "Evaluate Fraud Score".
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add New User Order Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in duration-200">
          <div className="bg-[#141418] border border-white/10 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl space-y-4">
            <div className="p-4 bg-[#18181f] border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-indigo-400 font-mono text-xs font-bold uppercase tracking-wider">
                <UserPlus className="w-4 h-4" /> ADD NEW USER TRANSACTION TO CHECK
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-mono">User Name</label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={e => setNewUserName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">Order Amount ($)</label>
                  <input
                    type="number"
                    value={newAmount}
                    onChange={e => setNewAmount(Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">Payment Method</label>
                  <select
                    value={newPayment}
                    onChange={e => setNewPayment(e.target.value as any)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-indigo-500"
                  >
                    <option value="COD">Cash On Delivery (COD)</option>
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="DIGITAL_WALLET">Digital Wallet</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">User Trust Score (0-100)</label>
                  <input
                    type="number"
                    value={newTrustScore}
                    onChange={e => setNewTrustScore(Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">Account Age (Days)</label>
                  <input
                    type="number"
                    value={newAccountAge}
                    onChange={e => setNewAccountAge(Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <label className="flex items-center space-x-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newAddrMismatch}
                    onChange={e => setNewAddrMismatch(e.target.checked)}
                    className="rounded bg-black/50 border-white/10 text-indigo-600"
                  />
                  <span>Address Mismatch</span>
                </label>

                <label className="flex items-center space-x-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newProxy}
                    onChange={e => setNewProxy(e.target.checked)}
                    className="rounded bg-black/50 border-white/10 text-indigo-600"
                  />
                  <span>VPN / Proxy IP</span>
                </label>
              </div>
            </div>

            <div className="p-4 bg-[#18181f] border-t border-white/10 flex justify-end space-x-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 text-xs rounded font-mono"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateNewOrder}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded font-mono"
              >
                Add Order & Load
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
