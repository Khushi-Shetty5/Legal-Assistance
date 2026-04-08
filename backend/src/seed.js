import { db } from "./db.js";

const sampleDocs = [
  {
    id: "1",
    name: "Employment Agreement - Tech Corp",
    type: "PDF",
    contentType: "Employment Contract",
    uploadTime: "2 hours ago",
    pages: 3,
    riskScore: 72,
    riskLevel: "high",
    riskyPageCount: 3,
  },
  {
    id: "2",
    name: "SaaS Subscription Agreement",
    type: "DOCX",
    contentType: "Service Agreement",
    uploadTime: "1 day ago",
    pages: 2,
    riskScore: 58,
    riskLevel: "medium",
    riskyPageCount: 2,
  },
  {
    id: "3",
    name: "Commercial Lease - Office Space",
    type: "PDF",
    contentType: "Real Estate Lease",
    uploadTime: "3 days ago",
    pages: 2,
    riskScore: 45,
    riskLevel: "medium",
    riskyPageCount: 2,
  },
];

function createDocDetails(doc) {
  return {
    aiInsights: `${doc.name} includes standard legal language with several terms that may create asymmetric risk for the signer.`,
    keyPoints: [
      "Review termination and renewal language.",
      "Check liability and indemnity sections.",
      "Validate dispute resolution obligations.",
    ],
    riskDistribution: [
      { name: "High", value: doc.riskLevel === "high" ? 3 : 1, color: "#dc2626" },
      { name: "Medium", value: 4, color: "#f59e0b" },
      { name: "Low", value: 6, color: "#10b981" },
    ],
    riskCategories: [
      { category: "Financial", score: Math.min(90, doc.riskScore + 8) },
      { category: "Liability", score: Math.max(35, doc.riskScore - 5) },
      { category: "Termination", score: Math.max(30, doc.riskScore - 10) },
    ],
    quickHighlights: {
      critical: ["Potentially one-sided obligations", "Limited legal recourse"],
      important: ["Notice periods may be strict", "Fee escalation language present"],
    },
    keywords: [
      { term: "Indemnity", meaning: "Compensation for losses or damages." },
      { term: "Arbitration", meaning: "Private dispute resolution process." },
    ],
  };
}

function seedIfNeeded() {
  const count = db.prepare("SELECT COUNT(*) as count FROM documents").get().count;
  if (count > 0) return;

  const insertDoc = db.prepare(`
    INSERT INTO documents (
      id, name, type, content_type, upload_time, pages, risk_score, risk_level, risky_page_count,
      ai_insights, key_points, risk_distribution, risk_categories, quick_highlights, keywords
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertRiskyPage = db.prepare(`
    INSERT INTO risky_pages (
      document_id, page_number, summary, risks, why_it_matters, severity, confidence
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertClause = db.prepare(`
    INSERT INTO clauses (
      document_id, page_number, title, explanation, why_it_matters, severity, highlight_position, box_position
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tx = db.transaction(() => {
    for (const doc of sampleDocs) {
      const details = createDocDetails(doc);
      insertDoc.run(
        doc.id,
        doc.name,
        doc.type,
        doc.contentType,
        doc.uploadTime,
        doc.pages,
        doc.riskScore,
        doc.riskLevel,
        doc.riskyPageCount,
        details.aiInsights,
        JSON.stringify(details.keyPoints),
        JSON.stringify(details.riskDistribution),
        JSON.stringify(details.riskCategories),
        JSON.stringify(details.quickHighlights),
        JSON.stringify(details.keywords),
      );

      for (let p = 1; p <= doc.riskyPageCount; p += 1) {
        insertRiskyPage.run(
          doc.id,
          p,
          `Risk summary for page ${p}`,
          JSON.stringify([
            "Potential non-standard clause",
            "Risk allocation appears unfavorable",
          ]),
          "This may increase cost, legal exposure, or operational constraints.",
          p === 1 ? "high" : "medium",
          85 - p,
        );
      }

      insertClause.run(
        doc.id,
        1,
        "Extended Non-Compete Period",
        "Post-termination restrictions run longer than common standards.",
        "May limit job mobility and negotiation leverage.",
        "critical",
        JSON.stringify({ top: 148, left: 48, width: 520, height: 48 }),
        "top-left",
      );
    }
  });

  tx();
}

export { seedIfNeeded };
