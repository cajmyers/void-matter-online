# Void Matter Online

Personal web game hosted on [Firebase Hosting](https://firebase.google.com/docs/hosting).

- **GCP / Firebase project ID:** `void-matter-online` (personal Google account `cajmyers@gmail.com`)
- **Site:** `apps/web` (Vite, React, TypeScript) builds to `apps/web/dist`, which `firebase.json` serves

## Develop

Once per machine, enable pnpm through corepack (the repo pins pnpm 10 in `package.json`):

```bash
corepack enable
pnpm install
```

```bash
pnpm dev              # http://localhost:5173, includes the /dev/* pages
pnpm test             # vitest
pnpm typecheck
pnpm lint
```

Pages (hash routes): `#/` the table, `#/dev/style` the Holo tactical style reference, `#/dev/gallery`, `#/dev/lab`.
There is one theme (Holo tactical), defined in `apps/web/src/theme/theme.css`.

## Builds

- `pnpm build:preview` includes the `/dev/*` pages, for review on a URL.
- `pnpm build` is the production build and strips them.

## One-time Firebase CLI (personal account)

Work Firebase login (`cmyers@telana.com`) cannot manage this project. Once per machine:

```bash
~/dev/projects/personal/setup-firebase-once.sh
```

## Share a URL for review

Needs the one-time Firebase login above. This builds the preview build and publishes it to a temporary Firebase Hosting preview channel (30 days), printing a URL:

```bash
pnpm deploy:preview
```

## Release deploy

### GitHub (staging → main → live)

1. Merge feature work into **`staging`** (open PRs target `staging`, not `main`).
2. Open a pull request **`staging` → `main`** (reuse the same release PR each time if you like; sync the branch when staging moves).
3. Wait for the **CI** workflow on that PR to pass.
4. Add the **`deploy`** label to the PR. That triggers [**Deploy production**](.github/workflows/deploy-production.yml), which merges the PR into `main` and runs `pnpm deploy:release` to Firebase Hosting.

Live URL: `https://void-matter-online.web.app` (and `.firebaseapp.com`).

### Site sign-in (production / preview builds)

Hosted builds require **Google sign-in** (Firebase Auth). Local `pnpm dev` skips auth unless `VITE_REQUIRE_AUTH=true` in `apps/web/.env.development.local`.

**Firebase Console (one-time):** [Authentication](https://console.firebase.google.com/project/void-matter-online/authentication) → **Sign-in method** → enable **Google**. Under **Settings → Authorized domains**, ensure `void-matter-online.web.app` is listed (Hosting on the same project usually adds it).

Signed-in users appear under **Authentication → Users**. The app also logs sign-in to the browser console (`[Void Matter auth] signed in`, with email and uid).

**Note:** This is a **client-side gate** for a private preview—not DRM. It keeps casual visitors out; do not treat it as a secrets vault.

**One-time GitHub setup**

- Repository secret **`FIREBASE_SERVICE_ACCOUNT`**: JSON key for a Google service account that can deploy Hosting on project `void-matter-online` (Firebase console → Project settings → Service accounts → Generate new private key). Grant **Firebase Hosting Admin** (or use the default Firebase admin SA for the project).
- Label **`deploy`** on the repo ([Labels](https://github.com/cajmyers/void-matter-online/labels)) — create it if missing (e.g. green `#0E8A16`).
- Optional: branch protection on `main` requiring the **CI** check before merge.
- **Bootstrap:** GitHub reads `pull_request` workflows from **`main`**. The first time, get `.github/workflows/` onto `main` (e.g. merge a small PR or your first `staging` → `main` merge without the label). After that, use the **`deploy`** label on release PRs.

### Manual (local)

From this directory (under `~/dev/projects/personal/` so gcloud + Firebase use personal credentials):

```bash
pnpm deploy:release   # production build, then firebase deploy --only hosting
```

## Docs

Game rules code does not exist yet (only the look-and-feel stage is under way); `docs/` is the specification. Start with `design-decisions.md` (authoritative rules, with stable ruling IDs; section 15 is the latest).

- `docs/design-decisions.md`: rules and rulings
- `docs/content-data.md`: card lists, enemy decks and the first content slice (proposed)
- `docs/implementation-plan.md`: staged build plan (look and feel first, then engine, economy, combat)
- `docs/technical-proposal.md`: architecture, saves, map and build order
- `docs/tooling-decisions.md`: front-end stack and tooling
- `docs/combat-reference.md`: old simulator notes (stale; read its banner first)
- `docs/analysis/`: analysis scripts (for example `node docs/analysis/gate-graph-sim.js`)
- `docs/Void Matter.pdf`: the old rulebook (seed data only)

## License

Private — all rights reserved unless otherwise noted.
