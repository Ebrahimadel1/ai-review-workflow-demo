# Review Response Lab

A standalone, privacy-safe portfolio prototype inspired by my real business automation work on a tourism review assistant. The original project used browser automation, a DeepSeek API integration for review replies, and Baserow synchronization of customer ratings and comments.

**This demo does not connect to those systems.** It uses synthetic tourism reviews, a deterministic mock reply provider and an in-memory store. The human-approval step is an explicit safety feature of this demonstration; it is not a claim about the original operational implementation.

## Demo workflow

```mermaid
flowchart LR
  A[Synthetic review] --> B[Mock reply provider]
  B --> C[Human edit and approval]
  C --> D[Simulated database sync]
  D --> E[Local record]
```

1. Select a review from the synthetic inbox.
2. Generate an illustrative reply using the mock provider.
3. Edit and approve the reply explicitly.
4. Simulate synchronization of the rating, comment and approved reply.
5. Inspect the local record. Duplicate synchronization is idempotent.

## Run locally

No API keys or dependencies are required.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000. The demo runs in the browser; refresh or reset clears all simulated state.

## Architecture

- `review-engine.mjs`: validated state transitions and an injectable provider interface.
- `app.mjs`: UI controls, safe text rendering and local workflow integration.
- `index.html`: responsive review inbox, reply editor and synchronized records.
- `review-engine.test.mjs`: automated regression tests.

```bash
node --test review-engine.test.mjs
```

## Privacy and security boundaries

No production code, company names, internal URLs, customer information, credentials or real third-party payloads. No external network requests, review posting, database writes, analytics or browser extension permissions. Content Security Policy blocks external connections. The mock reply provider is deterministic, not an actual LLM. It demonstrates workflow control, validation, approval and repeat-safe synchronization.

For a production deployment, authenticated provider and database adapters would be server-side, secrets kept in environment storage, and operational data processed only with appropriate authorization.

## Status

Independent prototype for portfolio review. The original operational system remains private.
