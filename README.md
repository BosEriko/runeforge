# Runeforge

Weekend-sized software engineering challenges based on current job market demand. An external scheduler publishes one challenge per week; developers sign in with GitHub and share the repositories they build.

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

## Scheduler API

See [docs/API.md](docs/API.md) for the `POST /api/challenges` and `GET /api/challenges` contract.

- [SCHEDULE.md](SCHEDULE.md): what the weekly ChatGPT run does, and the task prompt.
- [SETUP.md](SETUP.md): how to connect ChatGPT to the API through a ChatGPT Site.

## Data model

| Collection    | Document ID                         | Written by                                   |
| ------------- | ----------------------------------- | -------------------------------------------- |
| `challenges`  | `weekId` (e.g. `2026-W49`)          | `POST /api/challenges`                       |
| `users`       | Firebase Auth UID                   | Server action after GitHub sign-in           |
| `submissions` | `<weekId>--<owner>--<repo>` (lowercased) | Server actions, after verifying the user's ID token |

## Security

- Firestore rules allow public reads and deny all client writes. Every write goes through the Admin SDK on the server.
- `POST /api/challenges` is the only way to create challenges and requires the scheduler API key.
- Submission edits and deletes verify the Firebase ID token and check that the caller owns the submission.
- The submission document ID is derived from the challenge and repository, so the same repository can't be submitted twice to one challenge.
- The GitHub username is read from the GitHub API with the OAuth token from sign-in, not taken from the client.
- The scheduler key and Admin credentials are only read on the server and are never sent to the browser.
