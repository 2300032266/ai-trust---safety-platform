import React, { useState } from 'react';
import { Seller, User } from '../types';
import { Users, ShieldCheck, AlertTriangle, XCircle, CheckCircle2, Search, SlidersHorizontal, ArrowUpRight, Store, PackageCheck, Award, TrendingUp } from 'lucide-react';

interface SellerManagementViewProps {
  sellers: Seller[];
  onVerifySeller: (id: string, status: Seller['verificationStatus']) => void;
  currentUser?: User;
}

export const SellerManagementView: React.FC<SellerManagementViewProps> = ({
  sellers,
  onVerifySeller,
  currentUser
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const isSellerUser = currentUser?.role === 'SELLER';
  const mySellerData = sellers.find(s => s.id === 'SEL_901' || s.name.toLowerCase().includes('apex') || s.email === currentUser?.email) || sellers[0];

  const filteredSellers = sellers.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.brandName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || s.verificationStatus === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div id="seller-management-view" className="space-y-6 pb-12 font-sans">
      {/* Seller Role Customized Welcome Portal */}
      {isSellerUser && mySellerData && (
        <div className="bg-gradient-to-r from-amber-950/40 via-[#181820] to-[#141418] p-6 rounded-xl border border-amber-500/30 space-y-4 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-amber-500/20 rounded-lg border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                    AUTHENTIC MERCHANT SELLER PORTAL
                  </span>
                  <span className="text-xs text-emerald-400 font-mono flex items-center gap-1 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> VERIFIED STORE
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white mt-1">{mySellerData.name} ({mySellerData.brandName})</h2>
                <p className="text-xs text-slate-400 font-mono">Store ID: {mySellerData.id} • Managed by {currentUser?.name}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="bg-black/40 p-3 rounded-lg border border-white/5 text-right font-mono">
                <div className="text-[10px] text-slate-400 uppercase">Seller Trust Rating</div>
                <div className="text-xl font-bold text-emerald-400">{mySellerData.trustScore}/100</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
            <div className="bg-black/30 p-3 rounded border border-white/5 space-y-1">
              <div className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                <PackageCheck className="w-3.5 h-3.5 text-indigo-400" /> Active Store Listings
              </div>
              <div className="text-lg font-bold text-white">{mySellerData.totalListings} Products</div>
            </div>

            <div className="bg-black/30 p-3 rounded border border-white/5 space-y-1">
              <div className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Counterfeit Holds
              </div>
              <div className="text-lg font-bold text-amber-400">{mySellerData.heldListings} Items Screened</div>
            </div>

            <div className="bg-black/30 p-3 rounded border border-white/5 space-y-1">
              <div className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Total Fulfilled Orders
              </div>
              <div className="text-lg font-bold text-slate-100">{mySellerData.totalOrders.toLocaleString()}</div>
            </div>

            <div className="bg-black/30 p-3 rounded border border-white/5 space-y-1">
              <div className="text-slate-400 text-[10px] uppercase flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-cyan-400" /> Dispute Return Rate
              </div>
              <div className="text-lg font-bold text-emerald-400">{mySellerData.returnRate}% (Low)</div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-[10px] font-mono uppercase tracking-widest mb-1">
            <Users className="w-3.5 h-3.5" /> MARKETPLACE SELLER DIRECTORY
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Seller Trust Ratings & Risk Compliance Profiles</h2>
          <p className="text-xs text-slate-400 mt-1">
            Monitor return rates, chargeback rates, held listings & update seller verification status.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search sellers or brands..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 bg-black/50 border border-white/10 rounded text-xs text-slate-200 outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-black/50 border border-white/10 text-slate-200 text-xs rounded p-2 outline-none focus:border-indigo-500 font-mono"
          >
            <option value="ALL">ALL STATUSES</option>
            <option value="VERIFIED">VERIFIED ONLY</option>
            <option value="SUSPECTED">SUSPECTED ONLY</option>
            <option value="SUSPENDED">SUSPENDED ONLY</option>
          </select>
        </div>
      </div>

      {/* Seller Table */}
      <div className="bg-[#141418] rounded-lg border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/40 text-slate-400 font-mono border-b border-white/10 text-[10px] uppercase">
              <tr>
                <th className="p-4">Seller & Brand</th>
                <th className="p-4">Trust Score</th>
                <th className="p-4">Listings / Held</th>
                <th className="p-4">Total Orders</th>
                <th className="p-4">Return / Chargeback</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {filteredSellers.map(seller => (
                <tr key={seller.id} className="hover:bg-white/5 transition">
                  <td className="p-4">
                    <div className="font-bold text-white text-sm">{seller.name}</div>
                    <div className="text-[11px] text-indigo-400 font-mono">{seller.brandName} ({seller.email})</div>
                  </td>

                  <td className="p-4 font-mono font-bold">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${
                      seller.trustScore >= 80 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      seller.trustScore >= 50 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}>
                      {seller.trustScore}/100
                    </span>
                  </td>

                  <td className="p-4 font-mono">
                    <span className="text-slate-200">{seller.totalListings}</span>
                    {seller.heldListings > 0 && (
                      <span className="ml-2 text-rose-400 font-bold">({seller.heldListings} Held)</span>
                    )}
                  </td>

                  <td className="p-4 font-mono text-slate-200">
                    {seller.totalOrders.toLocaleString()}
                  </td>

                  <td className="p-4 font-mono">
                    <span className={seller.returnRatePercent > 10 ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                      {seller.returnRatePercent}% Ret
                    </span>
                    {' / '}
                    <span className={seller.chargebackRatePercent > 2 ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                      {seller.chargebackRatePercent}% CB
                    </span>
                  </td>

                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                      seller.verificationStatus === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                      seller.verificationStatus === 'SUSPECTED' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                      'bg-rose-500/20 text-rose-400 border-rose-500/30'
                    }`}>
                      {seller.verificationStatus}
                    </span>
                  </td>

                  <td className="p-4 text-right space-x-2 font-mono">
                    {seller.verificationStatus !== 'VERIFIED' && (
                      <button
                        onClick={() => onVerifySeller(seller.id, 'VERIFIED')}
                        className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-[10px] transition"
                      >
                        Verify
                      </button>
                    )}
                    {seller.verificationStatus !== 'SUSPENDED' && (
                      <button
                        onClick={() => onVerifySeller(seller.id, 'SUSPENDED')}
                        className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-medium text-[10px] transition"
                      >
                        Suspend
                      </button>
                    )}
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
