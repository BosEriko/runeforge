# ChatGPT Setup

How to connect ChatGPT to Runeforge so it publishes a challenge every week. The job itself is described in [SCHEDULE.md](SCHEDULE.md), and the API contract is in [docs/API.md](docs/API.md).

## How it works

Runeforge's API needs an `Authorization: Bearer <SCHEDULER_API_KEY>` header. The key can't go in a prompt or a chat, so a **ChatGPT Site** sits in between:

- It stores the key as a hosted secret, `SCHEDULER_API_KEY`.
- It runs on a weekly schedule.
- ChatGPT writes the challenge.
- The Site's server code sends the `POST` to Runeforge.

```
Site schedule (Saturday 08:00)
  ├─ GET  https://runeforge.boseriko.com/api/challenges   → recent challenges, to avoid repeats
  ├─ ChatGPT researches and writes the challenge (SCHEDULE.md)
  └─ POST https://runeforge.boseriko.com/api/challenges   → publishes it
```

The key stays in the Site's secrets and never appears in a chat. It works the same way as a Site that posts to a Discord webhook.

## Requirements

- **Plan:** ChatGPT Plus, Pro, Business or Enterprise, which include Sites.
- **Deployed Runeforge:** at `https://runeforge.boseriko.com`.
- **The key:** the `SCHEDULER_API_KEY` value from Vercel.

## 1. Create the Site

Open [chatgpt.com/sites](https://chatgpt.com/sites), start a new Site, and give ChatGPT this prompt:

```text
Build a private Site called "Runeforge Publisher". Only I can open it (sign in with ChatGPT).

It sends requests to https://runeforge.boseriko.com and reads one hosted secret,
SCHEDULER_API_KEY. Use it only in server-side code. Never send the key to the browser,
log it, or show it.

Server-side functions:

1. listChallenges(limit = 12)
   GET https://runeforge.boseriko.com/api/challenges?limit={limit}
   Header: Authorization: Bearer {SCHEDULER_API_KEY}
   Returns the status code and the JSON body.

2. publishChallenge(challenge)
   POST https://runeforge.boseriko.com/api/challenges
   Headers: Content-Type: application/json, Authorization: Bearer {SCHEDULER_API_KEY}
   Body: the challenge object, sent unchanged.
   Returns the status code and the JSON body exactly as received, including errors
   (400, 401, 409, 422, 500).

3. runWeekly()
   a. Call listChallenges(12).
   b. Write this week's challenge following the instructions below, avoiding the
      topics, categories and skills returned in step a.
   c. Call publishChallenge with it.
   d. If the response is 409 because the slug is taken, change the slug and publish
      again. If it is 422, fix the listed issues and publish again. If it is a 5xx
      error, retry once. Otherwise stop.
   e. Save a log entry: time, weekId, title, status code and response body.

Page:
- Make it look good: a clean, modern, responsive dashboard with clear spacing and
  typography that works in light and dark mode and on mobile.
- A status indicator at the top for SCHEDULER_API_KEY: a green dot with "Configured" when
  the secret is set, a red dot with "Not configured" when it is missing or empty. Check
  this on the server and send only true/false to the page, never the value.
- A "Publish now" button that runs runWeekly() and shows the result.
- A "Check connection" button that runs listChallenges(5) and shows the status code.
- A list of past runs from the log, newest first.

Automation:
- Run runWeekly() every Saturday at 08:00 in my timezone.

Instructions for writing the challenge:
<paste the "Task prompt" section from SCHEDULE.md here>
```

Replace the last line with the **Task prompt** from [SCHEDULE.md](SCHEDULE.md). It defines the payload fields and how to react to each API response.

## 2. Add the secret

On [chatgpt.com/sites](https://chatgpt.com/sites), open the Site, then **More actions → Settings**, and add one hosted secret:

| Name | Value |
| --- | --- |
| `SCHEDULER_API_KEY` | The same value as `SCHEDULER_API_KEY` in Vercel |

Type the key into this settings screen only. Don't paste it into the Site's chat, files or content.

## 3. Publish and test the connection

1. **Publish** the Site.
2. Open it. The `SCHEDULER_API_KEY` status should show a **green dot**. A red dot means the secret is missing or empty; go back to step 2.
3. Click **Check connection**. You should see `200`.
4. If you see `401`, the Site's `SCHEDULER_API_KEY` doesn't match the one in Vercel. Fix the secret and try again.

## 4. First real run

Click **Publish now**. Within a minute or two:

- The Site shows `201` with the new challenge's title and `weekId`.
- The challenge appears at the top of [runeforge.boseriko.com](https://runeforge.boseriko.com).

If this week already has a challenge, you'll get `409 … already published for <week>`. That's expected, and the Site publishes nothing.

## 5. Check the schedule

Open the Site's **Automations** and confirm there's a weekly run on Saturday at 08:00 in your timezone. If ChatGPT didn't create it, click **Create schedule** and set it to run `runWeekly()`.

The next Saturday, check that the challenge appeared and that the Site's log has a new entry.

## Running it manually

Open the Site and click **Publish now** whenever you want, for example to fill a week the schedule missed. Each ISO week holds one challenge, so a manual run only publishes when the current week is empty.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Red dot next to `SCHEDULER_API_KEY` | The secret isn't set, or it's empty | Add it in **More actions → Settings**. If it's already there, republish the Site. |
| `401 Missing or invalid API key` | The Site's `SCHEDULER_API_KEY` ≠ Vercel's | Update the Site secret. |
| `500 Scheduler API key is not configured` | `SCHEDULER_API_KEY` is missing in Vercel | Add it and redeploy. |
| `409 … already published for <week>` | This week already has a challenge | Expected. Nothing to do. |
| `422 Invalid challenge payload` | A field broke the rules in [docs/API.md](docs/API.md) | The Site retries with fixes. If it keeps failing, tighten the writing instructions. |
| Nothing published on Saturday, no log entry | The automation didn't run | Check **Automations** and recreate the schedule. |
| Network or timeout error | Runeforge is down or unreachable | Open [runeforge.boseriko.com](https://runeforge.boseriko.com) and check the latest Vercel deployment. |

## Check before relying on it

**How the scheduled run writes the challenge.** Step 3 of `runWeekly()` needs ChatGPT to write the challenge during a scheduled run. Set it up the same way your Discord webhook Site gets its message text. If the Site can't call ChatGPT from its own code, keep the Site's `publishChallenge` and send the content from a ChatGPT scheduled task instead.

After step 1, open the Site's code and check that:

- the key is read only from the hosted secret, in server-side code;
- `publishChallenge` sends the body unchanged and returns error responses instead of hiding them.

## References

- [Creating and using ChatGPT Sites](https://help.openai.com/articles/20001339)
- [Managing a Site](https://learn.chatgpt.com/docs/sites/managing-a-site)
- [Scheduled tasks](https://help.openai.com/en/articles/10291617)
