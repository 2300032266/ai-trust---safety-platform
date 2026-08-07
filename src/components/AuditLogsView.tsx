import React, { useState } from 'react';
import { AuditLog } from '../types';
import { FileText, Search, ShieldAlert, CheckCircle2, AlertTriangle, Cpu } from 'lucide-react';

interface AuditLogsViewProps {
  auditLogs: AuditLog[];
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ auditLogs }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [agentFilter, setAgentFilter] = useState('ALL');

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = log.details.toLowerCase().includes(searchTerm.toLowerCase()) || log.targetId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAgent = agentFilter === 'ALL' || log.agentName === agentFilter;
    return matchesSearch && matchesAgent;
  });

  return (
    <div id="audit-logs-view" className="space-y-6 pb-12 font-sans">
      {/* Header */}
      <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-[10px] font-mono uppercase tracking-widest mb-1">
            <FileText className="w-3.5 h-3.5" /> IMMUTABLE SYSTEM AUDIT LEDGER
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Autonomous Agent Decision & Enforcement History</h2>
          <p className="text-xs text-slate-400 mt-1">
            Complete traceability of all predictions, rule triggers, manual overrides & administrative actions.
          </p>
        </div>

        {/* Search & Agent Filter */}
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search audit logs..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 bg-black/50 border border-white/10 rounded text-xs text-slate-200 outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          <select
            value={agentFilter}
            onChange={e => setAgentFilter(e.target.value)}
            className="bg-black/50 border border-white/10 text-slate-200 text-xs rounded p-2 outline-none focus:border-indigo-500 font-mono"
          >
            <option value="ALL">ALL AGENTS</option>
            <option value="Risk Scoring Agent">RISK SCORING AGENT</option>
            <option value="Authenticity Agent">AUTHENTICITY AGENT</option>
            <option value="Review Moderation Agent">REVIEW MODERATION AGENT</option>
            <option value="Rules Engine">RULES ENGINE</option>
            <option value="System Admin">SYSTEM ADMIN</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-[#141418] rounded-lg border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/40 text-slate-400 font-mono border-b border-white/10 text-[10px] uppercase">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Agent Name</th>
                <th className="p-4">Action & Target</th>
                <th className="p-4">Decision Details</th>
                <th className="p-4">Performer</th>
                <th className="p-4">Confidence</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300 font-sans">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-white/5 transition">
                  <td className="p-4 font-mono text-[11px] text-slate-400">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>

                  <td className="p-4 font-bold text-slate-200">
                    {log.agentName}
                  </td>

                  <td className="p-4">
                    <div className="font-mono font-bold text-indigo-400">{log.action}</div>
                    <div className="text-[10px] text-slate-400 font-mono">Target: {log.targetId}</div>
                  </td>

                  <td className="p-4 text-slate-300 max-w-xs truncate">
                    {log.details}
                  </td>

                  <td className="p-4 text-slate-400 font-mono text-[11px]">
                    {log.performer}
                  </td>

                  <td className="p-4 font-mono font-bold text-cyan-400">
                    {log.confidenceScore ? `${log.confidenceScore}%` : 'N/A'}
                  </td>

                  <td className="p-4 text-right">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                      log.status === 'ALERT' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' :
                      log.status === 'WARNING' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
