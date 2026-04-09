import React, { useState } from 'react';
import { FileText, FolderOpen, Plus, Trash2 } from 'lucide-react';
import { RiskOverview } from './RiskOverview';
import { ChatView } from './ChatView';
import type { ChatMessage, DocumentListItem, DocumentOverview, RiskyPage } from '../types/domain';

interface DashboardShellProps {
  onNewUpload: () => void;
  onNavigate?: (target: 'riskDetail' | 'chat' | 'deepDive' | 'summarize' | 'credits') => void;
  chatMessages: ChatMessage[];
  onSendMessage: (message: string) => Promise<void>;
  documents: DocumentListItem[];
  selectedDocId: string;
  onSelectDocument: (id: string) => void;
  onDeleteDocument?: (id: string) => void;
  overview: DocumentOverview | null;
  riskyPages: RiskyPage[];
}

export function DashboardShell({
  onNewUpload,
  onNavigate,
  chatMessages,
  onSendMessage,
  documents,
  selectedDocId,
  onSelectDocument,
  onDeleteDocument,
  overview,
  riskyPages,
}: DashboardShellProps) {
  const [hoveredDocId, setHoveredDocId] = useState<string | null>(null);

  return (
    <div className="h-full min-h-0 flex overflow-hidden w-full">
      {/* Sources Panel */}
      <div className="w-72 shrink-0 bg-slate-900 text-white border-r border-slate-800 flex flex-col min-h-0">
        <div className="p-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-slate-400" />
              <h3 className="text-sm font-medium text-slate-200">Sources</h3>
            </div>
            <button
              onClick={onNewUpload}
              className="p-1 hover:bg-slate-700 rounded transition-colors"
              title="Add document"
            >
              <Plus className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <p className="text-xs text-slate-500">
            {documents.length === 0 ? 'No documents uploaded yet' : `${documents.length} document(s)`}
          </p>
        </div>

        <div className="flex-1 p-3 space-y-1 overflow-y-auto min-h-0">
          {documents.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-slate-500 py-8">
                <FileText className="w-10 h-10 mx-auto mb-3 opacity-25" />
                <p className="text-sm mb-1">No documents</p>
                <p className="text-xs opacity-60">Upload files to get started</p>
              </div>
            </div>
          ) : (
            documents.map((doc) => (
              <div
                key={doc.id}
                className="relative group"
                onMouseEnter={() => setHoveredDocId(doc.id)}
                onMouseLeave={() => setHoveredDocId(null)}
              >
                <button
                  onClick={() => onSelectDocument(doc.id)}
                  className={`w-full text-left px-3 py-2 pr-8 rounded-lg text-xs leading-snug truncate transition-colors ${
                    selectedDocId === doc.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                  title={doc.name}
                >
                  {doc.name}
                </button>
                {onDeleteDocument && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Remove "${doc.name}" from the list?`)) {
                        onDeleteDocument(doc.id);
                      }
                    }}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded transition-opacity ${
                      hoveredDocId === doc.id ? 'opacity-100' : 'opacity-0'
                    } hover:bg-red-600/30 text-slate-400 hover:text-red-400`}
                    title="Remove document"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main content — RiskOverview only, no inner tab bar */}
      <div className="flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden bg-slate-50">
        <RiskOverview
          onNewUpload={onNewUpload}
          onNavigate={onNavigate}
          overview={overview}
          riskyPages={riskyPages}
          documents={documents}
          selectedDocId={selectedDocId}
          onSelectDocument={onSelectDocument}
        />
      </div>
    </div>
  );
}