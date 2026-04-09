import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import type { AgentActivity, ChatMessage, Clause, DocumentListItem, DocumentOverview, RiskSeverity, RiskyPage } from "../types/domain";

export function useAppStore() {
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>("");
  const [overview, setOverview] = useState<DocumentOverview | null>(null);
  const [riskyPages, setRiskyPages] = useState<RiskyPage[]>([]);
  const [clauses, setClauses] = useState<Clause[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [chatSessionId, setChatSessionId] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [activity, setActivity] = useState<AgentActivity[]>([]);
  const [credits, setCredits] = useState({ remaining: 0, usedThisMonth: 0, plan: "Starter" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const refreshDocuments = useCallback(async () => {
    const docs = await api.getDocuments();
    setDocuments(docs);
    if (!selectedDocId && docs.length > 0) setSelectedDocId(docs[0].id);
    return docs;
  }, [selectedDocId]);

  const refreshCredits = useCallback(async () => {
    const next = await api.getCredits();
    setCredits(next);
  }, []);

  const refreshActivity = useCallback(async () => {
    const logs = await api.getActivity();
    setActivity(logs);
  }, []);

  const refreshOverview = useCallback(async (documentId: string) => {
    const data = await api.getOverview(documentId);
    setOverview(data);
  }, []);

  const refreshRisks = useCallback(async (documentId: string, severity: RiskSeverity | "all", sort: "severity" | "page") => {
    const data = await api.getRisks(documentId, severity, sort);
    setRiskyPages(data.riskyPages);
  }, []);

  const refreshClauses = useCallback(async (documentId: string, page: number) => {
    const data = await api.getClauses(documentId, page);
    setClauses(data.clauses);
    setTotalPages(data.totalPages);
  }, []);

  const ensureChatSession = useCallback(async (documentId?: string) => {
    if (chatSessionId) return chatSessionId;
    const session = await api.createChatSession(documentId);
    setChatSessionId(session.sessionId);
    return session.sessionId;
  }, [chatSessionId]);

  const sendMessage = useCallback(async (content: string) => {
    const sessionId = await ensureChatSession(selectedDocId || undefined);
    const optimistic: ChatMessage = { role: "user", content };
    setChatMessages((prev) => [...prev, optimistic]);
    const { answer } = await api.sendChatMessage(sessionId, content);
    setChatMessages((prev) => [...prev, { role: "assistant", content: answer }]);
    await refreshActivity();
  }, [ensureChatSession, refreshActivity, selectedDocId]);

  const uploadFiles = useCallback(async (files: File[]) => {
    await api.addActivity("upload", "started", `Upload requested for ${files.length} file(s)`);
    await api.uploadFiles(files);
    await Promise.all([refreshDocuments(), refreshCredits(), refreshActivity()]);
  }, [refreshActivity, refreshCredits, refreshDocuments]);

  const uploadUrl = useCallback(async (url: string) => {
    await api.addActivity("upload_url", "started", "URL upload requested");
    await api.uploadUrl(url);
    await Promise.all([refreshDocuments(), refreshCredits(), refreshActivity()]);
  }, [refreshActivity, refreshCredits, refreshDocuments]);

  const loadDemo = useCallback(async () => {
    await api.loadDemo();
    await Promise.all([refreshDocuments(), refreshActivity()]);
  }, [refreshActivity, refreshDocuments]);

  const addActivity = useCallback(async (action: string, status: string, detail: string) => {
    await api.addActivity(action, status, detail);
    await refreshActivity();
  }, [refreshActivity]);

  /**
   * Remove a document from the local list only (no backend delete endpoint assumed).
   * If your API has a delete endpoint, replace the body with: await api.deleteDocument(id)
   */
  const deleteDocument = useCallback((id: string) => {
    setDocuments((prev) => {
      const next = prev.filter((d) => d.id !== id);
      // If we deleted the selected doc, select the first remaining one
      if (id === selectedDocId) {
        setSelectedDocId(next.length > 0 ? next[0].id : "");
        setOverview(null);
        setRiskyPages([]);
      }
      return next;
    });
  }, [selectedDocId]);

  useEffect(() => {
    const bootstrap = async () => {
      setLoading(true);
      setError("");
      try {
        await Promise.all([refreshDocuments(), refreshCredits(), refreshActivity()]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load app data");
      } finally {
        setLoading(false);
      }
    };
    void bootstrap();
  }, [refreshActivity, refreshCredits, refreshDocuments]);

  useEffect(() => {
    const t = window.setInterval(() => {
      void refreshActivity();
    }, 4000);
    return () => window.clearInterval(t);
  }, [refreshActivity]);

  useEffect(() => {
    if (!selectedDocId) return;
    void refreshOverview(selectedDocId);
    void refreshRisks(selectedDocId, "all", "severity");
  }, [refreshOverview, refreshRisks, selectedDocId]);

  const selectedDocument = useMemo(
    () => documents.find((doc) => doc.id === selectedDocId) ?? null,
    [documents, selectedDocId],
  );

  return {
    documents,
    selectedDocId,
    setSelectedDocId,
    selectedDocument,
    overview,
    riskyPages,
    clauses,
    totalPages,
    chatMessages,
    activity,
    credits,
    loading,
    error,
    refreshRisks,
    refreshClauses,
    sendMessage,
    uploadFiles,
    uploadUrl,
    loadDemo,
    addActivity,
    ensureChatSession,
    deleteDocument,
  };
}