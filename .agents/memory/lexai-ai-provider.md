---
name: LexAI AI provider status
description: Why LexAI's AI legal-intake assistant uses a direct OpenAI key instead of a managed Replit AI integration, and what to check before assuming it works.
---

The Replit-managed Anthropic AI integration failed with `awaiting_account_upgrade`, and the user declined the upgrade. When then asked to instead provide a raw `OPENAI_API_KEY` via `requestSecrets`, they also declined.

**Decision:** built the intake-triage endpoint (`artifacts/api-server/src/lib/intakeAssistant.ts`) to call the OpenAI REST API directly with `process.env.OPENAI_API_KEY`, checked lazily per-request (not at server startup). If the key is absent, the endpoint returns a `503` with an explicit "AI intake assistant is not configured" error instead of a fabricated reply.

**Why:** per the no-silent-fallback principle, a legal-intake feature must never fake an AI response — better to fail loudly so the gap is obvious.

**How to apply:** before assuming the AI intake chat works in LexAI, check whether `OPENAI_API_KEY` has since been added as a secret. If a future session adds it, no code changes are needed — the endpoint will start working automatically.
