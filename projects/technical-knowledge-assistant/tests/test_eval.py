import json

from eval.run_eval import main


def test_eval_cli_runs_on_tiny_sample(tmp_path):
    corpus = tmp_path / "corpus"
    corpus.mkdir()
    (corpus / "guide.md").write_text(
        "[[A1]] Redis stores data in memory and supports persistence options. "
        "A Redis key can expire after a configured time-to-live. "
        "Redis is commonly used as a cache. "
        * 3,
        encoding="utf-8",
    )
    questions = {
        "questions": [
            {
                "id": "t1",
                "question": "How can a Redis key expire?",
                "expected_doc": "guide.md",
                "expected_passage_keyword": "time-to-live",
                "answerable": True,
            },
            {
                "id": "t2",
                "question": "Which database provides native graph traversal?",
                "expected_doc": "guide.md",
                "expected_passage_keyword": "",
                "answerable": False,
            },
        ]
    }
    questions_path = tmp_path / "questions.json"
    questions_path.write_text(json.dumps(questions), encoding="utf-8")
    output_path = tmp_path / "results.json"

    assert main([
        "--questions", str(questions_path),
        "--corpus-dir", str(corpus),
        "--output", str(output_path),
    ]) == 0

    result = json.loads(output_path.read_text(encoding="utf-8"))
    assert result["counts"]["total_questions"] == 2
    assert result["counts"]["answerable"] == 1
    assert result["counts"]["unanswerable"] == 1
    assert "top_1_hit_rate" in result["metrics"]
    assert "top_3_hit_rate" in result["metrics"]
