# Agentic Medical Scribe — Starter Repo

This repository is a starter implementation for an *agentic* medical scribe:
- Speech transcription (Whisper or cloud STT)
- Extraction agent (Med7 / scispaCy + LLM)
- SOAP note agent (LangChain + LLM)
- Follow-up + Validator agents

## What's included
- Backend (FastAPI) with agents and example call_llm using LangChain/OpenAI and a Gemini placeholder.
- Frontend (React) with recorder and viewer.
- Docker + docker-compose for local development.
- Example Med7 / scispaCy extraction code in `backend/app/med_ner.py`.

## Quickstart (local)
1. Copy `.env.example` to `backend/.env` and set your keys.
2. From repo root, run:

```bash
docker-compose up --build
```

3. Visit `http://localhost:3000` for frontend, and `http://localhost:8000/docs` for API docs.

## Notes
- You must implement or provide a Gemini client if you want to use Gemini in production.
- For Med7/scispaCy: installing models may require additional steps (see `backend/app/med_ner.py`).
