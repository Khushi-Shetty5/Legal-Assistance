import React from "react";
import { FileText, LayoutDashboard, Shield, Search, MessageSquare, FileBarChart, Coins, Settings, HelpCircle } from 'lucide-react';

interface SidebarProps {
  activeLabel?: string;
  onNavigate?: (label: string) => void;
}

export function Sidebar({ activeLabel = 'Dashboard', onNavigate }: SidebarProps) {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard' },
    { icon: Shield, label: 'Risk in Detail' },
    { icon: Search, label: 'Deep Dive' },
    { icon: MessageSquare, label: 'Chat' },
    { icon: FileBarChart, label: 'Summarize' },
  ];

  const bottomItems = [
    { icon: Coins, label: 'Credits / Usage' },
    { icon: HelpCircle, label: 'Help' },
    { icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="w-64 bg-slate-900 flex flex-col">
      {/* Logo and product name */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-400 rounded-xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-white font-semibold">ContractIQ</div>
            <div className="text-xs text-slate-400">Legal Intelligence</div>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.label}
            onClick={() => onNavigate?.(item.label)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeLabel === item.label
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Bottom navigation */}
      <div className="p-4 border-t border-slate-800 space-y-1">
        {bottomItems.map((item) => (
          <button
            key={item.label}
            onClick={() => onNavigate?.(item.label)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <item.icon className="w-5 h-5" />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
