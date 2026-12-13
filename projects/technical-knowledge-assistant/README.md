# KnowledgeDesk — Technical Knowledge Assistant

KnowledgeDesk is a document-grounded Q&A workspace with a browser interface and FastAPI backend. Upload technical notes, index their text into overlapping passages, ask questions, and inspect the source excerpts returned by the retriever.

## Live demo

https://technical-knowledge-assistant.onrender.com

## What is implemented

- Browser-based Knowledge Desk served by FastAPI.
- Upload UTF-8 `.txt` and `.md` files (maximum 200 KB each).
- Paste text directly into the library.
- SQLite-backed passage indexing and document listing.
- Replace a document by uploading or adding text with the same title.
- Delete indexed documents from the library.
- Ask questions and inspect source title, chunk number, excerpt, and relevance score.
- Optional OpenAI Responses API generation when `OPENAI_API_KEY` is configured.
- Explicit retrieval-only mode when no API key is configured.
- API documentation at `/docs`.

## Run locally

Python 3.10 or newer is recommended.

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open http://127.0.0.1:8000 for the web interface or http://127.0.0.1:8000/docs for the API docs.

## How to use

1. Upload a UTF-8 `.txt` or `.md` file, or paste at least 40 characters of notes.
2. Check that the document appears in Your library.
3. Enter a question in Research assistant.
4. Review the response and the supporting passages, including their document names and chunk numbers.
5. Remove documents from the library when they are no longer needed.

The JSON API is also available:

- `POST /documents` — ingest a title and text.
- `POST /documents/upload` — upload a text or Markdown file.
- `GET /documents` — list indexed documents.
- `DELETE /documents/{source}` — remove a document.
- `POST /ask` — retrieve relevant passages and return an answer.

## Optional generated answers

Copy `.env.example` to `.env` and set `OPENAI_API_KEY` and optionally `OPENAI_MODEL`. Never commit a real API key. Without a key, the app clearly labels its output as a retrieval-only preview rather than pretending a language model generated it.

## Tests

```bash
pytest -q
```

## Engineering decisions and limitations

The initial retriever uses lexical term overlap. It is intentionally inspectable and provides a baseline for later evaluation against embeddings or hybrid search; it is not semantic vector search. It filters common stop words, requires at least two distinct query terms to match, and returns only chunks with a lexical overlap score strictly above 0.25; queries that produce no qualifying chunks abstain. This fixed cutoff is a simple heuristic, not a calibrated confidence estimate. The optional generation step is instructed to use only retrieved excerpts, but LLM output still needs evaluation and can make mistakes.

Only UTF-8 TXT and Markdown uploads are supported; PDF and DOCX parsing are not implemented. The SQLite database uses the `KNOWLEDGE_DB` environment variable or a local `knowledge.db` file. On a hosting platform with an ephemeral filesystem, indexed documents may be lost when the instance is replaced or restarted; configure a persistent disk and set `KNOWLEDGE_DB` to its mounted path for durable hosted storage.

For production use, add authentication, document-level access controls, rate limits, retrieval evaluation, audit logging, and a persistent storage strategy.


## Retrieval evaluation

A small labelled evaluation set is included under `eval/`: 30 answerable questions across five technical reference-note files and five unanswerable questions. Each answerable question identifies an expected source filename and a phrase that must occur in the retrieved chunk. The corpus consists of curated reference notes based on the linked official documentation, not a benchmark published by those projects.

Run from this project directory:

```bash
python eval/run_eval.py
```

Tune the unanswerable-question abstention threshold (a top result scoring at or above this value is counted as confident-looking):

```bash
python eval/run_eval.py --abstain-threshold 0.30
```

The script calls the existing `app.retrieval.retrieve()` and `split_into_chunks()` functions directly. It reports Top-1 and Top-3 passage hit rates over answerable questions, plus false-confidence and abstention rates over unanswerable questions. Results are timestamped and written to `eval/results.json`. Use `--retriever-name` to label comparisons with future retrieval implementations.

Run the test with:

```bash
pytest -q
```

The score threshold is a heuristic, not a calibrated probability. Tune it on a validation set. Top-k retrieval metrics do not measure generated-answer correctness or faithfulness; evaluate those separately before claiming end-to-end RAG accuracy.

## Keyword vs embedding vs hybrid retrieval

The evaluation runner supports three retrievers without replacing the existing
keyword implementation:

- `keyword`: the existing `app.retrieval.retrieve()` baseline, including its
  fixed lexical cutoff and stop-word/minimum-term rules.
- `embedding`: optional local sentence embeddings from
  `sentence-transformers/all-MiniLM-L6-v2`, ranked by cosine similarity.
- `hybrid`: reciprocal rank fusion (RRF) of the keyword and embedding rankings,
  using the standard constant (k=60) and no fitted score weights.

The embedding dependency is deliberately separate from the application
requirements. Install it only when running the semantic comparison:

```bash
pip install -r requirements-embeddings.txt
python eval/run_eval.py --retriever all
```

The first embedding run downloads the model weights from the model hub; model
inference and evaluation run locally after that. No paid API or hosted embedding
service is used. The document-vector cache is in memory and keyed by model name
and the ordered document text, so documents are embedded once per process and
corpus. It is rebuilt when the process exits.

### Threshold selection and reporting

The keyword retriever keeps its existing 0.25 cutoff. For embedding and hybrid,
the runner evaluates candidate abstention thresholds on the main question set
only. It selects the threshold that minimizes the number of main-set
classification errors (wrongly abstaining on answerable questions plus false
confidence on unanswerable questions). Ties select the higher, more cautious
threshold. The selected thresholds are then frozen and applied unchanged to
the stress set.

The report prints Top-1 and Top-3 passage hit counts/rates on answerable
questions, wrongly abstained answerable questions, and false-confidence
unanswerable questions. The JSON output records counts, rates, thresholds, and
the threshold-selection policy. Top-k passage hits are ranking metrics;
abstention is reported separately.

Run only the keyword baseline without installing optional dependencies:

```bash
python eval/run_eval.py --retriever keyword
```

Run one alternative independently:

```bash
python eval/run_eval.py --retriever embedding
python eval/run_eval.py --retriever hybrid
```

### Evaluation datasets and limitations

`eval/questions.json` is the original 30-answerable/5-unanswerable main set.
It was used during keyword-rule development, so it is in-sample for the keyword
baseline and must not be presented as an unbiased holdout.

`eval/stress_questions.json` contains 16 paraphrased answerable questions and
16 near-domain unanswerable questions. It was added as a separate, independently
authored stress set and is not used to select embedding or hybrid thresholds.
Its labels and passage anchors are hand-authored and should be reviewed; it is
a small project-specific challenge set, not an externally validated benchmark.
Both sets use the same five-file corpus, so they do not test generalization to
new domains or unseen documents.

The embedding model is a general-purpose compact sentence encoder, not a
domain-fine-tuned model. Cosine similarity and RRF scores are ranking signals,
not calibrated probabilities. Threshold tuning on a small main set can
overfit, and choosing a threshold to minimize combined classification errors
weights each question equally rather than reflecting application-specific
costs. RRF deliberately avoids score weights but its scores depend on rank
positions and the candidate lists. These metrics assess passage retrieval and
abstention only; they do not measure answer correctness, citation faithfulness,
latency, memory use, or production behaviour.
