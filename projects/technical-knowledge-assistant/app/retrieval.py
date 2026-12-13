"""Small, dependency-light retrieval layer for a document Q&A demo."""
import re
from collections import Counter

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for",
    "from", "how", "i", "in", "is", "it", "of", "on", "or",
    "that", "the", "this", "to", "was", "what", "when",
    "where", "which", "who", "why", "with",
}

MIN_MATCHED_TERMS = 2
MIN_RELEVANCE_SCORE = 0.25


def split_into_chunks(text: str, chunk_size: int = 700, overlap: int = 100) -> list[str]:
    text = " ".join(text.split())
    if not text:
        return []
    if chunk_size <= overlap:
        raise ValueError("chunk_size must be greater than overlap")
    chunks = []
    start = 0
    while start < len(text):
        end = min(start + chunk_size, len(text))
        # Prefer a sentence boundary when it is reasonably close.
        boundary = text.rfind(". ", start, end)
        if boundary > start + chunk_size // 2 and end < len(text):
            end = boundary + 1
        chunks.append(text[start:end].strip())
        if end >= len(text):
            break
        start = max(end - overlap, start + 1)
    return chunks


def _tokens(text: str) -> list[str]:
    return re.findall(r"[a-zA-Z0-9_]+", text.lower())


def retrieve(query: str, documents: list[dict], limit: int = 4) -> list[dict]:
    """Rank chunks using transparent TF-style lexical overlap.

    This baseline is intentionally simple and inspectable. It can later be
    compared with vector or hybrid retrieval on a labelled evaluation set.
    """
    query_terms = Counter(
        term for term in _tokens(query)
        if term not in STOP_WORDS
    )
    if not query_terms:
        return []

    ranked = []
    for doc in documents:
        terms = Counter(_tokens(doc["text"]))
        matched_terms = {
            term for term in query_terms
            if terms[term] > 0
        }
        overlap = sum(
            min(count, terms[term])
            for term, count in query_terms.items()
        )
        score = overlap / sum(query_terms.values())
        if (
            len(matched_terms) >= MIN_MATCHED_TERMS
            and score > MIN_RELEVANCE_SCORE
        ):
            ranked.append({**doc, "score": round(score, 4)})
    ranked.sort(key=lambda item: (-item["score"], item["source"], item["chunk_id"]))
    return ranked[:limit]
