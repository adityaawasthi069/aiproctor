# AI Proctor — Architecture

## Overview

AI Proctor is a **two-stage screening pipeline**:

1. **Class scan** (cheap, offline) — runs every cheap check on every submission, flags the small subset worth investigating.
2. **LLM agent** (expensive) — only on flagged students, produces a report for a human reviewer.

The design principle: **never spend an expensive call on a student the cheap checks already cleared.**

```
                       ┌──────────────────────────────┐
                       │          CLASS SCAN          │
                       │  tokens → MOSS fingerprints   │
                       │  same-bug check              │
                       │  AI-reference match          │
                       │  heuristic AI-style score    │
                       └──────────────┬───────────────┘
                                      │ flags
                                      ▼
                       ┌──────────────────────────────┐
                       │        LLM AGENT (Groq)      │
                       │  4 tools, max 5 attempts     │
                       └──────────────┬───────────────┘
                                      │ report
                                      ▼
                       ┌──────────────────────────────┐
                       │        HUMAN REVIEWER        │
                       │   decides, not the machine   │
                       └──────────────────────────────┘
```

## Modules

| Module | Responsibility | Cost |
|---|---|---|
| `tokenizer.py` | Lexer: code → normalized tokens (names→ID, numbers→NUM, strings→STR, drop whitespace/comments). | free |
| `moss.py` | MOSS-style similarity: k-grams → hash → **winnowing** → fingerprints; pairwise student comparison; common-code filter. | free |
| `same_bug.py` | Runs submissions on shared tests; groups students with identical wrong output. | free |
| `reference.py` | Generates AI reference solutions (several models, varied temperature); matches students against them as "fake students." | LLM |
| `ai_judge.py` | `heuristic_score()` offline + optional `llm_judge()` structured-JSON judge. | free / optional LLM |
| `embeddings.py` | Code-embedding (fastembed) cosine similarity; exploratory comparison vs MOSS. | local model |
| `agent.py` | LLM agent (Groq) + 4 tools; decides which checks to run; max 5 attempts; report + human review prompt. | LLM |
| `config.py` | Problem loading, `.env`, Groq client, token tracking. | — |
| `main.py` | Class-scan entrypoint; aggregates cheap checks; prints disposition (`send to agent?`). | free |

## Data model

Each problem under `problems/<id>/` contains:

- `problem.md` — the statement.
- `starter.py` — starter code students build on.
- `tests.json` — shared test cases `[{input, output}]`.
- `submissions/<student>.py` — student code.
- `references/` — AI-generated reference solutions (cached).

`config.load_problem()` loads these into a dict `{statement, starter, submissions, references, tests}`.

## Cost-aware design

The biggest cost is LLM inference. The pipeline therefore runs as a **funnel**:

- Cheap checks (tokenizer, MOSS, same-bug, heuristic style) run on **all** submissions — free.
- Only students who trip any flag go to the **agent** (`agent.py`), which itself is tool-capped at 5 attempts and ends with a human-review step.
- AI-reference checks are gated behind a cache so they aren't regenerated each run.

This keeps a 14-student class scan essentially free, with LLM spend only on the flagged minority.

## Judgment model

**System flags, human decides.** Every output is phrased as a *question to ask* (e.g., "copy?"), never a verdict. This is deliberate: similarity and style heuristics have false positives, and the agent is explicitly instructed that a flag is not proof of cheating.
