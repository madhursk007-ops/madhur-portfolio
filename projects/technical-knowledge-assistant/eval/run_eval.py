"""Compare KnowledgeDesk keyword, local embedding, and RRF retrieval.

Run from this project directory:
    python eval/run_eval.py --retriever all

The embedding dependency is optional. Install requirements-embeddings.txt to
run embedding or hybrid modes. Main-set thresholds are tuned once and then
held fixed for the stress set.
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

KEYWORD_THRESHOLD = 0.25
RRF_K = 60
DEFAULT_STRESS_QUESTIONS = PROJECT_ROOT / "eval/stress_questions.json"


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


def _keyword_ranked(query: str, documents: list[dict]) -> list[dict]:
    return retrieve(query, documents, limit=max(1, len(documents)))


def _embedding_ranked(query: str, documents: list[dict]) -> list[dict]:
    try:
        from app.embedding_retrieval import retrieve_embedding
    except ImportError as exc:
        raise ImportError(
            "Embedding/hybrid evaluation needs the optional local model dependency. "
            "Run: pip install -r requirements-embeddings.txt"
        ) from exc
    return retrieve_embedding(
        query, documents, limit=max(1, len(documents)), min_similarity=-1.0
    )


def _hybrid_ranked(query: str, documents: list[dict]) -> list[dict]:
    keyword = _keyword_ranked(query, documents)
    embedding = _embedding_ranked(query, documents)
    fused: dict[tuple[str, int, str], dict[str, Any]] = {}
    for ranking in (keyword, embedding):
        for rank, item in enumerate(ranking, start=1):
            key = (item["source"], item["chunk_id"], item["text"])
            if key not in fused:
                fused[key] = {**item, "score": 0.0}
            fused[key]["score"] += 1.0 / (RRF_K + rank)
    results = list(fused.values())
    results.sort(key=lambda item: (-item["score"], item["source"], item["chunk_id"]))
    return results


def _ranked_for(name: str, query: str, documents: list[dict]) -> list[dict]:
    if name == "keyword":
        return _keyword_ranked(query, documents)
    if name == "embedding":
        return _embedding_ranked(query, documents)
    if name == "hybrid":
        return _hybrid_ranked(query, documents)
    raise ValueError(f"Unknown retriever: {name}")


def _question_scores(
    questions: list[dict[str, Any]],
    documents: list[dict],
    retriever_name: str,
) -> list[dict[str, Any]]:
    rows = []
    for question in questions:
        ranked = _ranked_for(retriever_name, question["question"], documents)
        rows.append({"question": question, "ranked": ranked})
    return rows


def _select_threshold(
    questions: list[dict[str, Any]],
    scored_rows: list[dict[str, Any]],
) -> float:
    """Minimize main-set abstention classification errors; ties prefer caution."""
    scores = [
        float(row["ranked"][0]["score"]) if row["ranked"] else 0.0
        for row in scored_rows
    ]
    if not scores:
        return 0.0
    unique = sorted(set(scores))
    candidates = {unique[0] - 1e-9, unique[-1] + 1e-9}
    candidates.update(unique)
    candidates.update((left + right) / 2 for left, right in zip(unique, unique[1:]))

    n_answerable = sum(bool(question["answerable"]) for question in questions)
    n_unanswerable = len(questions) - n_answerable
    best_threshold = unique[0]
    best_error = float("inf")
    for threshold in candidates:
        wrong_abstentions = 0
        false_confidences = 0
        for question, score in zip(questions, scores):
            abstained = score < threshold
            if question["answerable"] and abstained:
                wrong_abstentions += 1
            elif not question["answerable"] and not abstained:
                false_confidences += 1
        # Balanced error gives answerable and unanswerable classes equal weight,
        # even though the main set contains many more answerable questions.
        error = (
            (wrong_abstentions / n_answerable if n_answerable else 0.0)
            + (false_confidences / n_unanswerable if n_unanswerable else 0.0)
        )
        if error < best_error or (error == best_error and threshold > best_threshold):
            best_error = error
            best_threshold = threshold
    return float(best_threshold)


def _metrics(
    questions: list[dict[str, Any]],
    scored_rows: list[dict[str, Any]],
    threshold: float,
) -> dict[str, Any]:
    answerable = []
    unanswerable = []
    for row in scored_rows:
        question = row["question"]
        ranked = row["ranked"]
        top_score = float(ranked[0]["score"]) if ranked else 0.0
        abstained = not ranked or top_score < threshold
        if question["answerable"]:
            ranks = [
                rank for rank, result in enumerate(ranked, start=1)
                if passage_hit(result, question)
            ]
            answerable.append({
                "hit_at_1": 1 in ranks,
                "hit_at_3": any(rank <= 3 for rank in ranks),
                "wrongly_abstained": abstained,
            })
        else:
            unanswerable.append({"false_confidence": not abstained})

    n_answerable = len(answerable)
    n_unanswerable = len(unanswerable)
    top1 = sum(item["hit_at_1"] for item in answerable)
    top3 = sum(item["hit_at_3"] for item in answerable)
    wrong_abstained = sum(item["wrongly_abstained"] for item in answerable)
    false_confidence = sum(item["false_confidence"] for item in unanswerable)
    return {
        "threshold": threshold,
        "counts": {
            "answerable": n_answerable,
            "unanswerable": n_unanswerable,
            "top_1": top1,
            "top_3": top3,
            "wrongly_abstained": wrong_abstained,
            "false_confidence": false_confidence,
        },
        "metrics": {
            "top_1_hit_rate": top1 / n_answerable if n_answerable else 0.0,
            "top_3_hit_rate": top3 / n_answerable if n_answerable else 0.0,
            "wrongly_abstained_rate": wrong_abstained / n_answerable if n_answerable else 0.0,
            "false_confidence_rate": false_confidence / n_unanswerable if n_unanswerable else 0.0,
        },
    }


def evaluate_set(
    questions: list[dict[str, Any]],
    documents: list[dict],
    retriever_name: str,
    threshold: float,
) -> dict[str, Any]:
    rows = _question_scores(questions, documents, retriever_name)
    return _metrics(questions, rows, threshold)


def _format_cell(count: int, total: int, rate: float) -> str:
    return f"{count}/{total} ({rate:.1%})"


def print_comparison(report: dict[str, Any]) -> None:
    print("\nKnowledgeDesk retrieval comparison")
    print("Thresholds: keyword fixed at 0.25; embedding and hybrid selected on main only.")
    headers = ("Set / retriever", "Top-1", "Top-3", "Wrong abstain", "False confidence")
    print("| " + " | ".join(headers) + " |")
    print("|" + "|".join(["---"] * len(headers)) + "|")
    for set_name in ("main", "stress"):
        set_report = report["sets"].get(set_name)
        if set_report is None:
            print(f"| {set_name} | unavailable | — | — | — |")
            continue
        for retriever_name in ("keyword", "embedding", "hybrid"):
            result = set_report.get(retriever_name)
            if result is None:
                print(f"| {set_name} / {retriever_name} | unavailable | — | — | — |")
                continue
            counts = result["counts"]
            metrics = result["metrics"]
            print("| " + " | ".join([
                f"{set_name} / {retriever_name}",
                _format_cell(counts["top_1"], counts["answerable"], metrics["top_1_hit_rate"]),
                _format_cell(counts["top_3"], counts["answerable"], metrics["top_3_hit_rate"]),
                _format_cell(counts["wrongly_abstained"], counts["answerable"], metrics["wrongly_abstained_rate"]),
                _format_cell(counts["false_confidence"], counts["unanswerable"], metrics["false_confidence_rate"]),
            ]) + " |")
    if report.get("stress_note"):
        print("\nStress set: " + report["stress_note"])


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--questions", type=Path, default=PROJECT_ROOT / "eval/questions.json")
    parser.add_argument("--stress-questions", type=Path, default=DEFAULT_STRESS_QUESTIONS)
    parser.add_argument("--corpus-dir", type=Path, default=PROJECT_ROOT / "eval/corpus")
    parser.add_argument("--output", type=Path, default=PROJECT_ROOT / "eval/results.json")
    parser.add_argument(
        "--retriever", choices=("keyword", "embedding", "hybrid", "all"),
        default="keyword",
        help="Use 'all' for a side-by-side comparison; embedding modes need requirements-embeddings.txt.",
    )
    args = parser.parse_args(argv)

    main_questions = load_questions(args.questions)
    documents = load_corpus(args.corpus_dir)
    if not documents:
        parser.error(f"No Markdown corpus files found in {args.corpus_dir}")

    names = ("keyword", "embedding", "hybrid") if args.retriever == "all" else (args.retriever,)
    main_rows = {name: _question_scores(main_questions, documents, name) for name in names}

    thresholds: dict[str, float] = {}
    for name in names:
        if name == "keyword":
            thresholds[name] = KEYWORD_THRESHOLD
        else:
            thresholds[name] = _select_threshold(
                main_questions, main_rows[name]
            )

    report: dict[str, Any] = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "threshold_policy": (
            "Keyword uses the existing fixed 0.25 cutoff. Embedding and hybrid "
            "thresholds minimize main-set abstention classification errors and "
            "are frozen before stress-set evaluation."
        ),
        "retrievers": list(names),
        "thresholds": thresholds,
        "sets": {
            "main": {
                name: _metrics(main_questions, main_rows[name], thresholds[name])
                for name in names
            }
        },
    }

    if args.stress_questions.exists():
        stress_questions = load_questions(args.stress_questions)
        report["sets"]["stress"] = {
            name: evaluate_set(stress_questions, documents, name, thresholds[name])
            for name in names
        }
    else:
        report["sets"]["stress"] = None
        report["stress_note"] = (
            f"{args.stress_questions} was not found. No stress-set metrics were "
            "fabricated; add the labelled 16-answerable/16-unanswerable file and rerun."
        )

    # Always include slots for the three comparison systems in the console report.
    for set_name in ("main", "stress"):
        values = report["sets"].get(set_name)
        if values is not None:
            report["sets"][set_name] = {
                name: values.get(name) for name in ("keyword", "embedding", "hybrid")
            }

    # Preserve the previous single-keyword JSON fields for existing consumers/tests.
    if names == ("keyword",):
        legacy = report["sets"]["main"]["keyword"]
        report["counts"] = {
            "total_questions": len(main_questions),
            "answerable": legacy["counts"]["answerable"],
            "unanswerable": legacy["counts"]["unanswerable"],
        }
        report["metrics"] = legacy["metrics"]
        report["retriever"] = "tf_keyword_overlap"
        report["threshold"] = KEYWORD_THRESHOLD

    print_comparison(report)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"\nSaved results to {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
