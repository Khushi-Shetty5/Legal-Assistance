import React from "react";
import { useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, ChevronLeft, ChevronRight, Eye, EyeOff, Upload, ZoomIn, ZoomOut, ExternalLink } from "lucide-react";
import { UploadModal } from "./components/UploadModal";
import { ChatView } from "./components/ChatView";
import { SourcesView } from "./components/SourcesView";
import { StudioView } from "./components/StudioView";
import { DashboardShell } from "./components/DashboardShell";
import { SummarizeView } from "./components/SummarizeView";
import { AgentActivityPanel } from "./components/AgentActivityPanel";
import { useAppStore } from "./state/app-store";
import type { RiskSeverity } from "./types/domain";

type AppView = "dashboard" | "riskDetail" | "clauseViewer" | "chat" | "deepDive" | "summarize" | "credits" | "sources";

const severityConfig = {
  critical: { label: "Critical", color: "bg-red-500", textColor: "text-red-700", bgLight: "bg-red-50" },
  high: { label: "High", color: "bg-orange-500", textColor: "text-orange-700", bgLight: "bg-orange-50" },
  medium: { label: "Medium", color: "bg-amber-500", textColor: "text-amber-700", bgLight: "bg-amber-50" },
  low: { label: "Low", color: "bg-green-500", textColor: "text-green-700", bgLight: "bg-green-50" },
};

