import { useState } from 'react';
import { TopBar } from './components/TopBar';
import { DashboardShell } from './components/DashboardShell';
import { UploadModal } from './components/UploadModal';

export default function App() {
  const [showUploadModal, setShowUploadModal] = useState(true);

  return (
    <div className="size-full flex flex-col bg-slate-100">
      <TopBar />

      {/* Dashboard shell with dimmed overlay when modal is open */}
      <div className={`flex-1 flex relative ${showUploadModal ? 'opacity-40' : 'opacity-100'} transition-opacity duration-300`}>
        <DashboardShell />
      </div>

      {/* Upload modal */}
      {showUploadModal && (
        <UploadModal onClose={() => setShowUploadModal(false)} />
      )}
    </div>
  );
}