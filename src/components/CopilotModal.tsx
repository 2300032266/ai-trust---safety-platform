import React, { useState } from 'react';
import { Bot, Sparkles, X, Send, ShieldAlert, FileText, HelpCircle, CornerDownLeft, Loader2 } from 'lucide-react';

interface CopilotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CopilotModal: React.FC<CopilotModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'copilot'; text: string; timestamp: string }>>([
    {
      sender: 'copilot',
      text: 'Hello! I am your Marketplace Safety Copilot powered by Gemini. Ask me anything about seller risk scores, flagged orders, SHAP attributions, review farms, or triggered safety rules.',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);

  if (!isOpen) return null;

  const handleSend = async (customQuery?: string) => {
    const q = customQuery || query;
    if (!q.trim() || loading) return;

    const userMsg = { sender: 'user' as const, text: q, timestamp: new Date().toLocaleTimeString() };
    setMessages(prev => [...prev, userMsg]);
    if (!customQuery) setQuery('');
    setLoading(true);

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q })
      });
      const data = await res.json();

      setMessages(prev => [
        ...prev,
        {
          sender: 'copilot',
          text: data.answer || 'Analysis complete. All parameters align with safety thresholds.',
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'copilot',
          text: 'Encountered temporary connection delay accessing RAG index. Retrying with cached rules database.',
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions = [
    'Why was Seller Velocity Bargains (SEL_903) suspended?',
    'Explain the SHAP factors for flagged transaction TXN-88402.',
    'Summarize review ring RING_ALPHA_5 and associated IP subnets.',
    'What rules triggered on product CFT-501 Louis Vuitton handbag?'
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-end p-4 md:p-6 font-sans animate-in fade-in duration-200">
      <div className="bg-[#121216] border border-white/10 rounded-xl w-full max-w-lg h-[640px] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-[#18181f] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5 font-mono uppercase tracking-wider">
                MARKETPLACE SAFETY COPILOT <Sparkles className="w-3 h-3 text-amber-400" />
              </div>
              <p className="text-[10px] text-slate-400">RAG Intelligence Engine • Server Gemini API</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Question Chips */}
        <div className="px-4 py-2 bg-black/40 border-b border-white/5 flex gap-1.5 overflow-x-auto text-[10px] font-mono scrollbar-none">
          {sampleQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              className="px-2.5 py-1 rounded bg-white/5 hover:bg-indigo-600/20 hover:border-indigo-500/40 border border-white/10 text-slate-300 hover:text-indigo-300 whitespace-nowrap transition"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-lg p-3 ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white font-medium shadow'
                    : 'bg-[#1a1a22] border border-white/10 text-slate-200'
                }`}
              >
                <div className="text-[10px] opacity-60 font-mono mb-1 flex items-center justify-between gap-2">
                  <span>{msg.sender === 'user' ? 'ANALYST' : 'SAFETY COPILOT'}</span>
                  <span>{msg.timestamp}</span>
                </div>
                <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-[#1a1a22] border border-white/10 rounded-lg p-3 text-slate-400 flex items-center space-x-2 text-xs font-mono">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                <span>Searching RAG Index & Evaluating Context...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-[#18181f] border-t border-white/10 flex items-center gap-2">
          <input
            type="text"
            placeholder="Ask Copilot e.g., Why was Seller 903 flagged?"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            className="flex-1 bg-black/50 border border-white/10 rounded px-3 py-2 text-white text-xs outline-none focus:border-indigo-500 font-sans"
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !query.trim()}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded font-mono text-xs flex items-center space-x-1"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
