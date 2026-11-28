import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, HelpCircle, Trash2, ShieldCheck, Zap, BookOpen, Compass, Cpu, Wrench, Rocket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SensorReading, ChokeOptimizationResult } from '../../types';
import { queryRAGSystem, RAGResponse } from '../../services/ragEngine';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  sourceDoc?: string;
  timestamp: string;
}

interface CopilotDrawerProps {
  telemetry: SensorReading;
  prediction: ChokeOptimizationResult;
}

type CategoryTab = 'all' | 'walkthrough' | 'live_context' | 'engineering' | 'ml' | 'support' | 'future_scope';

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({ telemetry, prediction }) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [inputQuery, setInputQuery] = useState<string>('');
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<CategoryTab>('all');

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: `Hello! I am your **Production Engineering Knowledge Assistant** powered by local project RAG.

I have live context for **Well Alpha-01**:
• **Active Choke**: ${telemetry.Choke_pct}% | **Measured Flow**: ${telemetry.OilRate_bbl_hr} bbl/hr
• **AI Recommendation**: Target Choke **${prediction.recommended_choke}%** (${prediction.action})
• **Projected Yield**: **${prediction.predicted_oil_rate} bbl/hr** (+${prediction.expected_gain} bbl/hr)

Ask me anything about project documentation, live well context, petroleum physics, ML model architecture, or future SCADA roadmap!`,
      sourceDoc: '📍 Source: Project Documentation & Live Telemetry Engine',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Knowledge Source Categorized Quick Questions
  const categoryQuestions: Record<CategoryTab, { label: string; icon: React.ElementType; questions: string[] }> = {
    all: {
      label: 'All Questions',
      icon: Sparkles,
      questions: [
        'Why did AI recommend this?',
        'Walk me through the application',
        'Why XGBoost over Linear Regression?',
        'Explain WHP & BHP pressures',
        'How do I use Digital Twin Sandbox?',
        'SCADA & IoT future roadmap',
      ],
    },
    walkthrough: {
      label: 'Walkthrough',
      icon: Compass,
      questions: [
        'Walk me through the application',
        'How do I use the Dashboard?',
        'How do I use Digital Twin?',
        'How do I generate reports?',
        'How do I use Presentation Mode?',
      ],
    },
    live_context: {
      label: 'Live Context',
      icon: Zap,
      questions: [
        'Why did AI recommend this?',
        'Why is confidence 96%?',
        'Should the choke be opened?',
        'Is the well stable?',
        'Explain today\'s recommendation',
      ],
    },
    engineering: {
      label: 'Engineering',
      icon: BookOpen,
      questions: [
        'Explain WHP & BHP pressures',
        'What is Flow Efficiency?',
        'What is Pressure Ratio?',
        'Explain Choke Valve Orifice ΔP',
        'Explain Nodal Analysis & Separators',
      ],
    },
    ml: {
      label: 'ML & Architecture',
      icon: Cpu,
      questions: [
        'Why XGBoost over Linear Regression?',
        'What is SHAP Explainability?',
        'How many features are used?',
        'How was the model trained?',
        'How is confidence calculated?',
      ],
    },
    support: {
      label: 'Platform Support',
      icon: Wrench,
      questions: [
        'How do I generate reports?',
        'How do I use Presentation Mode?',
        'How do I use Demo Mode?',
        'How do I change language?',
        'How do I export history?',
      ],
    },
    future_scope: {
      label: 'Future Scope',
      icon: Rocket,
      questions: [
        'SCADA & IoT future roadmap',
        'Cloud deployment architecture',
        'Reinforcement Learning plans',
        'Multi-well field optimization',
        'Edge AI IPC hardware',
      ],
    },
  };

  const processQuery = async (queryText: string) => {
    if (!queryText.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsThinking(true);

    // Simulate RAG retrieval latency
    await new Promise((resolve) => setTimeout(resolve, 350));

    const ragResult: RAGResponse = queryRAGSystem(queryText, telemetry, prediction);

    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: ragResult.answer,
      sourceDoc: ragResult.sourceDoc,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsThinking(false);
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'msg-reset',
        sender: 'ai',
        text: 'Chat history cleared. Ask me anything about live telemetry context, petroleum engineering, or platform features!',
        sourceDoc: '📍 Source: Local RAG Knowledge Engine',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <>
      {/* Compact & Distinct Sleek Floating Assistant Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-5 right-5 z-40 bg-gradient-to-r from-safety-600 via-amber-600 to-safety-700 text-white px-3.5 py-2.5 rounded-xl shadow-xl hover:shadow-orange-500/30 flex items-center space-x-2 transition-all duration-300 transform hover:scale-105 border border-white/20 print:hidden group"
        title="Open Engineering Knowledge Assistant"
      >
        <div className="relative flex items-center justify-center">
          <Bot className="w-4.5 h-4.5 text-white group-hover:rotate-12 transition-transform shrink-0" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-300 rounded-full animate-ping"></span>
        </div>
        <div className="text-left flex items-center space-x-1.5">
          <span className="font-extrabold text-xs tracking-tight text-white">AI Copilot</span>
          <span className="bg-black/20 text-amber-100 text-[10px] font-mono px-1.5 py-0.5 rounded font-bold">RAG</span>
        </div>
      </button>

      {/* Drawer Overlay Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 transition-opacity print:hidden"
        />
      )}

      {/* Sliding Right-side Drawer Panel */}
      <div
        className={`fixed inset-y-0 right-0 w-full sm:w-[440px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col print:hidden border-l border-slate-200 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="bg-slate-950 text-white p-4 flex items-center justify-between border-b border-slate-800 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-safety-600/20 border border-safety-500/40 rounded-xl">
              <Bot className="w-5 h-5 text-safety-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm tracking-tight text-white">Engineering Knowledge Assistant</h3>
              <p className="text-[11px] text-emerald-400 font-mono flex items-center space-x-1 mt-0.5">
                <Sparkles className="w-3 h-3 fill-emerald-400" />
                <span>RAG Docs & Telemetry Indexed</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Context Banner */}
        <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 text-xs flex items-center justify-between text-slate-300 font-mono">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Well Alpha-01 ({telemetry.Choke_pct}% ➔ <strong className="text-safety-400">{prediction.recommended_choke}%</strong>)</span>
          </div>
          <button
            onClick={clearChat}
            title="Clear Chat History"
            className="text-slate-400 hover:text-rose-400 transition-colors p-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Knowledge Source Category Tabs */}
        <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 overflow-x-auto flex items-center space-x-1.5 scrollbar-none">
          {(Object.keys(categoryQuestions) as CategoryTab[]).map((catKey) => {
            const cat = categoryQuestions[catKey];
            const Icon = cat.icon;
            const isActive = activeCategory === catKey;

            return (
              <button
                key={catKey}
                onClick={() => setActiveCategory(catKey)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1 whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-petroleum-800 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Icon className={`w-3 h-3 ${isActive ? 'text-safety-400' : 'text-slate-400'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Message History */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/60">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-petroleum-800 text-white rounded-br-none shadow-xs font-medium'
                    : 'bg-white text-slate-800 rounded-bl-none border border-slate-200 shadow-xs font-normal space-y-2'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>
                
                {msg.sourceDoc && msg.sender === 'ai' && (
                  <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-mono italic">
                    {msg.sourceDoc}
                  </div>
                )}

                <div
                  className={`text-[10px] text-right font-mono ${
                    msg.sender === 'user' ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl rounded-bl-none border border-slate-200 p-3 flex items-center space-x-2 text-xs text-slate-600 shadow-xs font-mono">
                <Zap className="w-4 h-4 text-safety-500 animate-bounce" />
                <span>Searching local RAG documentation & live context...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Question Chips */}
        <div className="p-3 bg-white border-t border-slate-200">
          <div className="text-[11px] font-bold text-slate-500 mb-2 flex items-center space-x-1">
            <HelpCircle className="w-3.5 h-3.5 text-petroleum-700" />
            <span>Suggested Questions ({categoryQuestions[activeCategory].label})</span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
            {categoryQuestions[activeCategory].questions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => processQuery(q)}
                className="text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-petroleum-50 hover:text-petroleum-900 border border-slate-200 font-medium transition-colors text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            processQuery(inputQuery);
          }}
          className="p-3 bg-white border-t border-slate-200 flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask about live telemetry, ML, physics, or platform..."
            className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-petroleum-500 font-medium bg-slate-50"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || isThinking}
            className="p-2.5 bg-petroleum-800 text-white rounded-xl hover:bg-petroleum-900 transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4 text-safety-400" />
          </button>
        </form>
      </div>
    </>
  );
};
