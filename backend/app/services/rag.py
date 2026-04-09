from __future__ import annotations

from typing import Any

from app.services.embeddings import embed_texts
from app.services.faiss_store import build_index, search


def build_rag_index(chunks: list[dict[str, Any]]):
    ids = [c["chunk_id"] for c in chunks]
    texts = [c["text"] for c in chunks]
    vecs = embed_texts(texts)
    return build_index(vecs, ids=ids, texts=texts)


def retrieve(index, query: str, k: int = 5) -> list[str]:
    qv = embed_texts([query])
    hits = search(index, qv, k=k)
    return [t for _id, t, _score in hits]

