import { FolderOpen, MessageSquare, Layers } from 'lucide-react';
import { ActiveSection } from './WorkspaceDashboard';

interface SectionSelectorProps {
  activeSection: ActiveSection;
  onSectionChange: (section: ActiveSection) => void;
}

export function SectionSelector({ activeSection, onSectionChange }: SectionSelectorProps) {
  const sections = [
    { id: 'sources' as ActiveSection, icon: FolderOpen, label: 'Sources' },
    { id: 'chat' as ActiveSection, icon: MessageSquare, label: 'Chat' },
    { id: 'studio' as ActiveSection, icon: Layers, label: 'Studio' },
  ];

  return (
    <div className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex gap-2">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => onSectionChange(section.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeSection === section.id
                ? 'bg-blue-50 text-blue-700 border-2 border-blue-500'
                : 'bg-white text-slate-600 border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <section.icon className="w-5 h-5" />
            {section.label}
          </button>
        ))}
      </div>
    </div>
  );
}
