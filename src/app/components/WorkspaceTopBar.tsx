import { Plus, Coins } from 'lucide-react';

interface WorkspaceTopBarProps {
  onNewUpload: () => void;
}

export function WorkspaceTopBar({ onNewUpload }: WorkspaceTopBarProps) {
  return (
    <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Workspace</h1>
        <p className="text-sm text-slate-500">Document Analysis</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg">
          <Coins className="w-4 h-4 text-slate-600" />
          <span className="text-sm font-medium text-slate-700">250 credits</span>
        </div>

        <button
          onClick={onNewUpload}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Upload
        </button>
      </div>
    </div>
  );
}
