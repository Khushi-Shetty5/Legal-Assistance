import React, { useState } from 'react';
import { FileText, MessageSquare, Sparkles, FolderOpen, Plus, LayoutDashboard, FileSearch, Microscope, Coins } from 'lucide-react';
import { RiskOverview } from './RiskOverview';
import { ChatView } from './ChatView';
import type { ChatMessage } from '../types/domain';

interface DashboardShellProps {
  onNewUpload: () => void;
  onNavigate?: (target: 'riskDetail' | 'chat' | 'deepDive' | 'summarize' | 'credits') => void;
  chatMessages: ChatMessage[];
  onSendMessage: (message: string) => Promise<void>;
  documents: { id: string; name: string }[];
  selectedDocId: string;
  onSelectDocument: (id: string) => void;
}

type DashboardTab = 'analytics' | 'chat';

export function DashboardShell({ onNewUpload, onNavigate, chatMessages, onSendMessage, documents, selectedDocId, onSelectDocument }: DashboardShellProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('analytics');

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Sources Panel */}
      <div className="w-80 bg-slate-900 text-white border-r border-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-slate-400" />
              <h3 className="text-sm text-slate-200">Sources</h3>
            </div>
            <button onClick={onNewUpload} className="p-1 hover:bg-slate-800 rounded transition-colors">
              <Plus className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <p className="text-xs text-slate-500">{documents.length === 0 ? "No documents uploaded yet" : `${documents.length}/4 documents`}</p>
        </div>

        <div className="flex-1 p-4 space-y-2 overflow-auto">
          {documents.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-slate-500">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm mb-1">No documents</p>
                <p className="text-xs opacity-70">Upload files to get started</p>
              </div>
            </div>
          ) : (
            documents.map((doc) => (
              <button
                key={doc.id}
                onClick={() => onSelectDocument(doc.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm ${selectedDocId === doc.id ? "bg-slate-700 text-white" : "bg-slate-800 text-slate-200 hover:bg-slate-700"}`}
              >
                {doc.name}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Workspace Panel (Analytics + Chat) */}
      <div className="flex-1 bg-slate-50 flex flex-col border-r border-slate-200">
        <div className="bg-white border-b border-slate-200 p-4">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
                activeTab === 'analytics' ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
                activeTab === 'chat' ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Chat
            </button>
            <button onClick={() => onNavigate?.('riskDetail')} className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2">
              <FileSearch className="w-4 h-4" />
              Risk in Detail
            </button>
            <button onClick={() => onNavigate?.('deepDive')} className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2">
              <Microscope className="w-4 h-4" />
              Deep Dive
            </button>
            <button onClick={() => onNavigate?.('summarize')} className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Summarize
            </button>
            <button onClick={() => onNavigate?.('credits')} className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2">
              <Coins className="w-4 h-4" />
              Credits
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          {activeTab === 'analytics' ? (
            <RiskOverview onNewUpload={onNewUpload} onNavigate={onNavigate} embedded uploadedCount={documents.length} />
          ) : (
            <div className="h-full bg-white">
              <ChatView messages={chatMessages} onSend={onSendMessage} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
