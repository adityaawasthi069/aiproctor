# AI Proctor

A local, cost-conscious **code-similarity and AI-authorship screening** pipeline for online assessments. It tells you which submissions deserve a closer look — and, crucially, **defers the final decision to a human**.

> **One command, honest answer:**
> ```
> uv run main.py longest_substring
> ```

The system is built around a simple principle: **the machine flags, the human decides.** Cheap, offline checks screen the whole class; a small LLM agent investigates only the flagged cases, so you don't burn tokens on 14 * students who are clearly fine.

---

## Why this exists

Plagiarism in coding assessments is rarely "copy the answer key." It shows up as:

- **near-identical submissions** (copy from a classmate),
- **the same wrong answer** on the same tests (shared bug from one source),
- **code that smells AI-written** (matched against AI-generated reference solutions).

Manual review doesn't scale past a handful of submissions. AI Proctor automates the *screening*, not the *judgment*.

---

## How it works

```
                        ┌──────────────────────────────────────────────┐
                        │            CLASS SCAN (offline, free)        │
                        │                                              │
  submissions ────────► │  tokenizer → MOSS fingerprints → similarity   │
                        │  same-bug detection (run on shared tests)     │
                        │  AI-reference match (AI solutions as fake)    │
                        │  heuristic AI-style score                     │
                        │                                              │
                        │  Flags the suspicious subset                  │
                        └──────────────┬───────────────────────────────┘
                                       │
                                       ▼
                        ┌──────────────────────────────────────────────┐
                        │      LLM AGENT (only on flagged students)     │
                        │  agent → tools → report (max 5 attempts)      │
                        └──────────────┬───────────────────────────────┘
                                       │
                                       ▼
                        ┌──────────────────────────────────────────────┐
                        │            HUMAN REVIEWER DECIDES             │
                        └──────────────────────────────────────────────┘
```

The pipeline is layered so the expensive part (the LLM agent) only ever runs on the small set of students the cheap checks flagged.

---

## The checks

| Check | Module | What it does |
|---|---|---|
| Similarity | `moss.py` + `tokenizer.py` | Tokenizes code → k-grams → hashes → **winnowing** fingerprints; compares students pairwise. Based on Schleimer, Wilkerson & Aiken, *Winnowing: Local Algorithms for Document Fingerprinting* (SIGMOD 2003). |
| Same bug | `same_bug.py` | Runs each submission on the shared test set; groups students who produce the **identical wrong output** on the same inputs. |
| AI reference | `reference.py` | Generates reference solutions from several LLMs, then matches each student against them — catching "everyone asked ChatGPT" cases that pure class-similarity would filter out as "common code." |
| AI style | `ai_judge.py` | Offline heuristic score + optional LLM-as-judge, both flagged as *triage only* (detectors have false positives). |
| Embeddings (exploratory) | `embeddings.py` | Demonstrates code-embedding cosine similarity as an alternative to MOSS for *logic-level* copying. |

---

## Repo layout

```
aiproctor/
├── backend/
│   ├── main.py            # class scan entrypoint (orline)
│   ├── agent.py           # LLM agent investigation (Groq)
│   ├── moss.py            # MOSS-style similarity (winnowing)
│   ├── tokenizer.py       # lexer → normalized tokens
│   ├── same_bug.py        # identical-wrong-answer grouping
│   ├── reference.py       # AI reference generation + match
│   ├── ai_judge.py        # AI style heuristic + LLM judge
│   ├── embeddings.py      # code-embedding comparison demo
│   ├── config.py          # problem loading, .env, Groq client
│   ├── problems/          # per-problem data (statement, tests, submissions)
│   ├── evals/             # evaluation harness + datasets
│   └── pyproject.toml     # uv / Python 3.12+ project
├── frontend/
│   ├── index.html         # dashboard (works fully static)
│   ├── styles.css
│   ├── app.js
│   └── data.js            # sample scan data in backend output shape
└── README.md
```

---

## Getting started

### Prerequisites

- Python ≥ 3.12
- [uv](https://docs.astral.sh/uv/) (or pip)
- A [Groq](https://console.groq.com/) API key **only** for the agent / AI-reference checks

### Install

```bash
cd aiproctor/backend
uv sync          # installs dependencies from uv.lock
# or: pip install -r <generated requirements>
```

### Configure

Create a `.env` in the repo root with your API key:

```
GROQ_API_KEY=your_key_here
```

> The class scan (`main.py`) and similarity / same-bug checks run **fully offline** and need no key. The key is only used by the agent and AI-reference checks.

### Run a class scan

```bash
uv run main.py longest_substring
```

```
Class scan: longest_substring (14 submissions)

student     top classmate    same bug with  AI ref  AI style   send to agent?
alice       nikhil 92%      bob             71%   0.58   YES: copy, same bug
...
```

### Investigate a flagged student

```bash
uv run agent.py longest_substring alice
```

The agent decides which checks to run, produces a report, and prompts you for the final human review.

### Options

| Command | Purpose |
|---|---|
| `uv run moss.py <problem>` | Similarity report alone (`--show A B` for a paired view). |
| `uv run ai_judge.py <problem> [student] --llm` | AI-style heuristic / LLM judge. |
| `uv run reference.py generate <problem>` | Regenerate AI reference solutions. |
| `uv run make_ai_samples.py` | Generate realistic AI-student demo samples. |
| `uv run evals/run_evals.py` | Run the evaluation harness. |

---

## Frontend

The dashboard in `frontend/` is a **self-contained static app** (no build step, no server needed). Open `index.html` directly in a browser, or serve the folder:

```bash
cd aiproctor/frontend
python -m http.server 8000
# then open http://localhost:8000
```

It renders a class-scan table, flags suspicious submissions, and shows a per-student investigation panel. Sample data in `data.js` mirrors the backend's output format.

---

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `ModuleNotFoundError: groq` | Run inside the uv environment: `uv run ...`, or `uv sync` first. |
| Agent call fails with auth error | `GROQ_API_KEY` missing or wrong in `.env`. |
| Long file paths error on Windows | Enable case paths in git: `git config --global core.longpaths true`. |
| "AI style" flags a clean student | Expected — heuristics have false positives. It is triage, not proof. |
| Weird characters in terminal on Windows | The tool reconfigures stdout to UTF-8 automatically. |

---

## Notes on judgment

Every flag is a **question to ask**, not a verdict. A high similarity score can be a genuinely shared approach; a perfect "AI-style" match can be a well-disciplined student. That is why the final step is always a human review.

---

*Built as a learning project on building layered, cost-aware AI tooling. This is an independent implementation; it does not bundle or re-use any proprietary code.*
