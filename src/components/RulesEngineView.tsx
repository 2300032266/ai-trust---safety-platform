import React, { useState } from 'react';
import { Rule, User } from '../types';
import { Sliders, Plus, ToggleLeft, ToggleRight, Trash2, Check, ShieldAlert, Search, MessageSquare, Sparkles, Shield, UserCheck, Store, Info } from 'lucide-react';

interface RulesEngineViewProps {
  rules: Rule[];
  currentUser?: User;
  onCreateRule: (rule: Omit<Rule, 'id' | 'createdAt'>) => void;
  onUpdateRule: (id: string, updates: Partial<Rule>) => void;
  onDeleteRule: (id: string) => void;
}

export const RulesEngineView: React.FC<RulesEngineViewProps> = ({
  rules,
  currentUser,
  onCreateRule,
  onUpdateRule,
  onDeleteRule
}) => {
  const [activeCategory, setActiveCategory] = useState<'RISK' | 'COUNTERFEIT' | 'REVIEW'>('RISK');
  const [showModal, setShowModal] = useState(false);

  // New Rule Form State
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleDesc, setNewRuleDesc] = useState('');
  const [newRuleCategory, setNewRuleCategory] = useState<'RISK' | 'COUNTERFEIT' | 'REVIEW'>('RISK');
  const [newRuleLogic, setNewRuleLogic] = useState<'AND' | 'OR'>('AND');
  const [newRuleImpact, setNewRuleImpact] = useState(30);

  // Condition 1
  const [condField, setCondField] = useState('amount');
  const [condOp, setCondOp] = useState<any>('GREATER_THAN');
  const [condVal, setCondVal] = useState('500');

  const activeRole = currentUser?.role || 'SAFETY_ANALYST';

  const filteredRules = rules.filter(r => r.category === activeCategory);

  const applyRolePreset = (type: 'SELLER' | 'ANALYST' | 'ADMIN') => {
    if (type === 'SELLER') {
      setNewRuleName('Store Protection: Minimum Buyer Trust Score');
      setNewRuleDesc('Sellers can enforce a minimum buyer trust score of 40 for COD orders exceeding $300.');
      setNewRuleCategory('RISK');
      setCondField('userTrustScore');
      setCondOp('LESS_THAN');
      setCondVal('40');
      setNewRuleImpact(35);
    } else if (type === 'ANALYST') {
      setNewRuleName('Analyst Model Adjustment: Proxy IP Detection');
      setNewRuleDesc('Safety Analysts tune risk scoring by +45 points when an anonymous proxy or VPN IP address is detected.');
      setNewRuleCategory('RISK');
      setCondField('isProxyOrVpn');
      setCondOp('EQUALS');
      setCondVal('true');
      setNewRuleImpact(45);
    } else {
      setNewRuleName('Admin Global Policy: Luxury Brand Price Floor');
      setNewRuleDesc('System Admin rule enforcing strict review when listed item price is 80% below official retail MSRP.');
      setNewRuleCategory('COUNTERFEIT');
      setCondField('priceDiscountPercent');
      setCondOp('GREATER_THAN');
      setCondVal('80');
      setNewRuleImpact(50);
    }
  };

  const handleCreate = () => {
    if (!newRuleName) return;
    onCreateRule({
      name: newRuleName,
      category: newRuleCategory,
      description: newRuleDesc || 'Custom fraud policy rule',
      conditionLogic: newRuleLogic,
      conditions: [
        { field: condField, operator: condOp, value: condVal }
      ],
      action: 'FLAG',
      scoreImpact: Number(newRuleImpact),
      enabled: true,
      creatorRole: activeRole
    });
    setShowModal(false);
    setNewRuleName('');
    setNewRuleDesc('');
  };

  return (
    <div id="rules-engine-view" className="space-y-6 pb-12 font-sans">
      {/* Header */}
      <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-[10px] font-mono uppercase tracking-widest mb-1">
            <Sliders className="w-3.5 h-3.5" /> DYNAMIC FRAUD RULES ENGINE
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Declarative Policy Rules & Real-time Score Adjustments</h2>
          <p className="text-xs text-slate-400 mt-1">
            Build custom IF/THEN conditional logic for Risk Scoring, Authenticity Inspection & Review Moderation agents.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded shadow-sm flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" /> Add Dynamic Rule
        </button>
      </div>

      {/* Role Authority & Capabilities Banner */}
      <div className="bg-[#181822] p-4 rounded-lg border border-indigo-500/30 space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-indigo-400" /> MULTI-ROLE RULE MANAGEMENT MATRIX
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
              ACTIVE SESSION ROLE: {activeRole}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">All 3 roles can configure & test rules</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className={`p-3 rounded border transition ${activeRole === 'ADMIN' ? 'bg-indigo-950/40 border-indigo-500/50 text-white' : 'bg-black/30 border-white/5 text-slate-400'}`}>
            <div className="flex items-center space-x-1.5 font-mono font-bold text-indigo-400 mb-1">
              <Shield className="w-3.5 h-3.5" /> ADMIN ROLE
            </div>
            <p className="text-[11px] leading-relaxed">
              Global platform override power. Can create platform-wide security rules, force enable/disable any rule, and purge obsolete policies.
            </p>
          </div>

          <div className={`p-3 rounded border transition ${activeRole === 'SAFETY_ANALYST' ? 'bg-indigo-950/40 border-indigo-500/50 text-white' : 'bg-black/30 border-white/5 text-slate-400'}`}>
            <div className="flex items-center space-x-1.5 font-mono font-bold text-cyan-400 mb-1">
              <UserCheck className="w-3.5 h-3.5" /> SAFETY ANALYST ROLE
            </div>
            <p className="text-[11px] leading-relaxed">
              ML Model Tuning. Can configure XGBoost/YOLO/RoBERTa risk score multipliers, proxy IP thresholds, and review farm detection rules.
            </p>
          </div>

          <div className={`p-3 rounded border transition ${activeRole === 'SELLER' ? 'bg-indigo-950/40 border-indigo-500/50 text-white' : 'bg-black/30 border-white/5 text-slate-400'}`}>
            <div className="flex items-center space-x-1.5 font-mono font-bold text-amber-400 mb-1">
              <Store className="w-3.5 h-3.5" /> SELLER ROLE
            </div>
            <p className="text-[11px] leading-relaxed">
              Store & Brand Protection. Sellers can create custom rules for their store listings (e.g., minimum buyer trust scores, verified review filters).
            </p>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center space-x-2 bg-[#141418] p-1.5 rounded-lg border border-white/10 w-fit text-xs font-mono">
        <button
          onClick={() => setActiveCategory('RISK')}
          className={`px-3 py-1.5 rounded text-[11px] font-semibold transition flex items-center gap-2 ${
            activeCategory === 'RISK' ? 'bg-rose-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" /> RISK RULES ({rules.filter(r => r.category === 'RISK').length})
        </button>
        <button
          onClick={() => setActiveCategory('COUNTERFEIT')}
          className={`px-3 py-1.5 rounded text-[11px] font-semibold transition flex items-center gap-2 ${
            activeCategory === 'COUNTERFEIT' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Search className="w-3.5 h-3.5" /> COUNTERFEIT RULES ({rules.filter(r => r.category === 'COUNTERFEIT').length})
        </button>
        <button
          onClick={() => setActiveCategory('REVIEW')}
          className={`px-3 py-1.5 rounded text-[11px] font-semibold transition flex items-center gap-2 ${
            activeCategory === 'REVIEW' ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" /> REVIEW RULES ({rules.filter(r => r.category === 'REVIEW').length})
        </button>
      </div>

      {/* Rule Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRules.map(rule => (
          <div
            key={rule.id}
            className={`p-5 rounded-lg border transition space-y-4 ${
              rule.enabled
                ? 'bg-[#141418] border-white/10'
                : 'bg-black/20 border-white/5 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs text-indigo-400 font-bold">{rule.id}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-slate-300 font-mono border border-white/5">
                    LOGIC: {rule.conditionLogic}
                  </span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase border ${
                    rule.creatorRole === 'SELLER' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                    rule.creatorRole === 'ADMIN' ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' :
                    'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                  }`}>
                    ROLE: {rule.creatorRole || 'SAFETY_ANALYST'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white mt-1">{rule.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{rule.description}</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onUpdateRule(rule.id, { enabled: !rule.enabled })}
                  className="text-slate-400 hover:text-white transition"
                  title={rule.enabled ? 'Disable Rule' : 'Enable Rule'}
                >
                  {rule.enabled ? <ToggleRight className="w-6 h-6 text-emerald-400" /> : <ToggleLeft className="w-6 h-6 text-slate-600" />}
                </button>
                <button
                  onClick={() => onDeleteRule(rule.id)}
                  className="text-slate-500 hover:text-rose-400 transition"
                  title="Delete Rule"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Conditions Box */}
            <div className="bg-black/40 p-3 rounded border border-white/5 space-y-1.5 text-xs font-mono">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider">IF Conditions</div>
              {rule.conditions.map((cond, idx) => (
                <div key={idx} className="text-cyan-300">
                  <span className="text-indigo-400">{cond.field}</span> {cond.operator} <span className="text-amber-300">{JSON.stringify(cond.value)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-white/5 font-mono">
              <span className="text-slate-400">Action: <strong className="text-white uppercase font-mono">{rule.action}</strong></span>
              <span className="text-rose-400 font-bold">+{rule.scoreImpact} Score Impact</span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Creating New Rule */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 font-sans">
          <div className="bg-[#141418] border border-white/10 rounded-lg p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-mono uppercase flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" /> Create Dynamic Policy Rule
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Creator: {activeRole}
              </span>
            </div>

            {/* Quick Role Presets */}
            <div className="space-y-1.5">
              <label className="text-slate-400 block font-mono text-[10px] uppercase">Quick Role Presets</label>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => applyRolePreset('SELLER')}
                  className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 rounded font-semibold text-center"
                >
                  + Seller Preset
                </button>
                <button
                  type="button"
                  onClick={() => applyRolePreset('ANALYST')}
                  className="p-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 rounded font-semibold text-center"
                >
                  + Analyst Preset
                </button>
                <button
                  type="button"
                  onClick={() => applyRolePreset('ADMIN')}
                  className="p-1.5 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 rounded font-semibold text-center"
                >
                  + Admin Preset
                </button>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-mono text-[11px]">Rule Name</label>
                <input
                  type="text"
                  placeholder="e.g., High Value COD Proxy Address Mismatch"
                  value={newRuleName}
                  onChange={e => setNewRuleName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono text-[11px]">Category</label>
                <select
                  value={newRuleCategory}
                  onChange={e => setNewRuleCategory(e.target.value as any)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                >
                  <option value="RISK">Risk Agent (Fraud)</option>
                  <option value="COUNTERFEIT">Authenticity Agent (Counterfeit)</option>
                  <option value="REVIEW">Review Moderation Agent</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono text-[11px]">Description</label>
                <input
                  type="text"
                  placeholder="Brief rule trigger explanation..."
                  value={newRuleDesc}
                  onChange={e => setNewRuleDesc(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">Field</label>
                  <input
                    type="text"
                    value={condField}
                    onChange={e => setCondField(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">Operator</label>
                  <select
                    value={condOp}
                    onChange={e => setCondOp(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 text-[10px] font-mono"
                  >
                    <option value="EQUALS">EQUALS</option>
                    <option value="GREATER_THAN">GREATER_THAN</option>
                    <option value="LESS_THAN">LESS_THAN</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">Value</label>
                  <input
                    type="text"
                    value={condVal}
                    onChange={e => setCondVal(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono text-[11px]">Score Impact (+ Score)</label>
                <input
                  type="number"
                  value={newRuleImpact}
                  onChange={e => setNewRuleImpact(Number(e.target.value))}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 font-mono">
              <button
                onClick={() => setShowModal(false)}
                className="px-3 py-1.5 bg-black/40 border border-white/10 hover:bg-white/5 text-slate-300 text-xs rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded"
              >
                Save Rule as {activeRole}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
