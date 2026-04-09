export type RiskSeverity = "critical" | "high" | "medium" | "low";

export interface DocumentListItem {
  id: string;
  name: string;
  type: string;
  contentType: string;
  uploadTime: string;
  pages: number;
  riskScore: number;
  riskLevel: "high" | "medium" | "low";
  riskyPageCount: number;
}

export interface DocumentOverview extends DocumentListItem {
  aiInsights: string;
  keyPoints: string[];
  riskDistribution: { name: string; value: number; color: string }[];
  riskCategories: { category: string; score: number }[];
  quickHighlights: { critical: string[]; important: string[] };
  keywords: { term: string; meaning: string }[];
}

export interface RiskyPage {
  pageNumber: number;
  summary: string;
  risks: string[];
  whyItMatters: string;
  severity: RiskSeverity;
  confidence: number;
}

export interface Clause {
  id: number;
  title: string;
  explanation: string;
  whyItMatters: string;
  severity: RiskSeverity;
  highlightPosition: { top: number; left: number; width: number; height: number };
  boxPosition: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}

export interface CreditsUsage {
  remaining: number;
  usedThisMonth: number;
  plan: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
}

export interface AgentActivity {
  timestamp: string;
  action: string;
  status: "started" | "completed" | "failed" | string;
  detail: string;
}
