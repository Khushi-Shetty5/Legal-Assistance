## MongoDB Schema (Collections)

### `users`

```json
{
  "user_id": "demo",
  "credits": 20,
  "free_trial": true
}
```

### `documents`

```json
{
  "doc_id": "uuid",
  "user_id": "demo",
  "type": "Agreement",
  "risk_score": 68,
  "risk_distribution": { "risk": 3, "important": 6, "safe": 10 },
  "summary": "Simple English summary…",
  "keywords": {
    "financial": ["payment", "fees"],
    "risk": ["indemnity", "penalty"],
    "obligation": ["confidentiality", "notice"]
  },
  "insights": ["...", "..."],
  "pages": ["page 1 text...", "page 2 text..."],
  "clauses": [
    {
      "clause_id": "uuid",
      "text": "Clause text…",
      "label": "risk",
      "risk_score": 80,
      "explanation": "Why this is risky…",
      "page": 2,
      "highlights": [{ "start": 120, "end": 132, "label": "risk" }]
    }
  ]
}
```

### `memory`

```json
{
  "user_id": "demo",
  "past_clauses": ["..."],
  "patterns": ["..."],
  "decisions": ["..."]
}
```

