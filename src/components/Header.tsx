import React from 'react';
import { User, UserRole } from '../types';
import { ShieldCheck, Cpu, AlertTriangle, UserCheck, Bell, Sparkles, GitMerge, Network, Bot, LogOut } from 'lucide-react';

interface HeaderProps {
  currentUser: User;
  onRoleChange: (role: UserRole) => void;
  activeAgentCount: number;
  systemHealth: string;
  onOpenCopilot?: () => void;
  onOpenPipeline?: () => void;
  onOpenGraph?: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onRoleChange,
  activeAgentCount,
  systemHealth,
  onOpenCopilot,
  onOpenPipeline,
  onOpenGraph,
  onLogout
}) => {
  return (
    <header id="app-header" className="h-14 bg-[#0F0F12] border-b border-white/10 px-6 flex items-center justify-between sticky top-0 z-30 font-sans">
      {/* Left branding & live status */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center font-bold text-white text-sm shadow-md shadow-indigo-600/30">
            S
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-white flex items-center gap-2">
              TRUSTGUARD <span className="text-indigo-400 font-normal font-mono text-xs">AI ARCHITECT</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">v2.4 PRO</span>
            </h1>
          </div>
        </div>

        <div className="hidden lg:flex items-center space-x-6 text-xs uppercase tracking-widest font-mono text-slate-500 ml-6 pl-6 border-l border-white/10">
          <div>SYSTEM: <span className={systemHealth === 'OPTIMAL' ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>{systemHealth}</span></div>
          <div>AGENTS: <span className="text-white font-semibold">0{activeAgentCount} ONLINE</span></div>
          <div>LATENCY: <span className="text-white font-semibold">14MS</span></div>
        </div>
      </div>

      {/* Feature Action Buttons & Role Switcher */}
      <div className="flex items-center space-x-3">
        {/* Feature Buttons */}
        <div className="hidden md:flex items-center space-x-2 text-xs font-mono">
          <button
            onClick={onOpenCopilot}
            className="px-2.5 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 font-semibold flex items-center gap-1.5 transition shadow-sm"
            title="Open Gemini Safety Copilot"
          >
            <Bot className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI Copilot</span>
          </button>

          <button
            onClick={onOpenPipeline}
            className="px-2.5 py-1 rounded bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 font-semibold flex items-center gap-1.5 transition shadow-sm"
            title="Run Multi-Agent Pipeline"
          >
            <GitMerge className="w-3.5 h-3.5 text-purple-400" />
            <span>Agent Chain</span>
          </button>

          <button
            onClick={onOpenGraph}
            className="px-2.5 py-1 rounded bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-300 font-semibold flex items-center gap-1.5 transition shadow-sm"
            title="Inspect Review Rings Graph"
          >
            <Network className="w-3.5 h-3.5 text-cyan-400" />
            <span>Graph Ring</span>
          </button>
        </div>

        {/* Role Switcher */}
        <div className="flex items-center space-x-1 bg-white/5 p-1 rounded-md border border-white/10 text-xs font-mono">
          <span className="text-slate-500 px-2 flex items-center gap-1 text-[10px] uppercase tracking-wider">
            <UserCheck className="w-3.5 h-3.5 text-indigo-400" /> ROLE:
          </span>
          <button
            onClick={() => onRoleChange('ADMIN')}
            className={`px-2 py-0.5 rounded text-[11px] transition-all font-medium ${
              currentUser.role === 'ADMIN'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ADMIN
          </button>
          <button
            onClick={() => onRoleChange('SAFETY_ANALYST')}
            className={`px-2 py-0.5 rounded text-[11px] transition-all font-medium ${
              currentUser.role === 'SAFETY_ANALYST'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ANALYST
          </button>
          <button
            onClick={() => onRoleChange('SELLER')}
            className={`px-2 py-0.5 rounded text-[11px] transition-all font-medium ${
              currentUser.role === 'SELLER'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            SELLER
          </button>
        </div>

        <button
          id="btn-notifications"
          className="relative p-2 text-slate-400 hover:text-slate-100 bg-white/5 hover:bg-white/10 rounded-md transition border border-white/10"
          title="Live Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
        </button>

        <div className="flex items-center space-x-3 pl-2 border-l border-white/10">
          <img
            src={currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
            alt={currentUser.name}
            className="w-7 h-7 rounded border border-indigo-500/40 object-cover"
          />
          <div className="hidden sm:block text-left">
            <div className="text-xs font-semibold text-slate-200">{currentUser.name}</div>
            <div className="text-[10px] text-indigo-400 font-mono uppercase">{currentUser.role}</div>
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition border border-transparent hover:border-rose-500/20"
              title="Logout & Switch User"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
