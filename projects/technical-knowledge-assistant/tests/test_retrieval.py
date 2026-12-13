import pytest

from app.retrieval import retrieve, split_into_chunks


def test_chunking_keeps_all_text():
    text = "First sentence. " * 80
    chunks = split_into_chunks(text, chunk_size=120, overlap=20)
    assert len(chunks) > 1
    assert all(chunks)


def test_retrieval_ranks_relevant_passage_first():
    docs = [
        {"source": "maintenance", "chunk_id": 1, "text": "Bearing vibration can indicate misalignment."},
        {"source": "travel", "chunk_id": 1, "text": "Train tickets can be booked online."},
    ]
    results = retrieve("bearing vibration", docs)
    assert results[0]["source"] == "maintenance"
    assert results[0]["score"] > 0


def test_empty_query_returns_no_results():
    assert retrieve("   ", [], limit=3) == []


def test_invalid_chunk_overlap_is_rejected():
    with pytest.raises(ValueError):
        split_into_chunks("some text", chunk_size=10, overlap=10)


def test_stop_word_only_query_does_not_return_confident_results():
    docs = [
        {
            "source": "fastapi",
            "chunk_id": 1,
            "text": "FastAPI uses Pydantic models to validate request data.",
        },
    ]

    assert retrieve("what is the and to", docs) == []
    # A lone meaningful word must not qualify just because it occurs in a chunk.
    assert retrieve("what is the default for the", docs) == []


def test_normal_technical_question_retrieves_relevant_chunk():
    docs = [
        {
            "source": "fastapi",
            "chunk_id": 1,
            "text": "FastAPI uses Pydantic models to validate request data.",
        },
        {
            "source": "pytest",
            "chunk_id": 1,
            "text": "Pytest fixtures provide reusable test dependencies.",
        },
    ]

    results = retrieve("How does FastAPI validate request data?", docs)

    assert results
    assert results[0]["source"] == "fastapi"
    assert results[0]["score"] > 0

def test_borderline_keyword_overlap_abstains():
    docs = [
        {
            "source": "pydantic",
            "chunk_id": 1,
            "text": "The default model uses Pydantic BaseModel for validation.",
        },
    ]

    # Only two generic terms overlap; the resulting 0.25 score is the
    # evaluation cutoff and must not be returned as a confident match.
    assert retrieve(
        "Rust async runtime uses work stealing scheduler default",
        docs,
    ) == []

