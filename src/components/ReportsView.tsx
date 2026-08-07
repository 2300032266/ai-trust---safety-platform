import React from 'react';
import { ModelMetrics } from '../types';
import { BarChart3, Download, Layers, CheckCircle2, FileSpreadsheet, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ReportsViewProps {
  modelMetrics: ModelMetrics[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ modelMetrics }) => {
  const handleExportCSV = () => {
    const headers = 'Model Name,Category,Precision,Recall,F1 Score,ROC-AUC / mAP\n';
    const rows = modelMetrics.map(m =>
      `"${m.name}","${m.category}",${m.precision},${m.recall},${m.f1Score},${m.rocAuc || m.mAP || m.accuracy || 0}`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TrustGuard_AI_Model_Evaluation_Report_${Date.now()}.csv`;
    a.click();
  };

  const chartData = modelMetrics.map(m => ({
    name: m.name.split(' ')[0],
    Precision: Number((m.precision * 100).toFixed(1)),
    Recall: Number((m.recall * 100).toFixed(1)),
    F1: Number((m.f1Score * 100).toFixed(1))
  }));

  return (
    <div id="reports-view" className="space-y-6 pb-12 font-sans">
      {/* Header */}
      <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 text-[10px] font-mono uppercase tracking-widest mb-1">
            <BarChart3 className="w-3.5 h-3.5" /> MODEL EVALUATION METRICS & DATASET BENCHMARKS
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Precision, Recall, F1, ROC-AUC & mAP Performance</h2>
          <p className="text-xs text-slate-400 mt-1">
            Benchmarked against IEEE-CIS Fraud Detection, INNV Luxury Fashion & Amazon Fake Reviews datasets.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded shadow-sm flex items-center gap-2 transition font-mono"
        >
          <Download className="w-4 h-4" /> Export CSV Report
        </button>
      </div>

      {/* Evaluation Chart */}
      <div className="bg-[#141418] p-5 rounded-lg border border-white/10 space-y-3">
        <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">Algorithm Accuracy Benchmark Comparison</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#26262e" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
              <YAxis domain={[80, 100]} stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#141418', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace' }} />
              <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
              <Bar dataKey="Precision" fill="#6366f1" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Recall" fill="#06b6d4" radius={[2, 2, 0, 0]} />
              <Bar dataKey="F1" fill="#10b981" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Performance Table */}
      <div className="bg-[#141418] rounded-lg border border-white/10 overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-black/40 text-slate-400 font-mono border-b border-white/10 text-[10px] uppercase">
            <tr>
              <th className="p-4">Model Architecture</th>
              <th className="p-4">Agent Domain</th>
              <th className="p-4">Precision</th>
              <th className="p-4">Recall</th>
              <th className="p-4">F1-Score</th>
              <th className="p-4">ROC-AUC / mAP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-slate-300 font-mono">
            {modelMetrics.map((m, idx) => (
              <tr key={idx} className="hover:bg-white/5 transition">
                <td className="p-4 font-bold text-white font-sans">{m.name}</td>
                <td className="p-4 text-indigo-400">{m.category}</td>
                <td className="p-4 text-emerald-400 font-bold">{(m.precision * 100).toFixed(1)}%</td>
                <td className="p-4 text-cyan-400 font-bold">{(m.recall * 100).toFixed(1)}%</td>
                <td className="p-4 text-amber-400 font-bold">{(m.f1Score * 100).toFixed(1)}%</td>
                <td className="p-4 text-slate-200">
                  {m.rocAuc ? `ROC-AUC: ${m.rocAuc}` : m.mAP ? `mAP: ${m.mAP}` : `Acc: ${m.accuracy}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Dataset Benchmark Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#141418] p-4 rounded-lg border border-white/10">
          <div className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">IEEE-CIS Fraud Dataset</div>
          <div className="text-xl font-bold text-white mt-1 font-mono">590,540</div>
          <p className="text-[11px] text-slate-400 mt-1">Transaction benchmarking records for Risk Scoring Agent</p>
        </div>
        <div className="bg-[#141418] p-4 rounded-lg border border-white/10">
          <div className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">INNV Luxury Fashion Dataset</div>
          <div className="text-xl font-bold text-white mt-1 font-mono">125,400</div>
          <p className="text-[11px] text-slate-400 mt-1">Authentic vs counterfeit visual pairs & logo annotations</p>
        </div>
        <div className="bg-[#141418] p-4 rounded-lg border border-white/10">
          <div className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Amazon Fake Reviews Dataset</div>
          <div className="text-xl font-bold text-white mt-1 font-mono">21,000</div>
          <p className="text-[11px] text-slate-400 mt-1">Computer-generated vs organic review text corpora</p>
        </div>
      </div>
    </div>
  );
};
