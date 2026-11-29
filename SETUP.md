# ChatGPT Setup

How to connect ChatGPT to Runeforge so it publishes a challenge every week. The job itself is described in [SCHEDULE.md](SCHEDULE.md), and the API contract is in [docs/API.md](docs/API.md).

## Why ChatGPT needs a middle layer

Runeforge's API needs an `Authorization: Bearer <SCHEDULER_API_KEY>` header. A ChatGPT scheduled task can't send that on its own:

- **No HTTP requests from tasks.** Scheduled tasks can use connected tools, skills and plugins. They have no general way to POST to a URL with a secret header.
- **Custom GPTs are out.** A GPT action could call the API, but scheduled tasks don't support GPTs. Custom GPTs are also being retired (standard date: December 11, 2026), and their actions don't carry over to plugins.
- **Keys don't belong in prompts.** A prompt or chat isn't a safe place to keep the key.

The fix is a **ChatGPT Site**. A Site can store the API key as a hosted secret and run an MCP server. ChatGPT installs that MCP server as a plugin, and the scheduled task calls its tools. The key stays on the Site and never appears in a chat.

```
Scheduled task ──▶ Runeforge Publisher plugin ──▶ ChatGPT Site (holds the key) ──▶ POST /api/challenges
```

## Requirements

- **Sites:** ChatGPT Plus, Pro, Business or Enterprise. Free and Go don't have Sites.
- **Plugins in tasks:** scheduled tasks can use plugins when they're created with ChatGPT Work on the web.
- **Weekly runs:** any paid plan. Paid plans allow recurring tasks up to once per hour. Plus allows 5 active tasks.
- **A reachable site:** Runeforge must be deployed at a public URL. ChatGPT can't reach `localhost`.
- **The key:** the `SCHEDULER_API_KEY` value from your hosting environment.

## 1. Create the publisher Site

Open [chatgpt.com/sites](https://chatgpt.com/sites), start a new Site, and give ChatGPT this prompt:

```text
Build a Site called "Runeforge Publisher" that hosts an MCP server for ChatGPT. It has no
visitor-facing pages besides a short status page that says what it does.

It reads two hosted secrets: RUNEFORGE_API_URL (e.g. https://runeforge.example.com) and
RUNEFORGE_API_KEY. Never return, log or display the key.

The MCP server exposes two tools:

1. list_challenges
   Input: { "limit": integer, optional, 1–500, default 12 }
   Does: GET {RUNEFORGE_API_URL}/api/challenges?limit={limit}
         with header Authorization: Bearer {RUNEFORGE_API_KEY}
   Returns: the HTTP status code and the JSON body. To keep it short, return only
            weekId, title, slug, category, skills, difficulty and publishedAt for
            each challenge.

2. publish_challenge
   Input: one object with the fields weekId, title, slug, summary, content, category,
          skills, difficulty, estimatedHours, marketRelevance, sources, publishedAt.
   Does: POST {RUNEFORGE_API_URL}/api/challenges with the input as the JSON body, headers
         Content-Type: application/json and Authorization: Bearer {RUNEFORGE_API_KEY}.
         Send the input unchanged. Don't add, remove or reformat fields.
   Returns: the HTTP status code and the JSON body exactly as received, including error
            responses (400, 401, 409, 422, 500), so the caller can react to them.

Mark publish_challenge as a write action.
```

## 2. Add the secrets

On [chatgpt.com/sites](https://chatgpt.com/sites), open the Site, then **More actions → Settings**, and add these hosted secrets:

| Name | Value |
| --- | --- |
| `RUNEFORGE_API_URL` | Your deployed Runeforge URL, with no trailing slash |
| `RUNEFORGE_API_KEY` | The same value as `SCHEDULER_API_KEY` |

Type the key into this settings screen only. Don't paste it into the Site's chat, files or content.

## 3. Publish and install the plugin

1. **Publish** the Site. The MCP server only turns into a plugin once the Site is published.
2. ChatGPT shows a plugin card for **Runeforge Publisher**. Click **Install** and finish the connection flow.

In a Business or Enterprise workspace, an admin has to allow **Use plugins**, **Upload plugins** and **Create plugins with MCPs**.

## 4. Test it in a normal chat

Open a new chat in ChatGPT Work, mention the plugin, and ask:

```text
@Runeforge Publisher list the latest 5 challenges.
```

You should get back status `200` and the published challenges. If you get `401`, the key secret doesn't match `SCHEDULER_API_KEY`. Fix it, then try again.

You can also publish manually for a test run: paste the **Task prompt** from [SCHEDULE.md](SCHEDULE.md) into a chat and check that the challenge shows up on the site.

## 5. Create the scheduled task

1. In ChatGPT Work on the web, create a scheduled task.
2. **Schedule:** weekly, Saturday 08:00, in your timezone.
3. **Prompt:** the **Task prompt** from [SCHEDULE.md](SCHEDULE.md). Start it with `@Runeforge Publisher` so the task uses the plugin.
4. Save it, then use **Run now** once to confirm it works without you in the loop.

`publish_challenge` changes external data, so ChatGPT may pause the run and ask you to approve the publish. When that happens you get a notification. Approve it, and the run continues from where it stopped. If you don't approve it, that week is skipped, and the next run publishes the following week's challenge as usual.

## 6. Check each week

- The new challenge appears at the top of the homepage.
- The task's chat ends with the title, week and `201 created` (or `200 unchanged`).

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `401 Missing or invalid API key` | `RUNEFORGE_API_KEY` ≠ `SCHEDULER_API_KEY` | Update the Site secret. On regional-hosting Sites, a changed value applies without republishing. |
| `500 Scheduler API key is not configured` | `SCHEDULER_API_KEY` is missing from the hosting environment | Add it there and redeploy. |
| `409 … already published for <week>` | This week already has a different challenge | Expected if the task ran twice. Nothing to do. |
| `422 Invalid challenge payload` | A field broke the rules in [docs/API.md](docs/API.md) | The task prompt tells ChatGPT to fix it and retry. If it keeps happening, tighten the prompt. |
| Task finishes without calling the plugin | The task didn't pick up the plugin | Start the prompt with `@Runeforge Publisher`, and make sure the task was created in ChatGPT Work. |
| Plugin card never appears | The Site isn't published, or the workspace blocks plugins | Publish the Site and check the workspace plugin permissions. |

## Not verified yet

These steps are based on OpenAI's current documentation for Sites, plugins and scheduled tasks. Two things in it haven't been tested end to end:

- **Unattended runs.** It's not confirmed that a scheduled task can call a Site-hosted plugin with no one there. Step 5's **Run now** test answers that.
- **The generated code.** The exact code ChatGPT writes for the MCP server and for reading secrets isn't documented. After step 1, check the Site's code: the key should only come from the hosted secret, and both tools should return error responses instead of hiding them.

If scheduled tasks can't use the plugin, the fallback is to run the **Task prompt** by hand in a chat each weekend. It takes about a minute, and the same plugin does the publishing.

## References

- [Scheduled tasks](https://help.openai.com/en/articles/10291617)
- [Automations](https://learn.chatgpt.com/docs/automations.md)
- [Creating and using ChatGPT Sites](https://help.openai.com/articles/20001339)
- [Hosting a plugin with ChatGPT Sites](https://help.openai.com/en/articles/20001547)
- [Managing a Site](https://learn.chatgpt.com/docs/sites/managing-a-site)
- [Plugins in ChatGPT](https://help.openai.com/articles/20001256)
- [Custom GPT retirement and migration](https://help.openai.com/articles/20001519)
