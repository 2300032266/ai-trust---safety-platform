import React, { useState, useEffect } from 'react';
import { Network, X, ShieldAlert, Cpu, Users, Eye, Search, Layers } from 'lucide-react';

interface GraphNetworkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GraphNetworkModal: React.FC<GraphNetworkModalProps> = ({ isOpen, onClose }) => {
  const [graphData, setGraphData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedNode, setSelectedNode] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      fetch('/api/graph/review-rings')
        .then(res => res.json())
        .then(data => setGraphData(data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in duration-200">
      <div className="bg-[#141418] border border-white/10 rounded-xl w-full max-w-4xl overflow-hidden shadow-2xl space-y-0">
        {/* Header */}
        <div className="p-4 bg-[#18181f] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Network className="w-5 h-5 text-cyan-400 animate-pulse" />
            <div>
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                GRAPH NEURAL NETWORK REVIEW RING INVESTIGATOR (GRAPH SAGE)
              </h3>
              <p className="text-[10px] text-slate-400">Node Connections: Users ➔ Sellers ➔ Products ➔ Reviews ➔ IP Subnets & Devices</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[540px] overflow-y-auto">
          {/* Network Metrics Stats Row */}
          {graphData && (
            <div className="grid grid-cols-4 gap-3 text-xs font-mono">
              <div className="bg-black/40 p-3 rounded-lg border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase">TOTAL GRAPH NODES</div>
                <div className="text-lg font-bold text-white mt-1">{graphData.networkStats.totalNodes} Nodes</div>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase">TOTAL GRAPH EDGES</div>
                <div className="text-lg font-bold text-indigo-400 mt-1">{graphData.networkStats.totalEdges} Edges</div>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase">REVIEW RINGS DETECTED</div>
                <div className="text-lg font-bold text-rose-400 mt-1">{graphData.networkStats.detectedRingsCount} Rings</div>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase">BOT DENSITY INDEX</div>
                <div className="text-lg font-bold text-amber-400 mt-1">{graphData.networkStats.botDensityIndex * 100}%</div>
              </div>
            </div>
          )}

          {/* Graph Visual Board */}
          <div className="grid grid-cols-3 gap-4">
            {/* Visual Node Cluster Canvas Simulation */}
            <div className="col-span-2 bg-black/60 p-4 rounded-lg border border-white/10 min-h-[300px] flex flex-col justify-between relative overflow-hidden">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center justify-between z-10">
                <span>INTERACTIVE GRAPH NETWORK CANVAS</span>
                <span className="text-rose-400 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
                  RING ALPHA-5 ACTIVE
                </span>
              </div>

              {/* Node Layout Simulation */}
              <div className="my-6 grid grid-cols-3 gap-3 relative z-10">
                {graphData?.nodes?.map((node: any) => (
                  <button
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className={`p-2.5 rounded text-left transition border ${
                      selectedNode?.id === node.id
                        ? 'bg-indigo-600/40 border-indigo-400 text-white ring-2 ring-indigo-500'
                        : node.riskScore > 75
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <div className="text-[9px] font-mono text-slate-400 uppercase flex items-center justify-between">
                      <span>{node.type}</span>
                      <span className={node.riskScore > 75 ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                        {node.riskScore}% RISK
                      </span>
                    </div>
                    <div className="text-xs font-semibold truncate mt-1">{node.label}</div>
                  </button>
                ))}
              </div>

              <div className="text-[10px] text-slate-500 font-mono z-10">
                Click any node to inspect GNN edge relations & centralities.
              </div>
            </div>

            {/* Selected Node / Review Ring Details Panel */}
            <div className="bg-[#18181f] p-4 rounded-lg border border-white/10 space-y-3 font-sans text-xs">
              <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider border-b border-white/10 pb-2">
                NODE INSPECTION & RING DETECTOR
              </div>

              {selectedNode ? (
                <div className="space-y-2">
                  <div className="font-bold text-white text-sm">{selectedNode.label}</div>
                  <div className="text-slate-400 text-xs">ID: {selectedNode.id}</div>
                  <div className="text-slate-400 text-xs">Cluster: {selectedNode.clusterId}</div>
                  <div className="p-2.5 bg-black/40 rounded border border-white/10 font-mono text-slate-300 text-[11px] space-y-1">
                    <div>Type: {selectedNode.type}</div>
                    <div>GNN Suspicion: {selectedNode.riskScore}%</div>
                    <div>Edge Weight: 0.98 (High Correlation)</div>
                  </div>
                </div>
              ) : (
                <div className="p-4 text-center text-slate-500 font-mono text-xs">
                  Select a node from the canvas to inspect Graph Neural Network node properties and subnet links.
                </div>
              )}

              {/* Ring Summary */}
              {graphData?.reviewRings?.[0] && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded text-xs space-y-1 font-mono">
                  <div className="text-rose-300 font-bold text-[11px]">
                    {graphData.reviewRings[0].ringName}
                  </div>
                  <div className="text-slate-300 text-[10px]">
                    • Members: {graphData.reviewRings[0].memberCount} Bot Accounts
                  </div>
                  <div className="text-slate-300 text-[10px]">
                    • IP Subnet: {graphData.reviewRings[0].ipSubnet}
                  </div>
                  <div className="text-slate-300 text-[10px]">
                    • Text Overlap: {graphData.reviewRings[0].avgTextSimilarityPercent}%
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
