"""Optional local sentence-embedding retrieval for KnowledgeDesk.

The sentence-transformers dependency is imported only when retrieval is called.
Document vectors are cached in-process by model name and the exact ordered text
corpus. The cache is intentionally process-local and is rebuilt after restart.
"""
from __future__ import annotations

from hashlib import sha256
from typing import Callable, Sequence

DEFAULT_MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
_DOCUMENT_EMBEDDING_CACHE: dict[tuple[str, str], list[list[float]]] = {}


def _encode_texts(texts: Sequence[str], model_name: str) -> list[list[float]]:
    """Encode text with the optional local sentence-transformers model."""
    try:
        from sentence_transformers import SentenceTransformer
    except ImportError as exc:
        raise ImportError(
            "Embedding retrieval requires the optional dependency. "
            "Install it with: pip install -r requirements-embeddings.txt"
        ) from exc

    # Keep the model instance in the module cache as well as document vectors.
    model = _MODEL_CACHE.get(model_name)
    if model is None:
        model = SentenceTransformer(model_name)
        _MODEL_CACHE[model_name] = model
    vectors = model.encode(list(texts), convert_to_numpy=True, show_progress_bar=False)
    return vectors.tolist()


_MODEL_CACHE: dict[str, object] = {}


def _cosine_similarity(left: Sequence[float], right: Sequence[float]) -> float:
    if len(left) != len(right):
        raise ValueError("Embedding vectors must have the same dimensions")
    dot = sum(float(a) * float(b) for a, b in zip(left, right))
    left_norm = sum(float(a) ** 2 for a in left) ** 0.5
    right_norm = sum(float(b) ** 2 for b in right) ** 0.5
    if not left_norm or not right_norm:
        return 0.0
    return dot / (left_norm * right_norm)


def _document_vectors(
    documents: list[dict],
    model_name: str,
    encode_fn: Callable[[Sequence[str], str], list[list[float]]],
) -> list[list[float]]:
    texts = [str(document["text"]) for document in documents]
    digest = sha256("\0".join(texts).encode("utf-8")).hexdigest()
    key = (model_name, digest)
    if key not in _DOCUMENT_EMBEDDING_CACHE:
        _DOCUMENT_EMBEDDING_CACHE[key] = encode_fn(texts, model_name)
    return _DOCUMENT_EMBEDDING_CACHE[key]


def retrieve_embedding(
    query: str,
    documents: list[dict],
    limit: int = 4,
    *,
    min_similarity: float,
) -> list[dict]:
    """Return chunks ranked by cosine similarity to a local sentence embedding.

    Scores are cosine similarities, not calibrated probabilities. Pass a low
    threshold (for example -1.0) to inspect the complete ranking during
    evaluation threshold selection.
    """
    if not query.strip() or not documents or limit <= 0:
        return []

    query_vector = _encode_texts([query], DEFAULT_MODEL_NAME)[0]
    document_vectors = _document_vectors(documents, DEFAULT_MODEL_NAME, _encode_texts)
    if len(document_vectors) != len(documents):
        raise ValueError("Embedding cache does not match the supplied documents")

    ranked = []
    for document, vector in zip(documents, document_vectors):
        score = _cosine_similarity(query_vector, vector)
        if score >= min_similarity:
            ranked.append({**document, "score": round(score, 6)})
    ranked.sort(key=lambda item: (-item["score"], item["source"], item["chunk_id"]))
    return ranked[:limit]
