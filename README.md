# Runeforge

Software engineering challenges based on current job market demand, three per week: beginner on Monday, intermediate on Wednesday and advanced on Friday (UTC). Each one is researched and written by Claude when someone visits the site; developers sign in with GitHub and share the repositories they build.

Built with Next.js, TypeScript, Firebase Authentication (GitHub), Firestore, the Firebase Admin SDK, and the Claude API.

## Setup

1. Create a Firebase project.
2. **Authentication** → enable the **GitHub** provider. Create a GitHub OAuth app and use the callback URL Firebase shows you. Add your site's domain under **Authorized domains**.
3. **Firestore** → create a database.
4. **Project settings → Service accounts** → generate a private key for the Admin SDK.
5. **Project settings → General** → register a web app to get the client config.
6. Copy `.env.example` to `.env.local` and fill it in:

| Variable                                   | Where it's used | Notes                                                        |
| ------------------------------------------ | --------------- | ------------------------------------------------------------ |
| `FIREBASE_LOGIN_TOKEN`                     | Local CLI / CI  | From `npx firebase-tools login:ci`; also a GitHub secret     |
| `NEXT_PUBLIC_FIREBASE_API_KEY`             | Browser         | Web app config                                               |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`         | Browser         | Web app config                                               |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`          | Browser         | Web app config                                               |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`      | Browser         | Web app config                                               |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Browser         | Web app config                                               |
| `NEXT_PUBLIC_FIREBASE_APP_ID`              | Browser         | Web app config                                               |
| `FIREBASE_PROJECT_ID`                      | Server only     | From the service account JSON; falls back to `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `FIREBASE_CLIENT_EMAIL`                    | Server only     | From the service account JSON                                |
| `FIREBASE_PRIVATE_KEY`                     | Server only     | From the service account JSON, `\n` escaped                  |
| `SCHEDULER_API_KEY`                        | Server only     | Long random string, e.g. `openssl rand -hex 32`              |
| `ANTHROPIC_API_KEY`                        | Server only     | From the Claude Console; used to generate challenges  |

7. Security rules: the project is `runeforge-boseriko-com` (set in `.firebaserc` and the deploy workflow). Run `npx firebase-tools login:ci` and save the token as the `FIREBASE_LOGIN_TOKEN` GitHub secret. From then on, every push to `main` that changes `firestore.rules`, `firestore.indexes.json` or `firebase.json` deploys them. To deploy manually:

```bash
npx firebase-tools deploy --only firestore
```

8. Run the app:

```bash
pnpm install
pnpm dev
```

## Challenge generation

There is no scheduler. Every week has three slots, `<weekId>-mon`, `<weekId>-wed` and `<weekId>-fri` (e.g. `2026-W49-wed`), and each slot opens at 00:00 UTC on its day. When someone opens the homepage:

1. The site lists the open slots after the latest published challenge, up to the 15 most recent (5 weeks).
2. If any are missing, the oldest one is generated after the page is sent. Claude (`claude-opus-5-5`, with web search) researches current job market demand and writes a challenge at that slot's difficulty, with every published challenge listed so it doesn't repeat one.
3. The result is validated with the same rules as the API and saved to `challenges/<slotId>`. Slugs must be unique, so a challenge with the same slug as an existing one is rejected and retried.
4. Visitors see a "forging" notice that refreshes until the challenge appears. Missed slots are filled one at a time, oldest first, on later visits.

Only one generation runs at a time, tracked in `generations/<slotId>`. A failed slot is retried on a visit at least 15 minutes later, at most 3 attempts per slot. After the third failure the slot is skipped; delete `generations/<slotId>` in Firestore to allow new attempts. The prompts live in `src/lib/generate.ts`.

## Manual publishing API

`POST /api/challenges` and `GET /api/challenges` still accept challenges directly with the `SCHEDULER_API_KEY`. See [docs/API.md](docs/API.md).

## Data model

| Collection    | Document ID                         | Written by                                   |
| ------------- | ----------------------------------- | -------------------------------------------- |
| `challenges`  | `<weekId>-<day>` (e.g. `2026-W49-wed`) | Generation, or `POST /api/challenges`     |
| `generations` | `<weekId>-<day>`                    | Generation lock and status                   |
| `users`       | Firebase Auth UID                   | Server action after GitHub sign-in           |
| `submissions` | `<weekId>-<day>--<owner>--<repo>` (lowercased) | Server actions, after verifying the user's ID token |

## Security

- Firestore rules allow public reads and deny all client writes. Every write goes through the Admin SDK on the server.
- Challenges are only created on the server: by generation, or through `POST /api/challenges` with the scheduler API key.
- Submission edits and deletes verify the Firebase ID token and check that the caller owns the submission.
- The submission document ID is derived from the challenge and repository, so the same repository can't be submitted twice to one challenge.
- The GitHub username is read from the GitHub API with the OAuth token from sign-in, not taken from the client.
- The scheduler key, Anthropic API key and Admin credentials are only read on the server and are never sent to the browser.
