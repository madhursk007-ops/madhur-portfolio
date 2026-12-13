"""Embedding retrieval tests use fake vectors; sentence-transformers is not needed."""
import pytest

from app import embedding_retrieval as embedding


@pytest.fixture(autouse=True)
def clear_embedding_caches():
    embedding._DOCUMENT_EMBEDDING_CACHE.clear()
    embedding._MODEL_CACHE.clear()
    yield
    embedding._DOCUMENT_EMBEDDING_CACHE.clear()
    embedding._MODEL_CACHE.clear()


def test_cosine_ranking_uses_fake_embedding_function(monkeypatch):
    vectors = {
        "query": [1.0, 0.0],
        "matching": [0.9, 0.1],
        "unrelated": [0.0, 1.0],
    }

    def fake_encode(texts, model_name):
        return [vectors[text] for text in texts]

    monkeypatch.setattr(embedding, "_encode_texts", fake_encode)
    docs = [
        {"source": "b.md", "chunk_id": 1, "text": "unrelated"},
        {"source": "a.md", "chunk_id": 1, "text": "matching"},
    ]

    results = embedding.retrieve_embedding(
        "query", docs, limit=2, min_similarity=-1.0
    )

    assert [item["text"] for item in results] == ["matching", "unrelated"]
    assert results[0]["score"] > results[1]["score"]


def test_similarity_threshold_filters_results(monkeypatch):
    vectors = {
        "query": [1.0, 0.0],
        "close": [0.8, 0.6],
        "far": [0.0, 1.0],
    }
    monkeypatch.setattr(
        embedding,
        "_encode_texts",
        lambda texts, model_name: [vectors[text] for text in texts],
    )
    docs = [
        {"source": "a.md", "chunk_id": 1, "text": "close"},
        {"source": "b.md", "chunk_id": 1, "text": "far"},
    ]

    results = embedding.retrieve_embedding(
        "query", docs, min_similarity=0.7
    )

    assert [item["text"] for item in results] == ["close"]


def test_document_embeddings_are_cached_between_queries(monkeypatch):
    vectors = {
        "first query": [1.0, 0.0],
        "second query": [0.0, 1.0],
        "document one": [1.0, 0.0],
        "document two": [0.0, 1.0],
    }
    calls = []

    def fake_encode(texts, model_name):
        calls.append(list(texts))
        return [vectors[text] for text in texts]

    monkeypatch.setattr(embedding, "_encode_texts", fake_encode)
    docs = [
        {"source": "a.md", "chunk_id": 1, "text": "document one"},
        {"source": "b.md", "chunk_id": 1, "text": "document two"},
    ]

    embedding.retrieve_embedding("first query", docs, min_similarity=-1.0)
    embedding.retrieve_embedding("second query", docs, min_similarity=-1.0)

    # One encode call per query, but the document texts are encoded only once.
    assert calls.count(["document one", "document two"]) == 1
    assert len(embedding._DOCUMENT_EMBEDDING_CACHE) == 1


def test_missing_optional_library_has_actionable_error(monkeypatch):
    def missing_library(texts, model_name):
        raise ImportError(
            "Embedding retrieval requires the optional dependency. "
            "Install it with: pip install -r requirements-embeddings.txt"
        )

    monkeypatch.setattr(embedding, "_encode_texts", missing_library)
    with pytest.raises(ImportError, match="requirements-embeddings.txt"):
        embedding.retrieve_embedding(
            "query", [{"source": "a.md", "chunk_id": 1, "text": "text"}],
            min_similarity=0.0,
        )
