import React from "react";
import { FileText, Image, Globe, File, MoreVertical, AlertTriangle, CheckCircle, AlertCircle, Clock, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import type { DocumentListItem } from '../types/domain';

interface SourcesViewProps {
  onNewUpload: () => void;
  documents: DocumentListItem[];
  onSelectDocument: (documentId: string) => void;
  onCompareDocuments: () => void;
}
export function SourcesView({ onNewUpload, documents, onSelectDocument, onCompareDocuments }: SourcesViewProps) {
  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with compare toggle */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Uploaded Documents</h2>
            <p className="text-sm text-slate-500">Manage and analyze your legal documents</p>
          </div>
          <button onClick={onCompareDocuments} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
            Compare Documents
          </button>
        </div>

        {/* Document grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* New upload card */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={onNewUpload}
            className="p-6 bg-white border-2 border-dashed border-slate-300 rounded-xl hover:border-blue-400 hover:bg-blue-50/50 transition-all flex flex-col items-center justify-center gap-3 min-h-[240px]"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Plus className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-center">
              <p className="font-medium text-slate-900 mb-1">Upload New Document</p>
              <p className="text-sm text-slate-500">PDF, DOCX, images, or URLs</p>
            </div>
          </motion.button>

          {/* Document cards */}
          {documents.map((doc, index) => {
            const Icon = doc.type === 'PDF' ? FileText : doc.type === 'DOCX' ? File : doc.type === 'Image' ? Image : Globe;
            return (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="p-5 bg-white border border-slate-200 rounded-xl hover:shadow-lg transition-all cursor-pointer"
              onClick={() => onSelectDocument(doc.id)}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className={`p-2 rounded-lg ${
                  doc.type === 'PDF' ? 'bg-red-100' :
                  doc.type === 'DOCX' ? 'bg-blue-100' :
                  doc.type === 'Image' ? 'bg-purple-100' :
                  'bg-teal-100'
                }`}>
                  <Icon className={`w-5 h-5 ${
                    doc.type === 'PDF' ? 'text-red-600' :
                    doc.type === 'DOCX' ? 'text-blue-600' :
                    doc.type === 'Image' ? 'text-purple-600' :
                    'text-teal-600'
                  }`} />
                </div>
                <button className="p-1 hover:bg-slate-100 rounded transition-colors">
                  <MoreVertical className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              {/* Document name */}
              <h3 className="font-medium text-slate-900 mb-2 line-clamp-2 text-sm">
                {doc.name}
              </h3>

              {/* Content type badge */}
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">
                  {doc.contentType}
                </span>
                <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">
                  {doc.type}
                </span>
              </div>

              {/* Analytics */}
              <div className="flex items-center gap-4 mb-3 text-xs text-slate-500">
                <div className="flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  {doc.pages} pages
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {doc.uploadTime}
                </div>
              </div>

              {/* Risk score */}
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-600">Risk Score</span>
                  <div className="flex items-center gap-2">
                    {doc.riskLevel === 'low' && (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-xs font-semibold text-green-700">{doc.riskScore}%</span>
                      </>
                    )}
                    {doc.riskLevel === 'medium' && (
                      <>
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                        <span className="text-xs font-semibold text-amber-700">{doc.riskScore}%</span>
                      </>
                    )}
                    {doc.riskLevel === 'high' && (
                      <>
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                        <span className="text-xs font-semibold text-red-700">{doc.riskScore}%</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
            );
          })}
        </div>

        {/* Empty state instruction */}
        <div className="mt-8 p-8 bg-slate-50 border border-slate-200 rounded-xl text-center">
          <p className="text-slate-600 mb-2">Select a document to view detailed analysis</p>
          <p className="text-sm text-slate-500">or upload new documents to get started</p>
        </div>
      </div>
    </div>
  );
}
