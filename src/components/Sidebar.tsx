import React from 'react';
import { UserRole } from '../types';
import {
  LayoutDashboard,
  ShieldAlert,
  Search,
  MessageSquare,
  Users,
  Sliders,
  FileText,
  BarChart3,
  GitFork,
  Lock,
  Store,
  ShieldCheck,
  Shield
} from 'lucide-react';

export type NavTab =
  | 'dashboard'
  | 'risk_agent'
  | 'counterfeit_agent'
  | 'review_agent'
  | 'sellers'
  | 'rules'
  | 'audit'
  | 'reports'
  | 'diagrams'
  | 'security';

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  pendingFlaggedCount: number;
  heldListingsCount: number;
  userRole?: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  pendingFlaggedCount,
  heldListingsCount,
  userRole = 'ADMIN'
}) => {
  // Define allowed tabs per role
  const allowedTabs: Record<UserRole, NavTab[]> = {
    SELLER: ['sellers', 'counterfeit_agent', 'rules', 'reports'],
    SAFETY_ANALYST: ['dashboard', 'risk_agent', 'counterfeit_agent', 'review_agent', 'sellers', 'rules', 'reports', 'diagrams', 'audit'],
    ADMIN: ['dashboard', 'risk_agent', 'counterfeit_agent', 'review_agent', 'sellers', 'rules', 'audit', 'reports', 'diagrams', 'security']
  };

  const currentAllowed = allowedTabs[userRole] || allowedTabs.ADMIN;

  const mainNav = [
    {
      id: 'dashboard' as NavTab,
      label: 'Command Overview',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'risk_agent' as NavTab,
      label: 'Fraud Analysis',
      icon: ShieldAlert,
      badge: pendingFlaggedCount > 0 ? pendingFlaggedCount : null,
      badgeColor: 'bg-rose-500/20 text-rose-400 border-rose-500/30'
    },
    {
      id: 'counterfeit_agent' as NavTab,
      label: 'Authenticity Engine',
      icon: Search,
      badge: heldListingsCount > 0 ? heldListingsCount : null,
      badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
    },
    {
      id: 'review_agent' as NavTab,
      label: 'Review Moderation',
      icon: MessageSquare,
      badge: 'NLP AI',
      badgeColor: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
    },
    {
      id: 'sellers' as NavTab,
      label: 'Seller Risk Hub',
      icon: Users,
      badge: userRole === 'SELLER' ? 'MY STORE' : null,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
    }
  ].filter(item => currentAllowed.includes(item.id));

  const operationsNav = [
    {
      id: 'rules' as NavTab,
      label: 'Rule Engine',
      icon: Sliders,
      badge: 'IF/THEN',
      badgeColor: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
    },
    {
      id: 'audit' as NavTab,
      label: 'Audit Logs',
      icon: FileText,
      badge: null
    },
    {
      id: 'reports' as NavTab,
      label: 'Analytics & Metrics',
      icon: BarChart3,
      badge: 'ROC-AUC',
      badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    },
    {
      id: 'diagrams' as NavTab,
      label: 'System Diagrams',
      icon: GitFork,
      badge: 'ER/Seq',
      badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
    },
    {
      id: 'security' as NavTab,
      label: 'Security & MLOps',
      icon: Lock,
      badge: 'ADMIN',
      badgeColor: 'bg-slate-700 text-slate-300'
    }
  ].filter(item => currentAllowed.includes(item.id));

  const renderNavGroup = (items: typeof mainNav) => (
    <div className="space-y-1">
      {items.map(item => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors ${
              isActive
                ? 'bg-white/5 text-white font-medium border-l-2 border-indigo-500'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <div className="flex items-center space-x-3">
              <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
              <span className="text-xs">{item.label}</span>
            </div>
            {item.badge && (
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono border ${
                  item.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <aside id="app-sidebar" className="w-60 bg-[#0D0D10] border-r border-white/5 flex flex-col pt-6 shrink-0 font-sans">
      <nav className="flex-1 px-3 space-y-6 overflow-y-auto">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-slate-600 mb-3 px-2 font-mono">
            Navigation
          </div>
          {renderNavGroup(mainNav)}
        </div>

        <div>
          <div className="text-[10px] uppercase tracking-widest text-slate-600 mb-3 px-2 font-mono">
            Operations
          </div>
          {renderNavGroup(operationsNav)}
        </div>
      </nav>

      <div className="p-4 mt-auto border-t border-white/5 bg-black/20 text-[10px] font-mono text-slate-500 space-y-1">
        <p>MODEL: GEMINI-3.6-PRO-FLASH</p>
        <p>V-DB: QDRANT 1.2.4 ONLINE</p>
        <p>CLUSTER: US-EAST1-A</p>
      </div>
    </aside>
  );
};
