from __future__ import annotations

from functools import lru_cache

import numpy as np


@lru_cache(maxsize=1)
def _model():
    try:
        from sentence_transformers import SentenceTransformer  # type: ignore

        return SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    except Exception:
        return None


def embed_texts(texts: list[str]) -> np.ndarray:
    if not texts:
        return np.zeros((0, 384), dtype="float32")
    model = _model()
    if model is not None:
        vecs = model.encode(texts, normalize_embeddings=True)
        return np.asarray(vecs, dtype="float32")

    # Lightweight fallback embedder (hashing trick) so app runs even without ST/FAISS wheels.
    dim = 384
    out = np.zeros((len(texts), dim), dtype="float32")
    for i, t in enumerate(texts):
        for tok in t.lower().split():
            h = hash(tok) % dim
            out[i, h] += 1.0
        # normalize
        n = np.linalg.norm(out[i]) or 1.0
        out[i] /= n
    return out

