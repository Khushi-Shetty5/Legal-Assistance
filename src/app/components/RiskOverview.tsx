import React from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  FileCheck,
  FileText,
  GitCompare,
  Info,
  Layers,
  MessageSquare,
  Shield,
  Upload,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import type { DocumentListItem, DocumentOverview, RiskyPage } from "../types/domain";

interface RiskOverviewProps {
  onNewUpload: () => void;
  onNavigate?: (target: 'riskDetail' | 'chat' | 'deepDive' | 'summarize' | 'credits') => void;
  overview: DocumentOverview | null;
  riskyPages: RiskyPage[];
  documents: DocumentListItem[];
  selectedDocId: string;
  onSelectDocument: (id: string) => void;
}

// ── Donut chart ────────────────────────────────────────────────────────────
interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

function DonutChart({ slices }: { slices: DonutSlice[] }) {
  const total = slices.reduce((s, d) => s + d.value, 0);
  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-xs text-slate-400">
        No data yet
      </div>
    );
  }

  const size = 160;
  const cx = size / 2;
  const cy = size / 2;
  const r = 58;
  const innerR = 34;

  // Build arc paths
  let cumulative = 0;
  const paths: { d: string; color: string; name: string; value: number }[] = [];

  for (const slice of slices) {
    if (slice.value === 0) continue;
    const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    cumulative += slice.value;
    const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;

    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const ix1 = cx + innerR * Math.cos(endAngle);
    const iy1 = cy + innerR * Math.sin(endAngle);
    const ix2 = cx + innerR * Math.cos(startAngle);
    const iy2 = cy + innerR * Math.sin(startAngle);
    const largeArc = slice.value / total > 0.5 ? 1 : 0;

    paths.push({
      d: `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2} ${iy2} Z`,
      color: slice.color,
      name: slice.name,
      value: slice.value,
    });
  }

  return (
    <div className="flex items-center gap-6">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
        {paths.map((p, i) => (
          <path key={i} d={p.d} fill={p.color} stroke="white" strokeWidth={2} />
        ))}
        {/* Centre label */}
        <text x={cx} y={cy - 6} textAnchor="middle" className="text-xs" fill="#334155" fontSize={11} fontWeight={600}>
          {total}
        </text>
        <text x={cx} y={cy + 8} textAnchor="middle" fill="#94a3b8" fontSize={9}>
          clauses
        </text>
      </svg>

      {/* Legend */}
      <div className="flex-1 space-y-2">
        {slices.map((s, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              <span className="text-slate-600">{s.name}</span>
            </div>
            <span className="font-semibold text-slate-800">
              {s.value}
              <span className="font-normal text-slate-400 ml-1">
                ({total > 0 ? Math.round((s.value / total) * 100) : 0}%)
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────
export function RiskOverview({ onNewUpload, onNavigate, overview, riskyPages, documents, selectedDocId, onSelectDocument }: RiskOverviewProps) {
  const riskLevel = overview?.riskLevel ?? "low";
  const riskColor = riskLevel === "high" ? "red" : riskLevel === "medium" ? "amber" : "green";
  const topRisks = riskyPages.slice(0, 10);
  const keywords = overview?.keywords ?? [];

  // Normalise riskDistribution into DonutSlice[]
  const donutSlices: DonutSlice[] = (overview?.riskDistribution ?? []).map((item) => ({
    name: item.name,
    value: typeof item.value === "number" ? item.value : Number(item.value) || 0,
    color: item.color ?? "#94a3b8",
  }));

  return (
    <div className="flex min-h-0 h-full w-full bg-slate-50">
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">Document Risk Overview</h1>
              <p className="text-sm text-slate-500">{overview?.name ?? "Select a document to start analysis"}</p>
            </div>
            <button
              onClick={onNewUpload}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Upload className="w-4 h-4" />
              New Upload
            </button>
          </div>

          {/* Document switcher */}
          <div className="flex gap-2 flex-wrap">
            {documents.map((doc) => (
              <button
                key={doc.id}
                onClick={() => onSelectDocument(doc.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all truncate max-w-[180px] ${
                  selectedDocId === doc.id
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
                title={doc.name}
              >
                {doc.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-7xl mx-auto">
            {/* Summary cards row */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 p-4 bg-white border border-slate-200 rounded-xl">
                <p className="text-xs text-slate-500 mb-1">Document Name</p>
                <p className="font-semibold text-slate-900 text-sm">{overview?.name ?? "-"}</p>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="p-4 bg-white border border-slate-200 rounded-xl">
                <p className="text-xs text-slate-500 mb-1">Document Type</p>
                <p className="font-semibold text-slate-900 text-sm">{overview?.type ?? "-"}</p>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="p-4 bg-white border border-slate-200 rounded-xl">
                <p className="text-xs text-slate-500 mb-1">File Type</p>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-red-600" />
                  <p className="font-semibold text-slate-900 text-sm">{overview?.contentType ?? "-"}</p>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="p-4 bg-white border border-slate-200 rounded-xl">
                <p className="text-xs text-slate-500 mb-1">Pages</p>
                <p className="font-semibold text-slate-900 text-sm">{overview?.pages ?? 0} pages</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className={`p-4 bg-gradient-to-br rounded-xl border-2 ${
                  riskColor === "red" ? "from-red-50 to-red-100 border-red-300" :
                  riskColor === "amber" ? "from-amber-50 to-amber-100 border-amber-300" :
                  "from-green-50 to-green-100 border-green-300"
                }`}
              >
                <p className="text-xs text-slate-600 mb-1">Risk Score</p>
                <div className="flex items-center gap-2">
                  {riskLevel === "high" && <AlertTriangle className="w-5 h-5 text-red-600" />}
                  {riskLevel === "medium" && <AlertCircle className="w-5 h-5 text-amber-600" />}
                  {riskLevel === "low" && <CheckCircle className="w-5 h-5 text-green-600" />}
                  <span className={`text-2xl font-bold ${riskColor === "red" ? "text-red-700" : riskColor === "amber" ? "text-amber-700" : "text-green-700"}`}>
                    {overview?.riskScore ?? 0}
                  </span>
                </div>
                <p className={`text-xs font-medium mt-1 ${riskColor === "red" ? "text-red-700" : riskColor === "amber" ? "text-amber-700" : "text-green-700"}`}>
                  {riskLevel.toUpperCase()} Risk
                </p>
              </motion.div>
            </div>

            {/* Two-column layout */}
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Left column */}
              <div className="lg:col-span-2 space-y-6">
                {/* AI Insights */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="p-6 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileCheck className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">AI Insights</h2>
                  </div>
                  <p className="text-slate-700 mb-4">{overview?.aiInsights ?? "No insights available yet."}</p>
                  <div className="space-y-3">
                    <h3 className="font-medium text-slate-900 text-sm">Key Points:</h3>
                    <ul className="space-y-2">
                      {(overview?.keyPoints ?? []).map((point, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
                          <ChevronRight className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>

                {/* Risk Breakdown */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="p-6 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <Shield className="w-5 h-5 text-red-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">Risk Breakdown</h2>
                  </div>
                  <div className="space-y-3">
                    {topRisks.map((risk, index) => (
                      <div key={index} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium text-slate-900 text-sm">Page {risk.pageNumber}</h3>
                              <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                                risk.severity === "critical" || risk.severity === "high" ? "bg-red-100 text-red-700" :
                                risk.severity === "medium" ? "bg-amber-100 text-amber-700" :
                                "bg-green-100 text-green-700"
                              }`}>
                                {risk.severity}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">{risk.summary}</p>
                          </div>
                          {(risk.severity === "critical" || risk.severity === "high") && <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />}
                          {risk.severity === "medium" && <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />}
                          {risk.severity === "low" && <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Keywords */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="p-6 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <FileText className="w-5 h-5 text-purple-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">Keywords & Meanings</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {keywords.map((item, index) => (
                      <div key={index} className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                        <p className="font-medium text-slate-900 text-sm mb-1">{item.term}</p>
                        <p className="text-xs text-slate-600">{item.meaning}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Right column */}
              <div className="space-y-6">
                {/* ── Risk Distribution with Donut Chart ── */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="p-6 bg-white border border-slate-200 rounded-xl"
                >
                  <h2 className="font-semibold text-slate-900 mb-4">Risk Distribution</h2>
                  <DonutChart slices={donutSlices} />
                  <p className="text-xs text-slate-400 mt-4">Based on live analysis from backend.</p>
                </motion.div>

                {/* Quick Highlights */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="p-6 bg-white border border-slate-200 rounded-xl">
                  <h2 className="font-semibold text-slate-900 mb-4">Quick Highlights</h2>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-red-600 mb-2">Critical Red Flags</p>
                      <ul className="space-y-2">
                        {(overview?.quickHighlights?.critical ?? []).map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                            <XCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-amber-600 mb-2">Important Concerns</p>
                      <ul className="space-y-2">
                        {(overview?.quickHighlights?.important ?? []).map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>

                {/* Analysis Note */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="p-6 bg-blue-50 border border-blue-200 rounded-xl">
                  <div className="flex gap-3">
                    <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-medium text-blue-900 mb-2 text-sm">Analysis Note</h3>
                      <p className="text-xs text-blue-700 leading-relaxed">
                        This is an AI-generated assistive summary. It is not legal advice. Always consult qualified legal counsel for final review and decision-making on contractual matters.
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Action buttons */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="grid md:grid-cols-2 gap-4 mt-6">
              <button onClick={() => onNavigate?.("riskDetail")} className="p-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl group">
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h3 className="font-semibold mb-1">Understand the risks better</h3>
                    <p className="text-sm text-blue-100">Deep dive into each risk factor</p>
                  </div>
                  <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
              <button onClick={() => onNavigate?.("deepDive")} className="p-6 bg-gradient-to-br from-teal-600 to-teal-700 text-white rounded-xl hover:from-teal-700 hover:to-teal-800 transition-all shadow-lg hover:shadow-xl group">
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h3 className="font-semibold mb-1">Explore specific sections</h3>
                    <p className="text-sm text-teal-100">Navigate clause by clause</p>
                  </div>
                  <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </motion.div>

            {/* Shortcuts */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-6 p-6 bg-white border border-slate-200 rounded-xl">
              <h3 className="font-medium text-slate-900 mb-4 text-sm">Related Actions</h3>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => onNavigate?.("chat")} className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors text-sm">
                  <MessageSquare className="w-4 h-4" />Open Chat
                </button>
                <button onClick={() => onNavigate?.("summarize")} className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors text-sm">
                  <GitCompare className="w-4 h-4" />Compare with Standards
                </button>
                <button onClick={() => onNavigate?.("deepDive")} className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors text-sm">
                  <Layers className="w-4 h-4" />Deep Dive Analysis
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}