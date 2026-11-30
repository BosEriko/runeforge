# Runeforge

Software engineering challenges based on current job market demand, three per week: beginner on Monday, intermediate on Wednesday and advanced on Friday (UTC). Challenges come from the [Runeforge API](https://runeforge-api.boseriko.chatgpt.site) and are kept in Firestore; developers sign in with GitHub and share the repositories they build.

Built with Next.js, TypeScript, Firebase Authentication (GitHub), Firestore, and the Firebase Admin SDK.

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

7. Security rules: the project is `runeforge-boseriko-com` (set in `.firebaserc` and the deploy workflow). Run `npx firebase-tools login:ci` and save the token as the `FIREBASE_LOGIN_TOKEN` GitHub secret. From then on, every push to `main` that changes `firestore.rules`, `firestore.indexes.json` or `firebase.json` deploys them. To deploy manually:

```bash
npx firebase-tools deploy --only firestore
```

8. Run the app:

```bash
pnpm install
pnpm dev
```

## Challenges

Challenges are written by the [Runeforge API](https://runeforge-api.boseriko.chatgpt.site), which publishes three per week at 00:00 UTC (08:00 in Manila): `<weekId>-mon` (beginner), `<weekId>-wed` (intermediate) and `<weekId>-fri` (advanced). It only keeps its 12 newest, so this site copies them into Firestore and keeps them there for good.

1. **Firestore** is the permanent copy. When the homepage is opened and the newest opened slot isn't in Firestore yet, the site fetches `GET /api/challenges` from the Runeforge API and saves every challenge it doesn't have. Stored challenges are never updated or deleted, even after the API drops them. The fetch happens at most once a minute per server instance.
2. **Next.js** caches the Firestore reads with `unstable_cache` and the `challenges` tag (`src/lib/catalog.ts`). The homepage list is cached per slot, so it refreshes on its own when the next slot opens; challenge pages are cached by ID. A list missing the newest slot isn't cached, so it is retried on the next visit. `POST /api/challenges` clears the tag after publishing.
3. **`GET /ping`** replies `pong` and, after responding, fetches the Runeforge API and stores any new challenges, then clears the tag if something was added. Point an uptime monitor or cron at it to pull challenges in even when nobody visits. The fetch runs at most once a minute per server instance.

## Manual publishing API

`POST /api/challenges` and `GET /api/challenges` still accept challenges directly with the `SCHEDULER_API_KEY`. See [docs/API.md](docs/API.md).

## Data model

| Collection    | Document ID                         | Written by                                   |
| ------------- | ----------------------------------- | -------------------------------------------- |
| `challenges`  | `<weekId>-<day>` (e.g. `2026-W49-wed`) | Sync from the Runeforge API, or `POST /api/challenges` |
| `users`       | Firebase Auth UID                   | Server action after GitHub sign-in           |
| `submissions` | `<weekId>-<day>--<owner>--<repo>` (lowercased) | Server actions, after verifying the user's ID token |
| `sparks` | `<submissionId>--<uid>` | Server actions; keeps `sparkCount` on the submission in sync |
| `follows` | `<followerUid>--<followeeUid>` | Server actions |
| `comments` | auto ID | Server actions; keeps `commentCount` on the submission in sync, hidden after 3 reports |
| `reports` | `<commentId>--<uid>` | Server actions |

## Security

- Firestore rules allow public reads and deny all client writes. Every write goes through the Admin SDK on the server.
- Challenges are only created on the server: by the sync from the Runeforge API, or through `POST /api/challenges` with the scheduler API key.
- Submission edits and deletes verify the Firebase ID token and check that the caller owns the submission.
- The submission document ID is derived from the challenge and repository, so the same repository can't be submitted twice to one challenge.
- The GitHub username is read from the GitHub API with the OAuth token from sign-in, not taken from the client.
- The scheduler key, Anthropic API key and Admin credentials are only read on the server and are never sent to the browser.
