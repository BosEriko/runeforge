# Scheduler API

The external scheduler publishes and reviews challenges through `/api/challenges`.

## Authentication

Every request must include the scheduler API key (the `SCHEDULER_API_KEY` server environment variable):

```
Authorization: Bearer <SCHEDULER_API_KEY>
```

| Status | Meaning                                    |
| ------ | ------------------------------------------ |
| `401`  | Header missing or key invalid              |
| `500`  | `SCHEDULER_API_KEY` is not set on the server |

All responses are JSON. Errors have the shape `{ "error": "message" }`.

---

## `POST /api/challenges`

Publishes the challenge for one slot. Each week has three slots: `mon` (beginner), `wed` (intermediate) and `fri` (advanced). The document ID is `<weekId>-<day>` (e.g. `2026-W49-wed`), so each slot can have only one challenge.

### Payload

| Field             | Type                               | Rules                                                     |
| ----------------- | ---------------------------------- | --------------------------------------------------------- |
| `weekId`          | string                             | ISO week, `YYYY-Www` (e.g. `2026-W49`)                    |
| `day`             | `mon` \| `wed` \| `fri`             | The slot within the week                                  |
| `title`           | string                             | 1–200 chars                                               |
| `slug`            | string                             | lowercase kebab-case, ≤120 chars, unique across challenges |
| `summary`         | string                             | 1–500 chars, shown on the homepage                        |
| `challenge`       | string (plain text)                | 1–800 chars, the scenario: what to build and why          |
| `objectives`      | string[]                           | 3–5 learning objectives, ≤140 chars each                  |
| `requirements`    | `{ title, detail, priority }[]`    | 3–10 items; `title` ≤80 chars, `detail` ≤240 chars, `priority` is `core` or `stretch` |
| `deliverables`    | `{ title, detail }[]`              | 2–5 items; `title` ≤80 chars, `detail` ≤240 chars         |
| `category`        | string                             | 1–80 chars                                                |
| `skills`          | string[]                           | 1–20 items                                                |
| `difficulty`      | `beginner` \| `intermediate` \| `advanced` | Must match `day`: `mon` beginner, `wed` intermediate, `fri` advanced |
| `estimatedHours`  | number                             | > 0 and ≤ 48                                              |
| `marketRelevance` | string (plain text)                | 1–800 chars                                               |
| `sources`         | `{ title: string, url: string }[]` | 1–30 items, `http(s)` URLs                                |
| `phases`          | `{ name, hours, description }[]`   | 3–6 build phases; `name` ≤60 chars, `hours` > 0 and ≤ 16, `description` ≤300 chars |
| `skillFocus`      | `{ skill, level }[]`               | 3–8 items; `level` is an integer from 1 (light) to 5 (core) |
| `marketSignals`   | `{ value, label, sourceUrl }[]`    | 2–4 items; `value` ≤20 chars (e.g. `38%`), `label` ≤140 chars, `sourceUrl` an `http(s)` URL |
| `repoNames`       | string[]                           | 3–5 suggested repository names, lowercase kebab-case, ≤60 chars each |
| `publishedAt`     | string                             | ISO 8601 datetime with `Z` or offset                      |

Unknown fields are rejected.

### Idempotency

Retries are safe. The server stores a hash of the validated payload.

- Same `weekId` and `day` and identical payload → `200` with `"status": "unchanged"`. Nothing is written.
- Same `weekId` and `day` and a different payload → `409`.
- A new slot with a `slug` that is already used → `409`.

### Example request

```bash
curl -X POST https://your-site.example/api/challenges \
  -H "Authorization: Bearer $SCHEDULER_API_KEY" \
  -H "Content-Type: application/json" \
  -d @challenge.json
```

