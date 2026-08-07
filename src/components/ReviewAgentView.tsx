import React, { useState } from 'react';
import { ReviewCase } from '../types';
import { MessageSquare, Sparkles, AlertTriangle, CheckCircle2, XCircle, Share2, Users, RefreshCw, Play, Network, Plus, MessageSquarePlus, X } from 'lucide-react';

interface ReviewAgentViewProps {
  reviewCases: ReviewCase[];
  selectedReview?: ReviewCase;
  onModerate: (reviewData: any) => Promise<ReviewCase>;
  onAddReview?: (newReview: ReviewCase) => void;
}

export const ReviewAgentView: React.FC<ReviewAgentViewProps> = ({
  reviewCases,
  selectedReview,
  onModerate,
  onAddReview
}) => {
  const defaultRev = selectedReview || reviewCases[0];

  const [formData, setFormData] = useState({
    reviewId: defaultRev?.reviewId || 'RVW-TEST-01',
    productId: defaultRev?.productId || 'PRD-881',
    productName: defaultRev?.productName || 'iPhone 16 Pro Max 512GB',
    reviewerId: defaultRev?.reviewerId || 'USR_FARMBOT_01',
    reviewerName: defaultRev?.reviewerName || 'JohnD_Reviews99',
    reviewerIp: defaultRev?.reviewerIp || '185.190.140.22',
    reviewerAccountAgeDays: defaultRev?.reviewerAccountAgeDays || 1,
    rating: defaultRev?.rating || 5,
    reviewTitle: defaultRev?.reviewTitle || 'Unbelievable product extraordinary performance top tier quality!',
    reviewText: defaultRev?.reviewText || 'I am extremely satisfied with this exceptional purchase. The device arrived in flawless condition. The build quality exceeds all expectations, and the shipping speed was lighting fast. Highly recommend!'
  });

  const [resultReview, setResultReview] = useState<ReviewCase | null>(defaultRev || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // Modal State for New Product Review
  const [newReviewerName, setNewReviewerName] = useState('TechReviewer_Global');
  const [newProductName, setNewProductName] = useState('Sony WH-1000XM5 Headphones');
  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState('Absolutely outstanding sound quality and noise cancellation!');
  const [newText, setNewText] = useState('I purchased these headphones 3 days ago. The active noise cancellation is remarkable on flights and the battery life lasts well over 30 hours. Build quality is sleek and soft padding is very comfortable.');
  const [newIp, setNewIp] = useState('192.168.1.84');
  const [newAccountAge, setNewAccountAge] = useState(120);

  const handleSelectReview = (rev: ReviewCase) => {
    setFormData({
      reviewId: rev.reviewId,
      productId: rev.productId,
      productName: rev.productName,
      reviewerId: rev.reviewerId,
      reviewerName: rev.reviewerName,
      reviewerIp: rev.reviewerIp,
      reviewerAccountAgeDays: rev.reviewerAccountAgeDays,
      rating: rev.rating,
      reviewTitle: rev.reviewTitle,
      reviewText: rev.reviewText
    });
    setResultReview(rev);
  };

  const handleRunModeration = async () => {
    setLoading(true);
    try {
      const res = await onModerate(formData);
      setResultReview(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewReview = () => {
    const newRev: ReviewCase = {
      id: `REV-${Math.floor(900 + Math.random() * 99)}`,
      reviewId: `RVW-${Math.floor(10000 + Math.random() * 89999)}`,
      productId: `PRD-${Math.floor(800 + Math.random() * 100)}`,
      productName: newProductName,
      reviewerId: `USR_${Date.now().toString().slice(-4)}`,
      reviewerName: newReviewerName,
      reviewerIp: newIp,
      reviewerAccountAgeDays: Number(newAccountAge),
      rating: Number(newRating),
      reviewTitle: newTitle,
      reviewText: newText,
      reviewTimestamp: new Date().toISOString(),
      sentimentScore: 0.88,
      aiGeneratedProbability: 12.5,
      repeatedTextSimilarity: 8.2,
      burstActivityDetected: false,
      ringMemberDetected: false,
      reviewScore: 10,
      classification: 'GENUINE',
      reasons: ['Organic user vocabulary, verified account age, and no burst/ring anomaly patterns.'],
      recommendedAction: 'KEEP',
      confidence: 96,
      processedAt: new Date().toISOString()
    };

    if (onAddReview) onAddReview(newRev);
    setFormData({
      reviewId: newRev.reviewId,
      productId: newRev.productId,
      productName: newRev.productName,
      reviewerId: newRev.reviewerId,
      reviewerName: newRev.reviewerName,
      reviewerIp: newRev.reviewerIp,
      reviewerAccountAgeDays: newRev.reviewerAccountAgeDays,
      rating: newRev.rating,
      reviewTitle: newRev.reviewTitle,
      reviewText: newRev.reviewText
    });
    setResultReview(newRev);
    setShowAddModal(false);
  };

  return (
    <div id="review-agent-view" className="space-y-6 pb-12 font-sans">
      {/* Header Banner */}
      <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-[10px] font-mono uppercase tracking-widest mb-1">
            <MessageSquare className="w-3.5 h-3.5" /> AGENT 3: REVIEW MODERATION & RING ANALYZER
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">AI-Generated Review, Review Farm & Ring Network Detection</h2>
          <p className="text-xs text-slate-400 mt-1">
            RoBERTa NLP text perplexity, Sentence Transformer phrasing similarity, burst velocity & Graph Neural Net node analysis.
          </p>
        </div>

        <button
          onClick={handleRunModeration}
          disabled={loading}
          className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded shadow-sm flex items-center gap-2 transition"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          Run Moderation Agent
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Review List Selection */}
          <div className="bg-[#141418] p-4 rounded-lg border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">Select Product Review</h3>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-2.5 py-1 bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-500/40 text-cyan-300 font-mono text-[11px] font-semibold rounded flex items-center gap-1 transition"
              >
                <Plus className="w-3 h-3" />
                <span>Add Review</span>
              </button>
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {reviewCases.map(r => (
                <button
                  key={r.id}
                  onClick={() => handleSelectReview(r)}
                  className={`w-full text-left p-2.5 rounded border text-xs transition flex items-center justify-between ${
                    formData.reviewId === r.reviewId
                      ? 'bg-white/10 border-cyan-500 text-white font-semibold'
                      : 'bg-black/40 border-white/5 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  <div className="truncate max-w-[200px]">
                    <div className="font-semibold text-slate-200 truncate">"{r.reviewTitle}"</div>
                    <div className="text-[10px] text-slate-400 font-mono">{r.reviewerName} ({r.rating}★)</div>
                  </div>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold border border-white/5 ${
                    r.classification === 'GENUINE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {r.classification}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Form Controls */}
          <div className="bg-[#141418] p-5 rounded-lg border border-white/10 space-y-4">
            <h3 className="text-xs font-mono font-semibold text-white uppercase tracking-wider border-b border-white/5 pb-2">Review Content Sandbox</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-mono text-[11px]">Review Title</label>
                <input
                  type="text"
                  value={formData.reviewTitle}
                  onChange={e => setFormData({ ...formData, reviewTitle: e.target.value })}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-cyan-500 outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono text-[11px]">Review Body Text</label>
                <textarea
                  rows={4}
                  value={formData.reviewText}
                  onChange={e => setFormData({ ...formData, reviewText: e.target.value })}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white text-xs focus:border-cyan-500 outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">Account Age (Days)</label>
                  <input
                    type="number"
                    value={formData.reviewerAccountAgeDays}
                    onChange={e => setFormData({ ...formData, reviewerAccountAgeDays: Number(e.target.value) })}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono focus:border-cyan-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono text-[11px]">Reviewer IP Subnet</label>
                  <input
                    type="text"
                    value={formData.reviewerIp}
                    onChange={e => setFormData({ ...formData, reviewerIp: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono focus:border-cyan-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Output & Network Graph (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {resultReview ? (
            <div className="space-y-6">
              {/* Verdict Header */}
              <div className="bg-[#141418] p-5 rounded-lg border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">CLASSIFICATION VERDICT</div>
                  <div className="flex items-baseline space-x-3 mt-1">
                    <span className={`text-2xl font-bold font-mono ${
                      resultReview.classification === 'GENUINE' ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {resultReview.classification}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Score: {resultReview.reviewScore}/100</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-mono uppercase">RECOMMENDED ACTION</div>
                  <div className="text-sm font-bold text-white mt-1 font-mono uppercase">{resultReview.recommendedAction}</div>
                </div>
              </div>

              {/* Gemini AI Review Explanation */}
              <div className="bg-[#141418] p-4 rounded-lg border border-white/10 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-cyan-400 font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> AI MODERATION REASONING (GEMINI NLP)
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-sans">
                  {resultReview.reasons[0]}
                </p>
              </div>

              {/* Interactive Network Graph Visualizer */}
              <div className="bg-[#141418] p-5 rounded-lg border border-white/10 space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="text-xs font-mono font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <Network className="w-4 h-4 text-cyan-400" /> Reviewer Network Graph (GNN Cluster)
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {resultReview.ringMemberDetected ? `Ring Node: ${resultReview.ringId}` : 'Isolated Node'}
                  </span>
                </div>

                {/* SVG Graph Visualization */}
                <div className="bg-black/50 rounded p-4 h-48 relative border border-white/10 flex items-center justify-center overflow-hidden">
                  <svg className="w-full h-full">
                    {/* Ring Nodes & Connections */}
                    <line x1="20%" y1="50%" x2="50%" y2="50%" stroke={resultReview.ringMemberDetected ? '#f43f5e' : '#334155'} strokeWidth="2" strokeDasharray="4" />
                    <line x1="50%" y1="50%" x2="80%" y2="30%" stroke={resultReview.ringMemberDetected ? '#f43f5e' : '#334155'} strokeWidth="2" />
                    <line x1="50%" y1="50%" x2="80%" y2="70%" stroke={resultReview.ringMemberDetected ? '#f43f5e' : '#334155'} strokeWidth="2" />

                    {/* Nodes */}
                    <g transform="translate(60, 96)">
                      <circle r="18" fill="#141418" stroke="#06b6d4" strokeWidth="2" />
                      <text x="0" y="4" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold">IP Subnet</text>
                    </g>
                    <g transform="translate(180, 96)">
                      <circle r="22" fill={resultReview.ringMemberDetected ? '#f43f5e' : '#10b981'} stroke="#fff" strokeWidth="2" />
                      <text x="0" y="4" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold">Reviewer</text>
                    </g>
                    <g transform="translate(300, 58)">
                      <circle r="16" fill="#141418" stroke="#6366f1" strokeWidth="2" />
                      <text x="0" y="4" textAnchor="middle" fill="#fff" fontSize="8">Product 1</text>
                    </g>
                    <g transform="translate(300, 134)">
                      <circle r="16" fill="#141418" stroke="#6366f1" strokeWidth="2" />
                      <text x="0" y="4" textAnchor="middle" fill="#fff" fontSize="8">Product 2</text>
                    </g>
                  </svg>
                  <div className="absolute bottom-2 right-2 text-[10px] text-slate-400 bg-black/80 px-2 py-1 rounded border border-white/10 font-mono">
                    {resultReview.ringMemberDetected ? '⚠️ Coordinated Ring Cluster' : '✅ Organic Node Graph'}
                  </div>
                </div>
              </div>

              {/* NLP Metrics Gauges */}
              <div className="grid grid-cols-2 gap-4 font-mono">
                <div className="bg-[#141418] p-4 rounded-lg border border-white/10 text-center">
                  <div className="text-[10px] text-slate-400 uppercase">AI Text Gen Probability</div>
                  <div className={`text-2xl font-bold mt-1 ${
                    resultReview.aiGeneratedProbability > 70 ? 'text-rose-400' : 'text-emerald-400'
                  }`}>
                    {resultReview.aiGeneratedProbability}%
                  </div>
                </div>
                <div className="bg-[#141418] p-4 rounded-lg border border-white/10 text-center">
                  <div className="text-[10px] text-slate-400 uppercase">Repeated Phrasing Overlap</div>
                  <div className={`text-2xl font-bold mt-1 ${
                    resultReview.repeatedTextSimilarity > 60 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {resultReview.repeatedTextSimilarity}%
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#141418] border border-dashed border-white/10 rounded-lg p-12 text-center text-slate-400">
              Select a review to analyze NLP features and reviewer network graph.
            </div>
          )}
        </div>
      </div>

      {/* Add New Product Review Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in duration-200">
          <div className="bg-[#141418] border border-white/10 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl space-y-4">
            <div className="p-4 bg-[#18181f] border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider">
                <MessageSquarePlus className="w-4 h-4" /> ADD NEW PRODUCT REVIEW TO CHECK
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">Reviewer Name</label>
                  <input
                    type="text"
                    value={newReviewerName}
                    onChange={e => setNewReviewerName(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">Product Name</label>
                  <input
                    type="text"
                    value={newProductName}
                    onChange={e => setNewProductName(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">Rating (1-5★)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={newRating}
                    onChange={e => setNewRating(Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">Reviewer IP</label>
                  <input
                    type="text"
                    value={newIp}
                    onChange={e => setNewIp(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-mono">Account Age (Days)</label>
                  <input
                    type="number"
                    value={newAccountAge}
                    onChange={e => setNewAccountAge(Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono">Review Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono">Review Body Text</label>
                <textarea
                  rows={3}
                  value={newText}
                  onChange={e => setNewText(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono outline-none focus:border-cyan-500"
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
                onClick={handleCreateNewReview}
                className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded font-mono"
              >
                Add Review & Moderate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
