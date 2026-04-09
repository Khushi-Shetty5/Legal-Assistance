import React, { useMemo, useState } from "react";
import { Mail, FileText } from "lucide-react";
import type { ChatMessage, DocumentListItem } from "../types/domain";

interface SummarizeViewProps {
  chatMessages: ChatMessage[];
  selectedDocument: DocumentListItem | null;
  onGoChat: () => void;
  onLogActivity?: (action: string, status: string, detail: string) => Promise<void>;
}

export function SummarizeView({ chatMessages, selectedDocument, onGoChat, onLogActivity }: SummarizeViewProps) {
  const [senderEmail, setSenderEmail] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");

  const summary = useMemo(() => {
    const assistantMessages = chatMessages.filter((m) => m.role === "assistant").map((m) => m.content);
    if (assistantMessages.length === 0) {
      return "No chat summary available yet. Ask a few questions in Chat and come back here to generate an overall summary.";
    }
    return assistantMessages.slice(-3).join("\n\n").slice(0, 1800);
  }, [chatMessages]);

  const emailBody = `Hello,\n\nPlease find the legal analysis summary for ${
    selectedDocument?.name ?? "the selected document"
  }.\n\nOverall Summary:\n${summary}\n\nSender: ${senderEmail || "Not provided"}\n\nRegards,`;

  const draftEmail = () => {
    const subject = encodeURIComponent(`Document Summary: ${selectedDocument?.name ?? "Legal Analysis"}`);
    const body = encodeURIComponent(emailBody);
    const to = encodeURIComponent(recipientEmail.trim());
    void onLogActivity?.("email", "completed", `Email draft opened for ${selectedDocument?.name ?? "document"}`);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-5 h-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-slate-900">Overall Summary</h2>
          </div>
          <p className="text-sm text-slate-600 mb-3">
            Document: <span className="font-medium text-slate-900">{selectedDocument?.name ?? "No document selected"}</span>
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 whitespace-pre-line text-sm text-slate-700">
            {summary}
          </div>
          {chatMessages.length === 0 ? (
            <button onClick={onGoChat} className="mt-4 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700">
              Go to Chat and Generate Summary
            </button>
          ) : null}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Mail className="w-5 h-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-slate-900">Draft & Email</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-3 mb-4">
            <input
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="Your email (sender)"
              className="px-3 py-2 border border-slate-300 rounded-lg"
            />
            <input
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="Recipient email"
              className="px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <button
            onClick={draftEmail}
            disabled={!recipientEmail}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Open Mail App with Draft
          </button>
          <p className="text-xs text-slate-500 mt-2">
            For security reasons, browsers can open your mail client with a prefilled draft, but cannot silently send email.
          </p>
        </div>
      </div>
    </div>
  );
}
