import type {
  ChatMessage,
  Clause,
  CreditsUsage,
  DocumentListItem,
  DocumentOverview,
  RiskSeverity,
  RiskyPage,
  AgentActivity,
} from "../types/domain";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8787/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // Do not set Content-Type on GET/HEAD — it triggers an extra CORS preflight.
  const headers = new Headers(init?.headers ?? undefined);
  if (init?.body != null && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }
  return response.json();
}

export const api = {
  health: () => request<{ ok: boolean }>("/health"),
  getDocuments: () => request<DocumentListItem[]>("/documents"),
  getOverview: (documentId: string) => request<DocumentOverview>(`/documents/${documentId}/overview`),
  getRisks: (documentId: string, severity: RiskSeverity | "all", sort: "severity" | "page") =>
    request<{ document: DocumentListItem; riskyPages: RiskyPage[] }>(
      `/documents/${documentId}/risks?severity=${severity}&sort=${sort}`,
    ),
  getClauses: (documentId: string, page: number) =>
    request<{ pageNumber: number; totalPages: number; clauses: Clause[] }>(
      `/documents/${documentId}/pages/${page}/clauses`,
    ),
  uploadFiles: async (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const response = await fetch(`${API_BASE}/uploads`, { method: "POST", body: formData });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || "Upload failed");
    }
    return response.json() as Promise<{ documents: DocumentListItem[] }>;
  },
  uploadUrl: (url: string) =>
    request<{ document: DocumentListItem }>("/uploads/url", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),
  loadDemo: () => request<{ documents: DocumentListItem[] }>("/uploads/demo", { method: "POST" }),
  createChatSession: (documentId?: string) =>
    request<{ sessionId: string }>("/chat/sessions", {
      method: "POST",
      body: JSON.stringify({ documentId }),
    }),
  getChatMessages: (sessionId: string) =>
    request<ChatMessage[]>(`/chat/sessions/${sessionId}/messages`),
  sendChatMessage: (sessionId: string, message: string) =>
    request<{ answer: string }>(`/chat/sessions/${sessionId}/messages`, {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
  getCredits: () => request<CreditsUsage>("/credits"),
  getActivity: () => request<AgentActivity[]>("/activity"),
  addActivity: (action: string, status: string, detail: string) =>
    request<{ ok: boolean }>("/activity", {
      method: "POST",
      body: JSON.stringify({ action, status, detail }),
    }),
};
