# Weekly Challenge Schedule

Runeforge does not create challenges itself. Once a week, ChatGPT researches what the job market is asking for, writes one weekend-sized challenge, and publishes it through the [Scheduler API](docs/API.md). This file is the job description for that run. [SETUP.md](SETUP.md) explains how to connect ChatGPT to the API.

## Cadence

- **When:** every Saturday at 08:00 in your timezone.
- **How often:** one challenge per ISO week. The API rejects a second, different challenge for the same week.
- **Retries:** safe. Re-sending the same challenge returns `200 unchanged`.

## What makes a good challenge

- **Market-driven.** It comes from skills that show up in current job postings, hiring reports, or developer surveys, and is backed by at least two sources from the last six months.
- **Weekend-sized.** One developer can finish it in 6–16 hours. Cut scope instead of going over.
- **Portfolio-worthy.** The result is a public GitHub repository someone would be glad to show an employer, not a toy exercise.
- **Practical.** It is real engineering work: testing, deployment, observability, security, performance or data handling. Not trivia.
- **Not a repeat.** It doesn't overlap with the title, slug, category or main skills of challenges from the last 12 weeks.
- **Varied.** It rotates categories over time, for example Backend, Frontend, DevOps, Data, AI Engineering, Security, Mobile and Testing.

## Steps for each run

1. **Review history.** Call `listChallenges` and read the titles, categories and skills of recent challenges.
2. **Research.** Search the web for in-demand skills this month and pick one topic that is not covered yet.
3. **Write the challenge.** Fill in every field below.
4. **Publish.** Call `publishChallenge` with the JSON payload.
5. **Handle the response.**

| Response | Meaning | What to do |
| --- | --- | --- |
| `201 created` | Published | Done. Report the title and link. |
| `200 unchanged` | Already published with identical content | Done. |
| `409` "already published for <week>" | This week already has a challenge | Stop. Don't change the week. |
| `409` "Slug … is already used" | The slug is taken | Pick a more specific slug and publish again. |
| `422` | Validation failed | Fix the fields listed in `issues` and publish again. |
| `401` | API key rejected | Stop and report it. The key needs fixing. |
| `5xx` | Server error | Retry once after a minute, then stop and report it. |

## Payload

| Field | How to fill it |
| --- | --- |
| `weekId` | ISO week of `publishedAt`, e.g. `2026-W49`. Saturday belongs to the Monday–Sunday week that contains it. |
| `title` | Action-oriented, under 80 characters, e.g. "Build a Rate-Limited Webhook Relay". |
| `slug` | Kebab-case version of the title, e.g. `rate-limited-webhook-relay`. |
| `summary` | 1–2 sentences on what you build. Shown on the homepage. |
| `content` | Markdown with the four sections below. |
| `category` | One broad area, e.g. `Backend`. |
| `skills` | 3–8 concrete skills, e.g. `["Node.js", "Redis", "Queues"]`. |
| `difficulty` | `beginner`, `intermediate` or `advanced`. |
| `estimatedHours` | A number between 6 and 16. |
| `marketRelevance` | Markdown, 1–3 short paragraphs on why employers want this now. Cite the sources. |
| `sources` | 2–8 `{ "title", "url" }` entries from the research. Real, working URLs only. |
| `publishedAt` | The current time in ISO 8601, e.g. `2026-12-05T08:00:00+08:00`. |

### `content` structure

```markdown
## Challenge

What to build and the situation it solves, in 1–2 paragraphs.

## Learning Objectives

- 3–5 things the developer will be able to do afterwards

## Requirements

1. Numbered, testable requirements
2. Split into "Core" and "Stretch" when useful

## Deliverables

- Public GitHub repository
- README with setup steps, design decisions and screenshots or a demo
- Whatever proves it works: tests, load results, a deployed URL
```

The full field rules and a complete example are in [docs/API.md](docs/API.md).

## Task prompt

Paste this into the Site prompt in [SETUP.md](SETUP.md) step 1, where it says to. The function names match the Site's server functions.

```text
You are the weekly challenge writer for Runeforge, a site of weekend-sized software
engineering challenges based on current job market demand.

1. Call listChallenges with limit 12 and note the titles, categories and skills already used.
2. Search the web for software engineering skills that are in demand right now: job
   postings, hiring reports and developer surveys from the last six months. Pick ONE
   topic that one developer can build in a weekend (6–16 hours), that would make a
   good public GitHub portfolio project, and that doesn't repeat a recent challenge.
3. Write the challenge as JSON with exactly these fields: weekId, title, slug, summary,
   content, category, skills, difficulty, estimatedHours, marketRelevance, sources,
   publishedAt.
   - publishedAt is the current time in ISO 8601 with timezone offset.
   - weekId is the ISO 8601 week of publishedAt, formatted YYYY-Www (e.g. 2026-W49).
   - slug is lowercase kebab-case.
   - content is Markdown with the sections "## Challenge", "## Learning Objectives",
     "## Requirements" and "## Deliverables".
   - marketRelevance is Markdown explaining why employers want this now.
   - sources are 2–8 real URLs you actually used, as {"title", "url"} objects.
4. Call publishChallenge with that JSON.
5. If the response is 201 or 200, reply with the title, weekId and status.
   If it is 409 because the slug is taken, change the slug and publish again.
   If it is 422, fix the listed issues and publish again.
   If it is 409 because the week already has a challenge, or 401, stop and report it.
   If it is a 5xx error, wait a minute, retry once, then stop and report it.
```
