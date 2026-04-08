import { HelpCircle, BookOpen, LogIn } from 'lucide-react';

interface TopBarProps {
  onHelp?: () => void;
  onDocs?: () => void;
  onSignIn?: () => void;
  onTryDemo?: () => void;
}

export function TopBar({ onHelp, onDocs, onSignIn, onTryDemo }: TopBarProps) {
  return (
    <div className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
      {/* Logo and product name */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center">
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 12h6M9 16h6M12 3v2M17 3v2M7 3v2M5 8h14M6 20h12a1 1 0 001-1V9a1 1 0 00-1-1H6a1 1 0 00-1 1v10a1 1 0 001 1z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <span className="text-lg text-slate-900">ContractIQ</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button onClick={onHelp} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 transition-colors">
          <HelpCircle className="w-4 h-4" />
          Help
        </button>
        <button onClick={onDocs} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 transition-colors">
          <BookOpen className="w-4 h-4" />
          Docs
        </button>
        <button onClick={onSignIn} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 transition-colors">
          <LogIn className="w-4 h-4" />
          Sign In
        </button>
        <button onClick={onTryDemo} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
          Try Demo
        </button>
      </div>
    </div>
  );
}
