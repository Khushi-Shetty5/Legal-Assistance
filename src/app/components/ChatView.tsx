import React from "react";
import { Send, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { ChatMessage } from '../types/domain';

interface ChatViewProps {
  messages: ChatMessage[];
  onSend: (message: string) => Promise<void>;
  initialDraft?: string;
  onConsumeInitialDraft?: () => void;
}

export function ChatView({ messages, onSend, initialDraft, onConsumeInitialDraft }: ChatViewProps) {
  const [input, setInput] = useState('');

  React.useEffect(() => {
    if (!initialDraft) return;
    setInput(initialDraft);
    onConsumeInitialDraft?.();
  }, [initialDraft, onConsumeInitialDraft]);

  return (
    <div className="h-full flex flex-col max-w-5xl mx-auto">
      {/* Header */}
      <div className="p-6 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Sparkles className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Document Chat</h2>
            <p className="text-sm text-slate-500">Ask questions about your uploaded documents</p>
          </div>
        </div>
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-auto p-6 space-y-4">
        {messages.map((message, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-2xl rounded-xl p-4 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-900'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-medium text-blue-600">AI Assistant</span>
                </div>
              )}
              <p className="whitespace-pre-line text-sm">{message.content}</p>
            </div>
          </motion.div>
        ))}

        {/* Suggested questions */}
        <div className="pt-4">
          <p className="text-xs text-slate-500 mb-3">Suggested questions:</p>
          <div className="flex flex-wrap gap-2">
            {[
              'What are the payment terms?',
              'Summarize liability clauses',
              'Compare with industry standards',
              'Find hidden charges',
            ].map((question, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                className="px-3 py-2 bg-white border border-slate-200 text-slate-700 text-xs rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors"
                onClick={() => setInput(question)}
              >
                {question}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Input area */}
      <div className="p-6 bg-white border-t border-slate-200">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Ask a question about your documents..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={() => {
              if (!input.trim()) return;
              void onSend(input.trim());
              setInput('');
            }}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-2">
          Answers are based only on your uploaded documents
        </p>
      </div>
    </div>
  );
}
