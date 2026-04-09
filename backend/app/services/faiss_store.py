from __future__ import annotations

from dataclasses import dataclass

import numpy as np


@dataclass
class FaissDocIndex:
    index: object
    ids: list[str]
    texts: list[str]
    vectors: np.ndarray | None = None


def build_index(vectors: np.ndarray, ids: list[str], texts: list[str]) -> FaissDocIndex:
    d = int(vectors.shape[1]) if vectors.ndim == 2 and vectors.shape[0] > 0 else 384
    try:
        import faiss  # type: ignore

        index = faiss.IndexFlatIP(d)
        if vectors.shape[0] > 0:
            index.add(vectors.astype("float32"))
        return FaissDocIndex(index=index, ids=ids, texts=texts, vectors=None)
    except Exception:
        # numpy fallback
        return FaissDocIndex(index=object(), ids=ids, texts=texts, vectors=vectors.astype("float32"))


def search(index: FaissDocIndex, query_vec: np.ndarray, k: int = 5) -> list[tuple[str, str, float]]:
    if query_vec.ndim == 1:
        query_vec = query_vec.reshape(1, -1)
    q = query_vec.astype("float32")

    # FAISS path
    try:
        ntotal = getattr(index.index, "ntotal", 0)
        if ntotal == 0:
            return []
        scores, idxs = index.index.search(q, k)  # type: ignore[attr-defined]
        out: list[tuple[str, str, float]] = []
        for j, i in enumerate(idxs[0]):
            if i == -1:
                continue
            out.append((index.ids[int(i)], index.texts[int(i)], float(scores[0][j])))
        return out
    except Exception:
        pass

    # numpy fallback (cosine/IP over normalized vectors)
    if index.vectors is None or index.vectors.shape[0] == 0:
        return []
    sims = (index.vectors @ q[0]).astype("float32")
    top = np.argsort(-sims)[:k]
    return [(index.ids[int(i)], index.texts[int(i)], float(sims[int(i)])) for i in top]

