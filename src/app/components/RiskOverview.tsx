import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Upload, FileText, AlertTriangle, Shield, DollarSign,
  FileCheck, TrendingUp, MessageSquare, GitCompare, Layers,
  CheckCircle, AlertCircle, XCircle, ChevronRight, Info
} from 'lucide-react';
import { Sidebar } from './Sidebar';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface RiskOverviewProps {
  onNewUpload: () => void;
  onNavigate?: (target: 'riskDetail' | 'chat' | 'deepDive' | 'summarize' | 'credits') => void;
  embedded?: boolean;
  uploadedCount?: number;
}

const riskDistributionData = [
  { name: 'High', value: 3, color: '#dc2626' },
  { name: 'Medium', value: 5, color: '#f59e0b' },
  { name: 'Low', value: 8, color: '#10b981' },
];

const riskCategoryData = [
  { category: 'Financial', score: 82 },
  { category: 'Liability', score: 68 },
  { category: 'Termination', score: 55 },
  { category: 'Obligations', score: 45 },
  { category: 'Compliance', score: 38 },
];

export function RiskOverview({ onNewUpload, onNavigate, embedded = false, uploadedCount }: RiskOverviewProps) {
  const [activeDocument, setActiveDocument] = useState(1);

  const documents = [
    { id: 1, name: 'Document 1', fullName: 'Commercial Lease Agreement 2024.pdf', pages: 42, riskScore: 65 },
    { id: 2, name: 'Document 2', fullName: 'Master Services Agreement.docx', pages: 18, riskScore: 28 },
    { id: 3, name: 'Document 3', fullName: 'Vendor Contract Scan.jpg', pages: 5, riskScore: 82 },
  ];

  const currentDoc = documents.find(d => d.id === activeDocument) || documents[0];
  const riskLevel = currentDoc.riskScore > 70 ? 'High' : currentDoc.riskScore > 40 ? 'Medium' : 'Low';
  const riskColor = riskLevel === 'High' ? 'red' : riskLevel === 'Medium' ? 'amber' : 'green';

  const risks = [
    { title: 'Auto-renewal clause', severity: 'high', description: 'Contract automatically renews without notice period' },
    { title: 'Penalty charges', severity: 'high', description: 'Late payment penalty of 3% per month identified' },
    { title: 'Liability cap missing', severity: 'high', description: 'No upper limit on liability exposure' },
    { title: 'Long termination notice', severity: 'medium', description: '90-day notice required for termination' },
    { title: 'Indemnity obligations', severity: 'medium', description: 'Broad indemnification requirements present' },
    { title: 'Jurisdiction clause', severity: 'medium', description: 'Disputes must be resolved in foreign jurisdiction' },
    { title: 'Rate escalation', severity: 'medium', description: 'Annual 5% price increase clause' },
    { title: 'Insurance requirements', severity: 'medium', description: 'Specific insurance coverage mandated' },
    { title: 'Payment terms', severity: 'low', description: 'Net 30 payment terms with standard conditions' },
    { title: 'Confidentiality', severity: 'low', description: 'Standard mutual confidentiality provisions' },
  ];

  const keywords = [
    { term: 'Force Majeure', meaning: 'Unforeseeable circumstances that prevent fulfilling contract' },
    { term: 'Indemnify', meaning: 'Compensate for harm or loss' },
    { term: 'Liquidated Damages', meaning: 'Predetermined amount paid if contract is breached' },
    { term: 'Severability', meaning: 'If one part is invalid, rest of contract remains valid' },
    { term: 'Warranty', meaning: 'Guarantee or assurance about the state of something' },
    { term: 'Liability Cap', meaning: 'Maximum amount one party can be held responsible for' },
  ];

  return (
    <div className="flex h-full bg-slate-50">
      {!embedded && (
        <Sidebar
          activeLabel="Dashboard"
          onNavigate={(label) => {
            if (label === 'Risk in Detail') onNavigate?.('riskDetail');
            if (label === 'Chat') onNavigate?.('chat');
            if (label === 'Deep Dive') onNavigate?.('deepDive');
            if (label === 'Summarize') onNavigate?.('summarize');
            if (label === 'Credits / Usage') onNavigate?.('credits');
          }}
        />
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">Document Risk Overview</h1>
              <p className="text-sm text-slate-500">Workspace: Legal Documents Q2 2024</p>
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
          <div className="flex gap-3">
            {documents.slice(0, Math.max(1, Math.min(4, uploadedCount ?? documents.length))).map((doc) => (
              <button
                key={doc.id}
                onClick={() => setActiveDocument(doc.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  activeDocument === doc.id
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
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
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="lg:col-span-2 p-4 bg-white border border-slate-200 rounded-xl"
              >
                <p className="text-xs text-slate-500 mb-1">Document Name</p>
                <p className="font-semibold text-slate-900 text-sm">{currentDoc.fullName}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="p-4 bg-white border border-slate-200 rounded-xl"
              >
                <p className="text-xs text-slate-500 mb-1">Document Type</p>
                <p className="font-semibold text-slate-900 text-sm">Lease Agreement</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="p-4 bg-white border border-slate-200 rounded-xl"
              >
                <p className="text-xs text-slate-500 mb-1">File Type</p>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-red-600" />
                  <p className="font-semibold text-slate-900 text-sm">PDF</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="p-4 bg-white border border-slate-200 rounded-xl"
              >
                <p className="text-xs text-slate-500 mb-1">Pages</p>
                <p className="font-semibold text-slate-900 text-sm">{currentDoc.pages} pages</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className={`p-4 bg-gradient-to-br rounded-xl border-2 ${
                  riskColor === 'red' ? 'from-red-50 to-red-100 border-red-300' :
                  riskColor === 'amber' ? 'from-amber-50 to-amber-100 border-amber-300' :
                  'from-green-50 to-green-100 border-green-300'
                }`}
              >
                <p className="text-xs text-slate-600 mb-1">Risk Score</p>
                <div className="flex items-center gap-2">
                  {riskLevel === 'High' && <AlertTriangle className="w-5 h-5 text-red-600" />}
                  {riskLevel === 'Medium' && <AlertCircle className="w-5 h-5 text-amber-600" />}
                  {riskLevel === 'Low' && <CheckCircle className="w-5 h-5 text-green-600" />}
                  <span className={`text-2xl font-bold ${
                    riskColor === 'red' ? 'text-red-700' :
                    riskColor === 'amber' ? 'text-amber-700' :
                    'text-green-700'
                  }`}>
                    {currentDoc.riskScore}
                  </span>
                </div>
                <p className={`text-xs font-medium mt-1 ${
                  riskColor === 'red' ? 'text-red-700' :
                  riskColor === 'amber' ? 'text-amber-700' :
                  'text-green-700'
                }`}>
                  {riskLevel} Risk
                </p>
              </motion.div>
            </div>

            {/* Two-column layout */}
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Left column - larger */}
              <div className="lg:col-span-2 space-y-6">
                {/* AI Insights */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="p-6 bg-white border border-slate-200 rounded-xl"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileCheck className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">AI Insights</h2>
                  </div>
                  <p className="text-slate-700 mb-4">
                    This is a commercial lease agreement for office space with a 5-year term and automatic renewal provisions. The document contains standard commercial lease clauses with some elevated risk factors in financial penalties and termination conditions.
                  </p>
                  <div className="space-y-3">
                    <h3 className="font-medium text-slate-900 text-sm">Key Points:</h3>
                    <ul className="space-y-2">
                      {[
                        'Monthly rent of $15,000 with 5% annual escalation',
                        'Security deposit of 3 months rent required',
                        'Tenant responsible for all utilities and maintenance',
                        'Automatic renewal unless 90-day notice provided',
                        '3-month penalty for early termination',
                        'Landlord holds broad indemnification rights'
                      ].map((point, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
                          <ChevronRight className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>

                {/* Risk Breakdown */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="p-6 bg-white border border-slate-200 rounded-xl"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <Shield className="w-5 h-5 text-red-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">Risk Breakdown</h2>
                  </div>
                  <div className="space-y-3">
                    {risks.map((risk, index) => (
                      <div
                        key={index}
                        className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium text-slate-900 text-sm">{risk.title}</h3>
                              <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                                risk.severity === 'high' ? 'bg-red-100 text-red-700' :
                                risk.severity === 'medium' ? 'bg-amber-100 text-amber-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {risk.severity}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">{risk.description}</p>
                          </div>
                          {risk.severity === 'high' && <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />}
                          {risk.severity === 'medium' && <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />}
                          {risk.severity === 'low' && <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Keywords & Meanings */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="p-6 bg-white border border-slate-200 rounded-xl"
                >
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

              {/* Right column - smaller */}
              <div className="space-y-6">
                {/* Risk Analytics */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="p-6 bg-white border border-slate-200 rounded-xl"
                >
                  <h2 className="font-semibold text-slate-900 mb-4">Risk Distribution</h2>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={riskDistributionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {riskDistributionData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 space-y-2">
                    {riskDistributionData.map((item, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                          <span className="text-slate-600">{item.name} Risk</span>
                        </div>
                        <span className="font-medium text-slate-900">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Quick Highlights */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="p-6 bg-white border border-slate-200 rounded-xl"
                >
                  <h2 className="font-semibold text-slate-900 mb-4">Quick Highlights</h2>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-red-600 mb-2">Critical Red Flags</p>
                      <ul className="space-y-2">
                        <li className="flex items-start gap-2 text-sm text-slate-700">
                          <XCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                          <span>Auto-renewal without notice</span>
                        </li>
                        <li className="flex items-start gap-2 text-sm text-slate-700">
                          <XCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                          <span>High penalty charges</span>
                        </li>
                        <li className="flex items-start gap-2 text-sm text-slate-700">
                          <XCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                          <span>Missing liability cap</span>
                        </li>
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-amber-600 mb-2">Important Concerns</p>
                      <ul className="space-y-2">
                        <li className="flex items-start gap-2 text-sm text-slate-700">
                          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                          <span>Long notice period</span>
                        </li>
                        <li className="flex items-start gap-2 text-sm text-slate-700">
                          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                          <span>Annual rate increase</span>
                        </li>
                        <li className="flex items-start gap-2 text-sm text-slate-700">
                          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                          <span>Broad indemnity terms</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </motion.div>

                {/* Confidence Note */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="p-6 bg-blue-50 border border-blue-200 rounded-xl"
                >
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
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="grid md:grid-cols-2 gap-4 mt-6"
            >
              <button onClick={() => onNavigate?.('riskDetail')} className="p-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl group">
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h3 className="font-semibold mb-1">Understand the risks better</h3>
                    <p className="text-sm text-blue-100">Deep dive into each risk factor</p>
                  </div>
                  <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              <button onClick={() => onNavigate?.('deepDive')} className="p-6 bg-gradient-to-br from-teal-600 to-teal-700 text-white rounded-xl hover:from-teal-700 hover:to-teal-800 transition-all shadow-lg hover:shadow-xl group">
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
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-6 p-6 bg-white border border-slate-200 rounded-xl"
            >
              <h3 className="font-medium text-slate-900 mb-4 text-sm">Related Actions</h3>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => onNavigate?.('chat')} className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">
                  <MessageSquare className="w-4 h-4" />
                  Open Chat for this document
                </button>
                <button onClick={() => onNavigate?.('summarize')} className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">
                  <GitCompare className="w-4 h-4" />
                  Compare with Standards
                </button>
                <button onClick={() => onNavigate?.('deepDive')} className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">
                  <Layers className="w-4 h-4" />
                  Deep Dive Analysis
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