export default function App() {
  const [view, setView] = useState<AppView>("dashboard");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [sortBy, setSortBy] = useState<"severity" | "page">("severity");
  const [filterSeverity, setFilterSeverity] = useState<RiskSeverity | "all">("all");
  const [viewerPage, setViewerPage] = useState(1);
  const [showHighlights, setShowHighlights] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [selectedClauseId, setSelectedClauseId] = useState<number | null>(null);
  const [chatDraft, setChatDraft] = useState("");

  const {
    documents, selectedDocId, setSelectedDocId, selectedDocument, overview, riskyPages,
    clauses, credits, error, activity,
    refreshRisks, refreshClauses, uploadFiles, uploadUrl, loadDemo,
    sendMessage, chatMessages, addActivity, deleteDocument,
  } = useAppStore();

  useEffect(() => {
    if (!selectedDocId) return;
    void refreshRisks(selectedDocId, filterSeverity, sortBy);
  }, [filterSeverity, refreshRisks, selectedDocId, sortBy]);

  useEffect(() => {
    if (view !== "clauseViewer") return;
    if (!selectedDocId) return;
    void refreshClauses(selectedDocId, viewerPage);
  }, [refreshClauses, selectedDocId, view, viewerPage]);

  const navButtonClass = (target: AppView) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      view === target ? "bg-blue-600 text-white" : "bg-white text-slate-700 hover:bg-slate-100"
    }`;

  const AppNavbar = (
    <div className="bg-white border-b border-slate-200 px-4 py-3 flex gap-2 flex-wrap items-center">
      <button onClick={() => setView("dashboard")} className={navButtonClass("dashboard")}>Dashboard</button>
      <button onClick={() => setView("riskDetail")} className={navButtonClass("riskDetail")}>Risk in Detail</button>
      <button onClick={() => setView("chat")} className={navButtonClass("chat")}>Chat</button>
      <button onClick={() => setView("deepDive")} className={navButtonClass("deepDive")}>Deep Dive</button>
      <button onClick={() => setView("summarize")} className={navButtonClass("summarize")}>Summarize</button>
      <button onClick={() => setView("sources")} className={navButtonClass("sources")}>Sources</button>
      <button onClick={() => setView("credits")} className={navButtonClass("credits")}>Credits</button>
      <button
        onClick={() => setShowUploadModal(true)}
        className="ml-auto px-3 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
      >
        New Upload
      </button>
    </div>
  );

  const UploadModalNode = showUploadModal ? (
    <UploadModal
      onClose={() => setShowUploadModal(false)}
      onUploadFiles={uploadFiles}
      onUploadUrl={uploadUrl}
      onUseDemo={loadDemo}
    />
  ) : null;

  // ─── Dashboard ────────────────────────────────────────────────────────────
  if (view === "dashboard") {
    return (
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-100">
        {/* Single top nav — DashboardShell no longer renders its own tab bar */}
        <div className="shrink-0">{AppNavbar}</div>
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 overflow-hidden">
            <DashboardShell
              onNewUpload={() => setShowUploadModal(true)}
              onNavigate={(next) => setView(next)}
              chatMessages={chatMessages}
              onSendMessage={sendMessage}
              documents={documents}
              selectedDocId={selectedDocId}
              onSelectDocument={setSelectedDocId}
              onDeleteDocument={deleteDocument}
              overview={overview}
              riskyPages={riskyPages}
            />
          </div>
          <div className="shrink-0 max-h-36 overflow-y-auto border-t border-slate-200 bg-slate-100 px-3 py-2">
            <AgentActivityPanel activity={activity} compact />
          </div>
        </div>
        {UploadModalNode}
      </div>
    );
  }

  // ─── Risk in Detail ───────────────────────────────────────────────────────
  if (view === "riskDetail") {
    return (
      <div className="flex-1 min-h-0 flex overflow-hidden bg-slate-50">
        <main className="flex-1 min-h-0 overflow-y-auto flex flex-col">
          {AppNavbar}
          <div className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-semibold">Risk in Detail</h1>
              <p className="text-slate-600">Explore only pages containing risky clauses</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setView("dashboard")} className="px-4 py-2 rounded-lg bg-slate-100 flex items-center gap-2">
                <ArrowLeft className="size-4" />Dashboard
              </button>
              <button onClick={() => setShowUploadModal(true)} className="px-4 py-2 rounded-lg bg-blue-600 text-white flex items-center gap-2">
                <Upload className="size-4" />New Upload
              </button>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex gap-2 flex-wrap">
              {documents.map((d) => (
                <button key={d.id} onClick={() => setSelectedDocId(d.id)}
                  className={`px-3 py-2 rounded-lg text-sm ${selectedDocId === d.id ? "bg-slate-900 text-white" : "bg-slate-100"}`}>
                  {d.name}
                </button>
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setSortBy("severity")} className={`px-3 py-2 rounded-lg text-sm ${sortBy === "severity" ? "bg-slate-900 text-white" : "bg-slate-100"}`}>Sort Severity</button>
              <button onClick={() => setSortBy("page")} className={`px-3 py-2 rounded-lg text-sm ${sortBy === "page" ? "bg-slate-900 text-white" : "bg-slate-100"}`}>Sort Page</button>
              {(["all", "critical", "high", "medium"] as const).map((sev) => (
                <button key={sev} onClick={() => setFilterSeverity(sev)}
                  className={`px-3 py-2 rounded-lg text-sm ${filterSeverity === sev ? "bg-slate-900 text-white" : "bg-slate-100"}`}>
                  {sev}
                </button>
              ))}
            </div>
            {riskyPages.map((page) => {
              const config = severityConfig[page.severity];
              return (
                <div key={page.pageNumber} className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="flex justify-between mb-3">
                    <div className="font-semibold">Page {page.pageNumber}: {page.summary}</div>
                    <span className={`px-2 py-1 rounded text-white text-xs ${config.color}`}>{config.label}</span>
                  </div>
                  <ul className="space-y-1 mb-3">
                    {page.risks.map((risk, i) => (
                      <li key={i} className="text-sm flex gap-2">
                        <AlertTriangle className={`size-4 shrink-0 ${config.textColor}`} />{risk}
                      </li>
                    ))}
                  </ul>
                  <div className={`${config.bgLight} rounded-lg p-3 text-sm mb-3`}>{page.whyItMatters}</div>
                  <button
                    onClick={() => { void refreshClauses(selectedDocId, page.pageNumber); setView("clauseViewer"); }}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white flex items-center gap-2"
                  >
                    <ExternalLink className="size-4" />Open in Viewer
                  </button>
                </div>
              );
            })}
          </div>
        </main>
        {UploadModalNode}
      </div>
    );
  }

  // ─── Clause Viewer ────────────────────────────────────────────────────────
  if (view === "clauseViewer") {
    const pages = [...new Set(riskyPages.map((p) => p.pageNumber))].sort((a, b) => a - b);
    const safePage = pages.includes(viewerPage) ? viewerPage : pages[0] ?? 1;
    const activeClauses = clauses.slice(0, 4);
    const selectedClause = activeClauses.find((c) => c.id === selectedClauseId) ?? activeClauses[0] ?? null;
    const goToChatWithClause = (clauseTitle?: string) => {
      setChatDraft(clauseTitle ? `Explain this clause in simple words: ${clauseTitle}` : "Help me understand this selected clause");
      setView("chat");
    };
    const getConnectorLine = (idx: number) => {
      const starts = ["40%,20%", "40%,35%", "60%,50%", "60%,68%"];
      const ends = ["12%,22%", "12%,65%", "88%,24%", "88%,70%"];
      return { start: starts[idx] ?? "40%,20%", end: ends[idx] ?? "88%,24%" };
    };

    return (
      <div className="flex-1 min-h-0 flex overflow-hidden bg-slate-900">
        <aside className="w-56 shrink-0 bg-slate-950 border-r border-slate-800 p-4 space-y-2">
          {(["dashboard","riskDetail","chat","deepDive","summarize","credits"] as AppView[]).map((v) => (
            <button key={v} onClick={() => setView(v)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm capitalize ${view === v ? "bg-blue-600 text-white" : "text-slate-200 hover:bg-slate-800"}`}>
              {v === "riskDetail" ? "Risk in Detail" : v === "deepDive" ? "Deep Dive" : v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </aside>
        <div className="flex-1 flex flex-col min-w-0">
          <div className="bg-slate-950 border-b border-slate-800 px-6 py-3 text-slate-300 text-sm shrink-0">
            Dashboard / Risk in Detail / <span className="text-white font-medium">Clause Viewer</span>
          </div>
          <div className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
            <div>
              <h1 className="text-xl font-semibold text-white">Clause Mind Map Viewer</h1>
              <p className="text-slate-300 text-sm">{selectedDocument?.name ?? "No document selected"} · Page {safePage}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setViewerPage(Math.max(1, safePage - 1))} className="px-3 py-2 rounded-lg bg-slate-800 text-slate-200"><ChevronLeft className="size-4" /></button>
              <select value={safePage} onChange={(e) => setViewerPage(Number(e.target.value))} className="bg-slate-800 text-white rounded-lg px-3 py-2">
                {pages.map((p) => <option key={p} value={p}>Page {p}</option>)}
              </select>
              <button onClick={() => setViewerPage(Math.min(pages.at(-1) ?? safePage, safePage + 1))} className="px-3 py-2 rounded-lg bg-slate-800 text-slate-200"><ChevronRight className="size-4" /></button>
              <button onClick={() => setShowUploadModal(true)} className="px-4 py-2 rounded-lg bg-blue-600 text-white flex items-center gap-2"><Upload className="size-4" />New Upload</button>
              <button onClick={() => setView("riskDetail")} className="px-4 py-2 rounded-lg bg-slate-700 text-white flex items-center gap-2"><ArrowLeft className="size-4" />Back</button>
            </div>
          </div>
          <div className="flex-1 flex min-h-0">
            <div className="flex-1 relative overflow-auto bg-slate-800 p-6">
              <div className="relative mx-auto" style={{ width: 1200, height: 860, transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}>
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded shadow-2xl border border-slate-200" style={{ width: 620, height: 780 }}>
                  <div className="p-10 text-slate-700 text-sm leading-relaxed">
                    <h2 className="text-center font-semibold mb-6">DEMO LEGAL AGREEMENT (SAFE PLACEHOLDER)</h2>
                    <p>1. General terms of service and obligations between parties in a standard arrangement.</p>
                    <p className="mt-4">2. Renewal terms may auto-activate if notice is not received before the due date.</p>
                    <p className="mt-4">3. Fee revision terms may allow one party to revise rates without mutual approval.</p>
                    <p className="mt-4">4. Early termination may trigger penalties and additional service settlement clauses.</p>
                    <p className="mt-4">5. Dispute resolution and governing law sections define remedies and legal venue.</p>
                  </div>
                  {showHighlights && activeClauses.map((clause, index) => (
                    <button key={clause.id} onClick={() => setSelectedClauseId(clause.id)}
                      className={`absolute border-2 rounded ${selectedClauseId === clause.id ? "border-red-600" : "border-red-300"} bg-red-500/20`}
                      style={{ top: clause.highlightPosition.top, left: clause.highlightPosition.left, width: clause.highlightPosition.width, height: clause.highlightPosition.height }}>
                      <span className="absolute -top-3 -right-3 size-6 rounded-full bg-red-600 text-white text-xs flex items-center justify-center">{index + 1}</span>
                    </button>
                  ))}
                </div>
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  {showHighlights && activeClauses.map((clause, index) => {
                    const line = getConnectorLine(index);
                    return (
                      <line key={`line-${clause.id}`}
                        x1={line.start.split(",")[0]} y1={line.start.split(",")[1]}
                        x2={line.end.split(",")[0]} y2={line.end.split(",")[1]}
                        stroke={selectedClauseId === clause.id ? "#3b82f6" : "#94a3b8"}
                        strokeWidth={selectedClauseId === clause.id ? 3 : 2} />
                    );
                  })}
                </svg>
                <div className="absolute left-10 top-16 space-y-3 w-72">
                  {activeClauses.filter((_, idx) => idx < 2).map((clause) => (
                    <button key={`left-${clause.id}`} onClick={() => setSelectedClauseId(clause.id)}
                      className={`w-full text-left bg-white rounded-xl shadow-lg border p-4 ${selectedClauseId === clause.id ? "border-blue-500 ring-2 ring-blue-200" : "border-slate-200"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-slate-900 text-sm">{clause.title}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs text-white ${severityConfig[clause.severity].color}`}>{severityConfig[clause.severity].label}</span>
                      </div>
                      <p className="text-xs text-slate-600 mb-2">{clause.explanation}</p>
                      <p className="text-xs text-slate-500 mb-3">Why it matters: {clause.whyItMatters}</p>
                      <span className="text-xs text-blue-600 font-medium">Ask Chat About This Clause</span>
                    </button>
                  ))}
                </div>
                <div className="absolute right-10 top-20 space-y-3 w-72">
                  {activeClauses.filter((_, idx) => idx >= 2).map((clause) => (
                    <button key={`right-${clause.id}`} onClick={() => setSelectedClauseId(clause.id)}
                      className={`w-full text-left bg-white rounded-xl shadow-lg border p-4 ${selectedClauseId === clause.id ? "border-blue-500 ring-2 ring-blue-200" : "border-slate-200"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-slate-900 text-sm">{clause.title}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs text-white ${severityConfig[clause.severity].color}`}>{severityConfig[clause.severity].label}</span>
                      </div>
                      <p className="text-xs text-slate-600 mb-2">{clause.explanation}</p>
                      <p className="text-xs text-slate-500 mb-3">Why it matters: {clause.whyItMatters}</p>
                      <span className="text-xs text-blue-600 font-medium">Ask Chat About This Clause</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <aside className="w-80 shrink-0 bg-white border-l border-slate-200 p-4 space-y-4 overflow-auto">
              <h3 className="font-semibold text-slate-900">Clause Interaction</h3>
              <div className="space-y-2">
                {activeClauses.map((clause) => (
                  <button key={clause.id} onClick={() => setSelectedClauseId(clause.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg border ${selectedClauseId === clause.id ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}>
                    <div className="text-sm font-medium">{clause.title}</div>
                  </button>
                ))}
              </div>
              <button onClick={() => setShowHighlights((v) => !v)} className="w-full px-3 py-2 rounded-lg bg-slate-100 text-slate-800 flex items-center gap-2 justify-center">
                {showHighlights ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                {showHighlights ? "Hide Highlights" : "Show Highlights"}
              </button>
              <div className="flex gap-2">
                <button onClick={() => setZoom((z) => Math.max(70, z - 10))} className="flex-1 px-3 py-2 rounded-lg bg-slate-100"><ZoomOut className="size-4 mx-auto" /></button>
                <button className="px-3 py-2 rounded-lg bg-slate-100">{zoom}%</button>
                <button onClick={() => setZoom((z) => Math.min(140, z + 10))} className="flex-1 px-3 py-2 rounded-lg bg-slate-100"><ZoomIn className="size-4 mx-auto" /></button>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setViewerPage(Math.max(1, safePage - 1))} className="flex-1 px-3 py-2 rounded-lg bg-slate-100 text-sm">Prev Risky Page</button>
                <button onClick={() => setViewerPage(Math.min(pages.at(-1) ?? safePage, safePage + 1))} className="flex-1 px-3 py-2 rounded-lg bg-slate-100 text-sm">Next Risky Page</button>
              </div>
              <button onClick={() => goToChatWithClause(selectedClause?.title)} className="w-full px-3 py-2 rounded-lg bg-blue-600 text-white text-sm">Open Chat with Selected Clause</button>
              <div className="text-xs text-slate-500">Legend: <span className="inline-block w-2 h-2 rounded-full bg-red-500 mx-1" /> critical/high risk</div>
            </aside>
          </div>
          <div className="bg-white border-t border-slate-200 px-4 py-3 shrink-0 flex gap-2 flex-wrap">
            <button onClick={() => goToChatWithClause(selectedClause?.title)} className="px-3 py-2 rounded-lg bg-blue-600 text-white text-sm">Ask About Selected Clause</button>
            <button onClick={() => setView("chat")} className="px-3 py-2 rounded-lg bg-slate-100 text-sm">Open Full Document Chat</button>
            <button onClick={() => setView("deepDive")} className="px-3 py-2 rounded-lg bg-slate-100 text-sm">Compare with Indian Standards</button>
            <button onClick={() => setView("dashboard")} className="px-3 py-2 rounded-lg bg-slate-100 text-sm">Return to Dashboard</button>
          </div>
        </div>
        {UploadModalNode}
      </div>
    );
  }

  // ─── Chat ─────────────────────────────────────────────────────────────────
  if (view === "chat") return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="shrink-0">{AppNavbar}</div>
      <div className="flex-1 min-h-0">
        <ChatView messages={chatMessages} onSend={sendMessage} initialDraft={chatDraft} onConsumeInitialDraft={() => setChatDraft("")} />
      </div>
      {UploadModalNode}
    </div>
  );

  // ─── Deep Dive ────────────────────────────────────────────────────────────
  if (view === "deepDive") return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="shrink-0">{AppNavbar}</div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        <StudioView onAction={async (action) => {
          await addActivity("studio_action", "started", `${action} requested`);
          if (action === "Draft Email" || action === "Summarize" || action === "Risk Summary") {
            await sendMessage("Provide a concise summary of key risks, obligations, and recommendations.");
            await addActivity("studio_action", "completed", `${action} generated`);
            setView("summarize");
            return;
          }
          await sendMessage(`Perform this legal analysis action: ${action}. Return actionable findings.`);
          await addActivity("studio_action", "completed", `${action} completed`);
          setView("chat");
        }} />
      </div>
      {UploadModalNode}
    </div>
  );

  // ─── Summarize ────────────────────────────────────────────────────────────
  if (view === "summarize") return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="shrink-0">{AppNavbar}</div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        <SummarizeView chatMessages={chatMessages} selectedDocument={selectedDocument} onGoChat={() => setView("chat")} onLogActivity={addActivity} />
      </div>
      {UploadModalNode}
    </div>
  );

  // ─── Sources ──────────────────────────────────────────────────────────────
  if (view === "sources") return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="shrink-0">{AppNavbar}</div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        <SourcesView
          onNewUpload={() => setShowUploadModal(true)}
          documents={documents}
          onSelectDocument={(id) => { setSelectedDocId(id); setView("riskDetail"); }}
          onCompareDocuments={() => setView("summarize")}
        />
      </div>
      {UploadModalNode}
    </div>
  );

  // ─── Credits ──────────────────────────────────────────────────────────────
  if (view === "credits") return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="shrink-0">{AppNavbar}</div>
      <div className="flex-1 min-h-0 overflow-y-auto p-8">
        <h2 className="text-2xl font-semibold mb-4">Credits</h2>
        <p>Plan: {credits.plan}</p>
        <p>Remaining: {credits.remaining}</p>
        <p>Used this month: {credits.usedThisMonth}</p>
        {error && <p className="text-red-600 mt-2">{error}</p>}
      </div>
      {UploadModalNode}
    </div>
  );

  return <div className="flex-1 p-6 text-slate-500">Loading…</div>;
}