```json
{
  "weekId": "2026-W49",
  "day": "wed",
  "title": "Build a Rate-Limited Webhook Relay",
  "slug": "rate-limited-webhook-relay",
  "summary": "Receive webhooks, queue them, and deliver them to downstream services with retries and per-tenant rate limits.",
  "challenge": "Your team's partners send webhooks faster than downstream services can take them. Build a relay that accepts them, queues them and delivers each one at a pace every tenant can handle.",
  "objectives": ["Design idempotent webhook handlers", "Apply token-bucket rate limiting", "Retry safely with exponential backoff"],
  "requirements": [
    { "title": "Verify signatures", "detail": "Reject any webhook whose HMAC signature doesn't match.", "priority": "core" },
    { "title": "Retry with backoff", "detail": "Failed deliveries are retried with exponential backoff and jitter.", "priority": "core" },
    { "title": "Per-tenant limits", "detail": "No tenant receives more than its configured requests per second.", "priority": "core" },
    { "title": "Dead-letter queue", "detail": "Deliveries that keep failing land in a queue you can inspect and replay.", "priority": "stretch" }
  ],
  "deliverables": [
    { "title": "Public GitHub repository", "detail": "The relay's source code with tests." },
    { "title": "README", "detail": "Setup steps and the design decisions behind the queue and retries." },
    { "title": "Load-test report", "detail": "Throughput and latency under a burst of 10,000 webhooks." }
  ],
  "category": "Backend",
  "skills": ["Node.js", "Redis", "Queues", "Observability"],
  "difficulty": "intermediate",
  "estimatedHours": 12,
  "marketRelevance": "Event-driven integrations appear in a growing share of backend job postings.",
  "sources": [
    { "title": "Stripe: Best practices for webhooks", "url": "https://docs.stripe.com/webhooks" }
  ],
  "phases": [
    { "name": "Design & setup", "hours": 2, "description": "Sketch the queue, retry policy and tenant limits." },
    { "name": "Core relay", "hours": 5, "description": "Receive, verify and enqueue webhooks, then deliver them." },
    { "name": "Rate limits & retries", "hours": 3, "description": "Add token buckets per tenant and exponential backoff." },
    { "name": "Load test & docs", "hours": 2, "description": "Measure throughput and write the README." }
  ],
  "skillFocus": [
    { "skill": "Node.js", "level": 4 },
    { "skill": "Redis", "level": 5 },
    { "skill": "Queues", "level": 4 },
    { "skill": "Observability", "level": 2 }
  ],
  "marketSignals": [
    { "value": "41%", "label": "of backend postings mention event-driven systems", "sourceUrl": "https://example.com/report" },
    { "value": "2×", "label": "growth in webhook-based integrations since 2024", "sourceUrl": "https://example.com/survey" }
  ],
  "repoNames": ["webhook-relay", "tenant-rate-gate", "hook-courier", "relay-forge", "backoff-bridge"],
  "publishedAt": "2026-11-28T09:00:00Z"
}
```

### Responses

**`201 Created`** — new challenge stored. `Location` header points to the challenge page.

```json
{
  "status": "created",
  "challenge": {
    "weekId": "2026-W49",
    "title": "Build a Rate-Limited Webhook Relay",
    "slug": "rate-limited-webhook-relay",
    "...": "...",
    "publishedAt": "2026-11-28T09:00:00.000Z",
    "createdAt": "2026-11-28T09:00:01.234Z",
    "updatedAt": "2026-11-28T09:00:01.234Z"
  }
}
```

**`200 OK`** — identical retry.

```json
{ "status": "unchanged", "challenge": { "weekId": "2026-W49", "...": "..." } }
```

**`400 Bad Request`** — body is not valid JSON.

```json
{ "error": "Request body must be valid JSON" }
```

**`409 Conflict`**

```json
{ "error": "A different challenge is already published for 2026-W49" }
```

```json
{ "error": "Slug \"rate-limited-webhook-relay\" is already used by 2026-W48" }
```

**`422 Unprocessable Entity`** — validation failed.

```json
{
  "error": "Invalid challenge payload",
  "issues": [
    { "path": "weekId", "message": "Must look like 2026-W49" },
    { "path": "sources.0.url", "message": "Invalid URL" }
  ]
}
```

---

## `GET /api/challenges`

Lists published challenges, newest first, so the scheduler can avoid repeating topics.

| Query   | Default | Rules  |
| ------- | ------- | ------ |
| `limit` | `100`   | 1–500  |

### Example request

```bash
curl "https://your-site.example/api/challenges?limit=20" \
  -H "Authorization: Bearer $SCHEDULER_API_KEY"
```

### Response

**`200 OK`**

```json
{
  "count": 1,
  "challenges": [
    {
      "id": "2026-W49-wed",
      "weekId": "2026-W49",
      "day": "wed",
      "title": "Build a Rate-Limited Webhook Relay",
      "slug": "rate-limited-webhook-relay",
      "summary": "...",
      "challenge": "...",
      "objectives": ["..."],
      "requirements": [{ "title": "...", "detail": "...", "priority": "core" }],
      "deliverables": [{ "title": "...", "detail": "..." }],
      "category": "Backend",
      "skills": ["Node.js", "Redis", "Queues", "Observability"],
      "difficulty": "intermediate",
      "estimatedHours": 12,
      "marketRelevance": "...",
      "sources": [{ "title": "Stripe: Best practices for webhooks", "url": "https://docs.stripe.com/webhooks" }],
      "publishedAt": "2026-11-28T09:00:00.000Z",
      "createdAt": "2026-11-28T09:00:01.234Z",
      "updatedAt": "2026-11-28T09:00:01.234Z"
    }
  ]
}
```

**`400 Bad Request`** — invalid `limit`.

```json
{ "error": "limit must be an integer between 1 and 500" }
```
