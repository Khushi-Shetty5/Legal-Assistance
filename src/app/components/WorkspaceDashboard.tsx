import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { WorkspaceTopBar } from './WorkspaceTopBar';
import { SectionSelector } from './SectionSelector';
import { SourcesView } from './SourcesView';
import { ChatView } from './ChatView';
import { StudioView } from './StudioView';

interface WorkspaceDashboardProps {
  onNewUpload: () => void;
}

export type ActiveSection = 'sources' | 'chat' | 'studio';

export function WorkspaceDashboard({ onNewUpload }: WorkspaceDashboardProps) {
  const [activeSection, setActiveSection] = useState<ActiveSection>('sources');

  return (
    <div className="size-full flex bg-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <WorkspaceTopBar onNewUpload={onNewUpload} />
        <SectionSelector activeSection={activeSection} onSectionChange={setActiveSection} />

        <div className="flex-1 overflow-auto">
          {activeSection === 'sources' && <SourcesView onNewUpload={onNewUpload} />}
          {activeSection === 'chat' && <ChatView />}
          {activeSection === 'studio' && <StudioView />}
        </div>
      </div>
    </div>
  );
}
