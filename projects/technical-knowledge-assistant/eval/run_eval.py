"""Evaluate KnowledgeDesk retrieval against a small labelled corpus.

Run from this project directory:
    python eval/run_eval.py
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from app.retrieval import retrieve, split_into_chunks  # noqa: E402


def load_questions(path: Path) -> list[dict[str, Any]]:
    payload = json.loads(path.read_text(encoding="utf-8"))
    questions = payload["questions"] if isinstance(payload, dict) else payload
    required = {"id", "question", "expected_doc", "expected_passage_keyword", "answerable"}
    for item in questions:
        missing = required - item.keys()
        if missing:
            raise ValueError(f"Question {item.get('id', '<unknown>')} missing fields: {sorted(missing)}")
    return questions


def load_corpus(corpus_dir: Path) -> list[dict[str, Any]]:
    documents: list[dict[str, Any]] = []
    for path in sorted(corpus_dir.glob("*.md")):
        content = path.read_text(encoding="utf-8")
        for chunk_id, chunk in enumerate(split_into_chunks(content), start=1):
            documents.append({"source": path.name, "chunk_id": chunk_id, "text": chunk})
    return documents


def passage_hit(result: dict[str, Any], question: dict[str, Any]) -> bool:
    if result.get("source") != question["expected_doc"]:
        return False
    anchor = question["expected_passage_keyword"].strip().casefold()
    return bool(anchor) and anchor in result.get("text", "").casefold()


def evaluate(
    questions: list[dict[str, Any]],
    documents: list[dict[str, Any]],
    threshold: float = 0.25,
    retriever_name: str = "tf_keyword_overlap",
) -> dict[str, Any]:
    answerable = [q for q in questions if q["answerable"]]
    unanswerable = [q for q in questions if not q["answerable"]]
    answerable_rows = []
    unanswerable_rows = []

    for q in answerable:
        ranked = retrieve(q["question"], documents, limit=3)
        ranks = [i for i, item in enumerate(ranked, start=1) if passage_hit(item, q)]
        answerable_rows.append({
            "id": q["id"],
            "question": q["question"],
            "hit_at_1": 1 in ranks,
            "hit_at_3": bool(ranks),
            "best_rank": min(ranks) if ranks else None,
            "top_results": [
                {"source": r["source"], "chunk_id": r["chunk_id"], "score": r["score"]}
                for r in ranked
            ],
        })

    for q in unanswerable:
        ranked = retrieve(q["question"], documents, limit=3)
        top_score = ranked[0]["score"] if ranked else 0.0
        unanswerable_rows.append({
            "id": q["id"],
            "question": q["question"],
            "abstained": top_score < threshold,
            "top_score": top_score,
            "threshold": threshold,
            "top_result": (
                {"source": ranked[0]["source"], "chunk_id": ranked[0]["chunk_id"]}
                if ranked else None
            ),
        })

    total = len(answerable)
    abstain_total = len(unanswerable)
    return {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "retriever": retriever_name,
        "threshold": threshold,
        "counts": {
            "total_questions": len(questions),
            "answerable": total,
            "unanswerable": abstain_total,
        },
        "metrics": {
            "top_1_hit_rate": sum(r["hit_at_1"] for r in answerable_rows) / total if total else 0.0,
            "top_3_hit_rate": sum(r["hit_at_3"] for r in answerable_rows) / total if total else 0.0,
            "unanswerable_false_confidence_rate": (
                sum(not r["abstained"] for r in unanswerable_rows) / abstain_total
                if abstain_total else 0.0
            ),
            "unanswerable_abstain_rate": (
                sum(r["abstained"] for r in unanswerable_rows) / abstain_total
                if abstain_total else 0.0
            ),
        },
        "answerable_results": answerable_rows,
        "unanswerable_results": unanswerable_rows,
        "failed_questions": [
            {"id": r["id"], "question": r["question"], "failure": "expected passage not found in top 3"}
            for r in answerable_rows if not r["hit_at_3"]
        ] + [
            {"id": r["id"], "question": r["question"], "failure": "retriever returned a score at or above abstain threshold"}
            for r in unanswerable_rows if not r["abstained"]
        ],
    }


def print_report(result: dict[str, Any]) -> None:
    metrics = result["metrics"]
    print("\nKnowledgeDesk retrieval evaluation")
    print(f"Retriever: {result['retriever']} | Threshold: {result['threshold']:.3f}")
    print("+--------------------------------------+----------+")
    print("| Metric                               | Result   |")
    print("+--------------------------------------+----------+")
    print(f"| Top-1 hit rate (answerable)           | {metrics['top_1_hit_rate']:.1%}   |")
    print(f"| Top-3 hit rate (answerable)           | {metrics['top_3_hit_rate']:.1%}   |")
    print(f"| False confidence (unanswerable)       | {metrics['unanswerable_false_confidence_rate']:.1%}   |")
    print(f"| Correct abstention (unanswerable)     | {metrics['unanswerable_abstain_rate']:.1%}   |")
    print("+--------------------------------------+----------+")

    failures = result["failed_questions"]
    print("\nFailed questions:")
    if not failures:
        print("None")
    else:
        for item in failures:
            print(f"- [{item['id']}] {item['question']} — {item['failure']}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--questions", type=Path, default=PROJECT_ROOT / "eval/questions.json")
    parser.add_argument("--corpus-dir", type=Path, default=PROJECT_ROOT / "eval/corpus")
    parser.add_argument("--output", type=Path, default=PROJECT_ROOT / "eval/results.json")
    parser.add_argument("--abstain-threshold", type=float, default=0.25,
                        help="Top-result score at or above this value counts as false confidence for unanswerable questions.")
    parser.add_argument("--retriever-name", default="tf_keyword_overlap")
    args = parser.parse_args(argv)

    questions = load_questions(args.questions)
    documents = load_corpus(args.corpus_dir)
    if not documents:
        parser.error(f"No Markdown corpus files found in {args.corpus_dir}")
    result = evaluate(questions, documents, args.abstain_threshold, args.retriever_name)
    print_report(result)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(f"\nSaved results to {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
