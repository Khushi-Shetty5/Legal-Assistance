import React from "react";
import { X, Upload, Link2, FileText, Image, FileType, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { useRef, useState } from 'react';

interface UploadModalProps {
  onClose: () => void;
  onUploadFiles: (files: File[]) => Promise<void>;
  onUploadUrl: (url: string) => Promise<void>;
  onUseDemo: () => Promise<void>;
}

export function UploadModal({ onClose, onUploadFiles, onUploadUrl, onUseDemo }: UploadModalProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files ?? []);
    if (droppedFiles.length === 0) return;
    void (async () => {
      try {
        setError("");
        setIsBusy(true);
        await onUploadFiles(droppedFiles);
        onClose();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setIsBusy(false);
      }
    })();
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handlePasteURL = () => {
    const url = window.prompt('Paste document URL');
    if (!url) return;
    void (async () => {
      try {
        setError("");
        setIsBusy(true);
        await onUploadUrl(url);
        onClose();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setIsBusy(false);
      }
    })();
  };

  const handleDemoDocuments = () => {
    void (async () => {
      try {
        setError("");
        setIsBusy(true);
        await onUseDemo();
        onClose();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unable to load demo");
      } finally {
        setIsBusy(false);
      }
    })();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", duration: 0.3 }}
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-lg hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5 text-slate-600" />
        </button>

        <div className="p-10">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl mb-2 text-slate-900">Upload your legal documents</h2>
            <p className="text-slate-600">
              Analyze contracts, agreements, and legal documents with AI-powered risk assessment
            </p>
          </div>

          {/* Drag and drop zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-xl p-12 mb-6 transition-all cursor-pointer ${
              isDragging
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100'
            }`}
          >
            <div className="flex flex-col items-center text-center">
              <div className={`p-4 rounded-full mb-4 ${isDragging ? 'bg-blue-100' : 'bg-slate-200'}`}>
                <Upload className={`w-8 h-8 ${isDragging ? 'text-blue-600' : 'text-slate-600'}`} />
              </div>
              <p className="text-slate-900 mb-2">
                Drag and drop files here
              </p>
              <p className="text-sm text-slate-500">
                or click to browse from your computer
              </p>
            </div>
          </div>

          {/* Supported file types */}
          <div className="flex items-center justify-center gap-6 mb-8 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <FileType className="w-4 h-4" />
              <span>PDF</span>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>DOCX</span>
            </div>
            <div className="flex items-center gap-2">
              <Image className="w-4 h-4" />
              <span>Images</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              <span>Web links</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <button
              onClick={handleFileSelect}
            disabled={isBusy}
              className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Upload Files
            </button>
            <button
              onClick={handlePasteURL}
            disabled={isBusy}
              className="px-4 py-3 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
            >
              <Link2 className="w-4 h-4" />
              Paste URL
            </button>
            <button
              onClick={handleDemoDocuments}
            disabled={isBusy}
              className="px-4 py-3 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Use Demo
            </button>
          </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length === 0) return;
            void (async () => {
              try {
                setError("");
                setIsBusy(true);
                await onUploadFiles(files);
                onClose();
              } catch (e) {
                setError(e instanceof Error ? e.message : "Upload failed");
              } finally {
                setIsBusy(false);
              }
            })();
          }}
        />
        {error ? <p className="text-sm text-red-600 mb-3">{error}</p> : null}

          {/* Skip action */}
          <div className="text-center mb-6">
            <button
              onClick={onClose}
              className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
            >
              Skip for now
            </button>
          </div>

          {/* Legal note */}
          <div className="pt-6 border-t border-slate-200">
            <p className="text-xs text-slate-500 text-center">
              Documents are analyzed securely and privately. All summaries and risk assessments are for
              informational purposes only. Final legal review by a qualified attorney is recommended for
              binding agreements.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
