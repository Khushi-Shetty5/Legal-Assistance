import cors from "cors";
import express from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { db } from "./db.js";
import { seedIfNeeded } from "./seed.js";

seedIfNeeded();

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

function mapDoc(row) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    contentType: row.content_type,
    uploadTime: row.upload_time,
    pages: row.pages,
    riskScore: row.risk_score,
    riskLevel: row.risk_level,
    riskyPageCount: row.risky_page_count,
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/documents", (_req, res) => {
  const rows = db.prepare("SELECT * FROM documents ORDER BY id ASC").all();
  res.json(rows.map(mapDoc));
});

app.get("/api/documents/:documentId/overview", (req, res) => {
  const row = db.prepare("SELECT * FROM documents WHERE id = ?").get(req.params.documentId);
  if (!row) return res.status(404).json({ message: "Document not found" });

  res.json({
    ...mapDoc(row),
    aiInsights: row.ai_insights,
    keyPoints: JSON.parse(row.key_points),
    riskDistribution: JSON.parse(row.risk_distribution),
    riskCategories: JSON.parse(row.risk_categories),
    quickHighlights: JSON.parse(row.quick_highlights),
    keywords: JSON.parse(row.keywords),
  });
});

app.get("/api/documents/:documentId/risks", (req, res) => {
  const { documentId } = req.params;
  const doc = db.prepare("SELECT * FROM documents WHERE id = ?").get(documentId);
  if (!doc) return res.status(404).json({ message: "Document not found" });

  const severity = req.query.severity ?? "all";
  const sort = req.query.sort ?? "severity";
  const rows = db.prepare("SELECT * FROM risky_pages WHERE document_id = ?").all(documentId);

  const filtered = rows.filter((r) => severity === "all" || r.severity === severity);
  const order = { critical: 0, high: 1, medium: 2, low: 3 };
  filtered.sort((a, b) => {
    if (sort === "page") return a.page_number - b.page_number;
    return order[a.severity] - order[b.severity];
  });

  res.json({
    document: mapDoc(doc),
    riskyPages: filtered.map((r) => ({
      pageNumber: r.page_number,
      summary: r.summary,
      risks: JSON.parse(r.risks),
      whyItMatters: r.why_it_matters,
      severity: r.severity,
      confidence: r.confidence,
    })),
  });
});

app.get("/api/documents/:documentId/pages/:pageNumber/clauses", (req, res) => {
  const { documentId, pageNumber } = req.params;
  const doc = db.prepare("SELECT * FROM documents WHERE id = ?").get(documentId);
  if (!doc) return res.status(404).json({ message: "Document not found" });

  const clauses = db
    .prepare("SELECT * FROM clauses WHERE document_id = ? AND page_number = ? ORDER BY id ASC")
    .all(documentId, Number(pageNumber));

  res.json({
    pageNumber: Number(pageNumber),
    totalPages: doc.pages,
    clauses: clauses.map((c) => ({
      id: c.id,
      title: c.title,
      explanation: c.explanation,
      whyItMatters: c.why_it_matters,
      severity: c.severity,
      highlightPosition: JSON.parse(c.highlight_position),
      boxPosition: c.box_position,
    })),
  });
});

