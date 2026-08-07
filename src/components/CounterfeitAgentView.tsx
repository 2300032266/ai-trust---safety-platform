import React, { useState } from 'react';
import { CounterfeitCase } from '../types';
import { Search, Sparkles, AlertTriangle, CheckCircle2, XCircle, Tag, Eye, RefreshCw, Upload, Image as ImageIcon, Plus, Building2, X } from 'lucide-react';

interface CounterfeitAgentViewProps {
  counterfeitCases: CounterfeitCase[];
  selectedCase?: CounterfeitCase;
  onInspect: (productData: any) => Promise<CounterfeitCase>;
  onAddCounterfeit?: (newCase: CounterfeitCase) => void;
}

export const CounterfeitAgentView: React.FC<CounterfeitAgentViewProps> = ({
  counterfeitCases,
  selectedCase,
  onInspect,
  onAddCounterfeit
}) => {
  const defaultCase = selectedCase || counterfeitCases[0];

  const [formData, setFormData] = useState({
    productId: defaultCase?.productId || 'PRD-NEW-99',
    productName: defaultCase?.productName || 'Louis Vuitton Neverfull MM Handbag',
    brand: defaultCase?.brand || 'Louis Vuitton',
    claimedBrand: defaultCase?.claimedBrand || 'Louis Vuitton',
    sellerId: defaultCase?.sellerId || 'SEL_903',
    sellerName: defaultCase?.sellerName || 'Velocity Bargains Inc',
    price: defaultCase?.price || 349.00,
    msrp: defaultCase?.msrp || 2030.00,
    images: defaultCase?.images || ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600']
  });

  const [resultCase, setResultCase] = useState<CounterfeitCase | null>(defaultCase || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // Modal State for New Company Product Listing
  const [newCompanyName, setNewCompanyName] = useState('Apex Luxury Global');
  const [newProductName, setNewProductName] = useState('Gucci GG Marmont Leather Bag');
  const [newBrand, setNewBrand] = useState('Gucci');
  const [newPrice, setNewPrice] = useState(299.00);
  const [newMsrp, setNewMsrp] = useState(2100.00);
  const [newImageUrl, setNewImageUrl] = useState('https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600');

  const handleSelectCase = (c: CounterfeitCase) => {
    setFormData({
      productId: c.productId,
      productName: c.productName,
      brand: c.brand,
      claimedBrand: c.claimedBrand,
      sellerId: c.sellerId,
      sellerName: c.sellerName,
      price: c.price,
      msrp: c.msrp,
      images: c.images
    });
    setResultCase(c);
  };

  const handleRunInspection = async () => {
    setLoading(true);
    try {
      const res = await onInspect(formData);
      setResultCase(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCompanyListing = () => {
    const discount = Math.round(((newMsrp - newPrice) / newMsrp) * 100);
    const newCase: CounterfeitCase = {
      id: `CFT-${Math.floor(500 + Math.random() * 500)}`,
      productId: `PRD-${Math.floor(100 + Math.random() * 900)}`,
      productName: newProductName,
      brand: newBrand,
      claimedBrand: newBrand,
      sellerId: `SEL_${Math.floor(900 + Math.random() * 99)}`,
      sellerName: newCompanyName,
      price: Number(newPrice),
      msrp: Number(newMsrp),
      priceDiscountPercent: discount,
      images: [newImageUrl],
      logoDetection: {
        detected: true,
        brandDetected: newBrand,
        confidence: 88,
        bbox: [120, 80, 240, 180],
        isAuthenticLogo: false
      },
      packagingComparison: {
        authenticPackagingScore: 42,
        defectNotes: ['Stitching density mismatch along seam', 'Serial code font typography inconsistency']
      },
      reverseImageSearch: {
        matchFound: true,
        matchedSource: 'Alibaba Bulk Replica Wholesale DB',
        similarityScore: 91
      },
      duplicateListingScore: 78,
      counterfeitScore: 84,
      recommendation: 'HOLD_LISTING',
      confidence: 92,
      reasons: [`Price discount of ${discount}% vs MSRP is suspicious for luxury brand ${newBrand}. Logo analysis shows minor typography deviation.`],
      processedAt: new Date().toISOString(),
      status: 'UNDER_REVIEW'
    };

    if (onAddCounterfeit) onAddCounterfeit(newCase);
    setFormData({
      productId: newCase.productId,
      productName: newCase.productName,
      brand: newCase.brand,
      claimedBrand: newCase.claimedBrand,
      sellerId: newCase.sellerId,
      sellerName: newCase.sellerName,
      price: newCase.price,
      msrp: newCase.msrp,
      images: newCase.images
    });
    setResultCase(newCase);
    setShowAddModal(false);
  };

  return (
    <div id="counterfeit-agent-view" className="space-y-6 pb-12 font-sans">
      {/* Header Banner */}
      <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 text-[10px] font-mono uppercase tracking-widest mb-1">
            <Search className="w-3.5 h-3.5" /> AGENT 2: AUTHENTICITY & INTEGRITY ENGINE
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Multimodal Counterfeit Product & Logo Detection</h2>
          <p className="text-xs text-slate-400 mt-1">
            YOLOv11 logo bounding boxes, BLIP packaging feature comparison, MSRP price anomaly checks & CLIP reverse image search.
          </p>
        </div>

        <button
          onClick={handleRunInspection}
          disabled={loading}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs rounded shadow-sm flex items-center gap-2 transition"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
          Run Vision Inspection
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Listing Sandbox Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Case Selection */}
          <div className="bg-[#141418] p-4 rounded-lg border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Select Product Listing</h3>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-2.5 py-1 bg-amber-600/30 hover:bg-amber-600/50 border border-amber-500/40 text-amber-300 font-mono text-[11px] font-semibold rounded flex items-center gap-1 transition"
              >
                <Plus className="w-3 h-3" />
                <span>Add Company Listing</span>
              </button>
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {counterfeitCases.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleSelectCase(c)}
                  className={`w-full text-left p-2.5 rounded border text-xs transition flex items-center justify-between ${
                    formData.productId === c.productId
                      ? 'bg-white/10 border-amber-500 text-white font-semibold'
                      : 'bg-black/40 border-white/5 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  <div className="truncate max-w-[220px]">
                    <div className="font-semibold text-slate-200 truncate">{c.productName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{c.brand} | ${c.price} (MSRP ${c.msrp})</div>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/40 text-amber-400 font-mono font-bold border border-white/5">
                    SCORE {c.counterfeitScore}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Form Controls */}
          <div className="bg-[#141418] p-5 rounded-lg border border-white/10 space-y-4">
            <h3 className="text-xs font-mono font-semibold text-white uppercase tracking-wider border-b border-white/5 pb-2">Listing Inspection Inputs</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-mono text-[11px]">Product Title</label>
                <input
                  type="text"
                  value={formData.productName}
                  onChange={e => setFormData({ ...formData, productName: e.target.value })}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-amber-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">Brand Name</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={e => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">Claimed Brand</label>
                  <input
                    type="text"
                    value={formData.claimedBrand}
                    onChange={e => setFormData({ ...formData, claimedBrand: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">Listing Price ($)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono focus:border-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">Official MSRP ($)</label>
                  <input
                    type="number"
                    value={formData.msrp}
                    onChange={e => setFormData({ ...formData, msrp: Number(e.target.value) })}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono text-[11px]">Product Image URL</label>
                <input
                  type="text"
                  value={formData.images[0] || ''}
                  onChange={e => setFormData({ ...formData, images: [e.target.value] })}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white text-xs focus:border-amber-500 outline-none font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Inspection Output with YOLO Box & Defect Checklist (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {resultCase ? (
            <div className="space-y-6">
              {/* Product Visual & YOLO Bounding Box Overlay */}
              <div className="bg-[#141418] p-5 rounded-lg border border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="relative rounded overflow-hidden bg-black aspect-square border border-white/10 flex items-center justify-center">
                  <img
                    src={resultCase.images[0]}
                    alt={resultCase.productName}
                    className="w-full h-full object-cover"
                  />
                  {/* Simulated YOLOv11 Logo Bounding Box */}
                  <div
                    className={`absolute border-2 ${
                      resultCase.logoDetection.isAuthenticLogo ? 'border-emerald-400 bg-emerald-500/10' : 'border-rose-500 bg-rose-500/20'
                    } rounded flex items-start p-1 text-[9px] font-mono font-bold text-white shadow-lg`}
                    style={{
                      left: '30%',
                      top: '25%',
                      width: '35%',
                      height: '28%'
                    }}
                  >
                    <span className="bg-[#0A0A0C] px-1 py-0.5 rounded text-[8px] text-amber-300 font-mono border border-white/10">
                      YOLOv11: {resultCase.logoDetection.brandDetected} ({resultCase.logoDetection.confidence}%)
                    </span>
                  </div>
                </div>

                <div className="space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] text-slate-500 font-mono">CASE_ID: {resultCase.id}</div>
                    <h3 className="text-base font-bold text-white mt-1">{resultCase.productName}</h3>
                    <div className="text-xs text-amber-400 font-semibold font-mono mt-1">BRAND: {resultCase.brand}</div>

                    <div className="mt-4 p-3 bg-black/40 rounded border border-white/5 space-y-1.5 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Listing Price:</span>
                        <span className="text-slate-200 font-bold">${resultCase.price}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Official MSRP:</span>
                        <span className="text-slate-200">${resultCase.msrp}</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-white/5">
                        <span className="text-slate-400">MSRP Discount Anomaly:</span>
                        <span className={`font-bold ${resultCase.priceDiscountPercent > 50 ? 'text-rose-400' : 'text-emerald-400'}`}>
                          -{resultCase.priceDiscountPercent}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-black/40 rounded border border-white/5 flex items-center justify-between font-mono">
                    <span className="text-xs text-slate-400">COUNTERFEIT SCORE</span>
                    <span className={`text-xl font-bold ${
                      resultCase.counterfeitScore >= 70 ? 'text-rose-400' : 'text-emerald-400'
                    }`}>
                      {resultCase.counterfeitScore}/100
                    </span>
                  </div>
                </div>
              </div>

              {/* Gemini AI Multimodal Appraisal */}
              <div className="bg-[#141418] p-4 rounded-lg border border-white/10 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-amber-400 font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> AI AUTHENTICITY APPRAISAL (GEMINI VISION)
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-sans">
                  {resultCase.reasons[0]}
                </p>
              </div>

              {/* Defect Notes & Reverse Image Search */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Packaging Defect Checklist */}
                <div className="bg-[#141418] p-4 rounded-lg border border-white/10 space-y-2">
                  <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Packaging Analysis (BLIP)</h4>
                  <div className="text-xs font-mono text-indigo-400">
                    Confidence: {resultCase.packagingComparison.authenticPackagingScore}/100
                  </div>
                  <div className="space-y-1.5 text-xs font-sans">
                    {resultCase.packagingComparison.defectNotes.length > 0 ? (
                      resultCase.packagingComparison.defectNotes.map((note, i) => (
                        <div key={i} className="text-rose-300 text-[11px] bg-rose-500/10 p-2 rounded border border-rose-500/20">
                          • {note}
                        </div>
                      ))
                    ) : (
                      <div className="text-emerald-400 text-xs">No visual packaging defects detected.</div>
                    )}
                  </div>
                </div>

                {/* Reverse Image Vector Search */}
                <div className="bg-[#141418] p-4 rounded-lg border border-white/10 space-y-2">
                  <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Reverse Vector Search (CLIP)</h4>
                  <div className="text-xs font-mono text-cyan-400">
                    Similarity Score: {resultCase.reverseImageSearch.similarityScore}%
                  </div>
                  <p className="text-xs text-slate-400 font-sans">
                    {resultCase.reverseImageSearch.matchFound
                      ? `Matched in catalog index: ${resultCase.reverseImageSearch.matchedSource}`
                      : 'No duplicate counterfeit catalog image matches found.'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#141418] border border-dashed border-white/10 rounded-lg p-12 text-center text-slate-400">
              Select a listing to inspect counterfeit probability.
            </div>
          )}
        </div>
      </div>

      {/* Add New Company Product Listing Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in duration-200">
          <div className="bg-[#141418] border border-white/10 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl space-y-4">
            <div className="p-4 bg-[#18181f] border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
                <Building2 className="w-4 h-4" /> ADD NEW COMPANY / PRODUCT LISTING TO INSPECT
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-mono">Company / Seller Name</label>
                <input
                  type="text"
                  value={newCompanyName}
                  onChange={e => setNewCompanyName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono">Product Title</label>
                <input
                  type="text"
                  value={newProductName}
                  onChange={e => setNewProductName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono">Claimed Brand / Trademark</label>
                <input
                  type="text"
                  value={newBrand}
                  onChange={e => setNewBrand(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">Listed Price ($)</label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={e => setNewPrice(Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">Official Retail MSRP ($)</label>
                  <input
                    type="number"
                    value={newMsrp}
                    onChange={e => setNewMsrp(Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono">Product Photo Image URL</label>
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={e => setNewImageUrl(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-slate-300 font-mono text-[11px] outline-none focus:border-amber-500"
                />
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
                onClick={handleCreateCompanyListing}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded font-mono"
              >
                Add Listing & Inspect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
