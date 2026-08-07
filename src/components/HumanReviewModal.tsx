import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, X, Check, AlertOctagon, RotateCcw, BrainCircuit, Database } from 'lucide-react';

interface HumanReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseData: {
    id: string;
    type: 'RISK' | 'COUNTERFEIT' | 'REVIEW';
    title: string;
    subtitle: string;
    score: number;
    reasons: string[];
    shapValues?: any[];
  };
  onReviewSubmitted: () => void;
}

export const HumanReviewModal: React.FC<HumanReviewModalProps> = ({
  isOpen,
  onClose,
  caseData,
  onReviewSubmitted
}) => {
  const [decision, setDecision] = useState<'APPROVE' | 'REJECT' | 'HOLD'>('APPROVE');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/human-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: caseData.id,
          caseType: caseData.type,
          decision,
          reviewerNotes: notes,
          reviewerId: 'Safety Analyst Alex'
        })
      });
      const data = await res.json();
      setSubmittedMessage(`Analyst override saved! Case ${caseData.id} updated and feedback sample stored in retrain queue (Total Queue: ${data.retrainingQueueTotal}).`);
      setTimeout(() => {
        setSubmittedMessage(null);
        onReviewSubmitted();
        onClose();
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in duration-200">
      <div className="bg-[#141418] border border-white/10 rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl space-y-0">
        {/* Header */}
        <div className="p-4 bg-[#18181f] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <BrainCircuit className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                HUMAN ANALYST REVIEW QUEUE & MODEL RETRAIN FEEDBACK
              </h3>
              <p className="text-[10px] text-slate-400">Case ID: {caseData.id} • Type: {caseData.type}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[500px] overflow-y-auto">
          {/* Case Summary Card */}
          <div className="p-4 bg-black/40 rounded-lg border border-white/10 flex justify-between items-start">
            <div>
              <div className="text-sm font-bold text-white">{caseData.title}</div>
              <div className="text-xs text-slate-400 mt-0.5">{caseData.subtitle}</div>
            </div>
            <div className={`px-3 py-1 rounded text-xs font-mono font-bold ${
              caseData.score >= 75 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}>
              AI RISK SCORE: {caseData.score}/100
            </div>
          </div>

          {/* Model Reasons & SHAP Explanation */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono text-indigo-400 uppercase tracking-wider">
              AI MODEL EXPLANATION & SHAP FACTORS:
            </div>
            <div className="bg-[#18181f] p-3 rounded border border-white/5 space-y-1 text-xs text-slate-300">
              {caseData.reasons.map((r, i) => (
                <div key={i} className="flex items-start space-x-2">
                  <span className="text-indigo-400">•</span>
                  <span>{r}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Analyst Override Form */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="text-[11px] font-mono text-slate-300 uppercase tracking-wider">
              ANALYST DECISION OVERRIDE:
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDecision('APPROVE')}
                className={`p-3 rounded border text-xs font-mono font-semibold flex items-center justify-center space-x-2 transition ${
                  decision === 'APPROVE' ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300' : 'bg-black/30 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>APPROVE (SAFE)</span>
              </button>

              <button
                type="button"
                onClick={() => setDecision('HOLD')}
                className={`p-3 rounded border text-xs font-mono font-semibold flex items-center justify-center space-x-2 transition ${
                  decision === 'HOLD' ? 'bg-amber-600/30 border-amber-500 text-amber-300' : 'bg-black/30 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <AlertOctagon className="w-4 h-4" />
                <span>HOLD FOR VERIFY</span>
              </button>

              <button
                type="button"
                onClick={() => setDecision('REJECT')}
                className={`p-3 rounded border text-xs font-mono font-semibold flex items-center justify-center space-x-2 transition ${
                  decision === 'REJECT' ? 'bg-rose-600/30 border-rose-500 text-rose-300' : 'bg-black/30 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>REJECT & BLOCK</span>
              </button>
            </div>

            <textarea
              placeholder="Analyst audit notes for model retraining dataset e.g. 'False positive due to VIP customer promotional code usage'"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded p-3 text-xs text-white outline-none focus:border-indigo-500 h-20 font-sans"
            />
          </div>

          {submittedMessage && (
            <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono rounded flex items-center space-x-2">
              <Database className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{submittedMessage}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#18181f] border-t border-white/10 flex items-center justify-between">
          <div className="text-[10px] text-slate-500 font-mono flex items-center space-x-1">
            <RotateCcw className="w-3 h-3 text-indigo-400" />
            <span>Feeds active model retraining dataset</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 text-xs rounded font-mono"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded font-mono font-bold"
            >
              {submitting ? 'Saving Feedback...' : 'Submit Human Override'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