function createUploadedDocument(name, type, contentType) {
  const id = randomUUID();
  const pages = Math.max(1, Math.floor(Math.random() * 10) + 1);
  const riskScore = Math.floor(Math.random() * 50) + 30;
  const riskLevel = riskScore > 70 ? "high" : riskScore > 40 ? "medium" : "low";
  const riskyPageCount = Math.min(pages, Math.max(1, Math.floor(pages / 2)));
  const nowLabel = "just now";
  const details = {
    aiInsights: `${name} was uploaded and analyzed. Review highlighted sections for negotiation.`,
    keyPoints: ["Document parsed successfully", "Risk scan generated", "Ready for review"],
    riskDistribution: [
      { name: "High", value: riskLevel === "high" ? 2 : 1, color: "#dc2626" },
      { name: "Medium", value: 2, color: "#f59e0b" },
      { name: "Low", value: 2, color: "#10b981" },
    ],
    riskCategories: [
      { category: "Financial", score: riskScore },
      { category: "Liability", score: Math.max(20, riskScore - 8) },
      { category: "Compliance", score: Math.max(20, riskScore - 12) },
    ],
    quickHighlights: {
      critical: ["Review liability allocations"],
      important: ["Check notice and renewal terms"],
    },
    keywords: [{ term: "Breach", meaning: "Failure to meet contractual obligations." }],
  };

  db.prepare(
    `INSERT INTO documents (
      id, name, type, content_type, upload_time, pages, risk_score, risk_level, risky_page_count,
      ai_insights, key_points, risk_distribution, risk_categories, quick_highlights, keywords
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    name,
    type,
    contentType,
    nowLabel,
    pages,
    riskScore,
    riskLevel,
    riskyPageCount,
    details.aiInsights,
    JSON.stringify(details.keyPoints),
    JSON.stringify(details.riskDistribution),
    JSON.stringify(details.riskCategories),
    JSON.stringify(details.quickHighlights),
    JSON.stringify(details.keywords),
  );

  db.prepare(
    "INSERT INTO risky_pages (document_id, page_number, summary, risks, why_it_matters, severity, confidence) VALUES (?, 1, ?, ?, ?, ?, ?)",
  ).run(
    id,
    "First-pass AI scan detected non-standard legal language.",
    JSON.stringify(["Potentially one-sided clause", "Ambiguous termination terms"]),
    "These terms can create hidden obligations if accepted without revisions.",
    riskLevel,
    80,
  );

  db.prepare(
    "INSERT INTO clauses (document_id, page_number, title, explanation, why_it_matters, severity, highlight_position, box_position) VALUES (?, 1, ?, ?, ?, ?, ?, ?)",
  ).run(
    id,
    "Potential Risk Clause",
    "This clause may impose obligations beyond standard market terms.",
    "Could increase legal and financial exposure.",
    riskLevel,
    JSON.stringify({ top: 220, left: 48, width: 520, height: 48 }),
    "top-right",
  );

  return mapDoc(
    db.prepare("SELECT * FROM documents WHERE id = ?").get(id),
  );
}

app.post("/api/uploads", upload.array("files"), (req, res) => {
  const files = req.files ?? [];
  const docs = files.map((file) => createUploadedDocument(file.originalname, "FILE", "Uploaded Document"));
  db.prepare("UPDATE credits SET remaining = MAX(0, remaining - ?), used_this_month = used_this_month + ? WHERE id = 1").run(
    docs.length * 5,
    docs.length * 5,
  );
  res.json({ documents: docs });
});

app.post("/api/uploads/url", (req, res) => {
  const url = String(req.body.url ?? "");
  if (!url) return res.status(400).json({ message: "URL is required" });
  const doc = createUploadedDocument(url, "URL", "Web Terms");
  db.prepare("UPDATE credits SET remaining = MAX(0, remaining - 3), used_this_month = used_this_month + 3 WHERE id = 1").run();
  res.json({ document: doc });
});

app.post("/api/uploads/demo", (_req, res) => {
  seedIfNeeded();
  const rows = db.prepare("SELECT * FROM documents ORDER BY id ASC").all();
  res.json({ documents: rows.map(mapDoc) });
});

app.post("/api/chat/sessions", (req, res) => {
  const id = randomUUID();
  db.prepare("INSERT INTO chat_sessions (id, document_id, created_at) VALUES (?, ?, ?)").run(
    id,
    req.body.documentId ?? null,
    new Date().toISOString(),
  );
  res.json({ sessionId: id });
});

app.get("/api/chat/sessions/:sessionId/messages", (req, res) => {
  const rows = db
    .prepare("SELECT role, content, created_at FROM chat_messages WHERE session_id = ? ORDER BY id ASC")
    .all(req.params.sessionId);
  res.json(rows.map((r) => ({ role: r.role, content: r.content, createdAt: r.created_at })));
});

app.post("/api/chat/sessions/:sessionId/messages", (req, res) => {
  const { sessionId } = req.params;
  const userMessage = String(req.body.message ?? "");
  if (!userMessage) return res.status(400).json({ message: "Message is required" });

  const now = new Date().toISOString();
  db.prepare("INSERT INTO chat_messages (session_id, role, content, created_at) VALUES (?, 'user', ?, ?)").run(
    sessionId,
    userMessage,
    now,
  );

  const answer = `AI review: ${userMessage}\n\nKey takeaway: review risk clauses, payment terms, and termination obligations before signing.`;
  db.prepare(
    "INSERT INTO chat_messages (session_id, role, content, created_at) VALUES (?, 'assistant', ?, ?)",
  ).run(sessionId, answer, new Date().toISOString());

  res.json({ answer });
});

app.get("/api/credits", (_req, res) => {
  const row = db.prepare("SELECT remaining, used_this_month, plan FROM credits WHERE id = 1").get();
  res.json({ remaining: row.remaining, usedThisMonth: row.used_this_month, plan: row.plan });
});

const port = 8787;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend running on http://localhost:${port}`);
});
