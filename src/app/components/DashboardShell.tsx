import { FileText, MessageSquare, Sparkles, FolderOpen, Plus } from 'lucide-react';

export function DashboardShell() {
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
            <button className="p-1 hover:bg-slate-800 rounded transition-colors">
              <Plus className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <p className="text-xs text-slate-500">No documents uploaded yet</p>
        </div>

        <div className="flex-1 p-4 flex items-center justify-center">
          <div className="text-center text-slate-500">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm mb-1">No documents</p>
            <p className="text-xs opacity-70">Upload files to get started</p>
          </div>
        </div>
      </div>

      {/* Chat Panel */}
      <div className="flex-1 bg-white flex flex-col border-r border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="w-5 h-5 text-slate-400" />
            <h3 className="text-sm text-slate-900">Chat</h3>
          </div>
          <p className="text-xs text-slate-500">Ask questions about your documents</p>
        </div>

        <div className="flex-1 p-8 flex items-center justify-center">
          <div className="text-center text-slate-400 max-w-md">
            <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-sm mb-2 text-slate-600">Ready to analyze</p>
            <p className="text-xs text-slate-500">
              Upload documents to start chatting about contracts, clauses, risks, and obligations
            </p>
          </div>
        </div>
      </div>

      {/* Studio Panel */}
      <div className="w-96 bg-slate-50 flex flex-col border-r border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-slate-400" />
            <h3 className="text-sm text-slate-900">Studio</h3>
          </div>
          <p className="text-xs text-slate-500">Risk analysis and insights</p>
        </div>

        <div className="flex-1 p-6 flex items-center justify-center">
          <div className="text-center text-slate-400">
            <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm mb-1 text-slate-600">Analysis ready</p>
            <p className="text-xs text-slate-500">Risk assessment will appear here</p>
          </div>
        </div>
      </div>
    </div>
  );
}
