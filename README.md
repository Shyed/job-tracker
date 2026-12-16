# Job Tracker

Track job applications from the first submission through interviews and offers. Search by company, title or notes, then use a status count to narrow the list.

[Try the demo without signing in](https://shyed.github.io/sheila-portfolio/demos/job-tracker.html?demo=1) · [Watch the 31-second walkthrough](https://shyed.github.io/sheila-portfolio/videos/job-tracker.webm) · [Open the hosted app](https://job-tracker-five-phi.vercel.app/) · [Explore the database schema](supabase/schema.sql)

![Job Tracker dashboard showing seven sample roles and interview dates](docs/dashboard.png)

## Try a real workflow with fictional data

Select **Try demo** on the sign-in page or append `?demo=1` to the app URL. An installation without Supabase settings opens the demo automatically.

1. Select **Applied** and search for **Northline**.
2. Choose the pencil beside Northline Studio. Change the status to **Interview**, add a date and update the notes.
3. Save, then select **Interview**. The count increases and the same application displays the new details.
4. Refresh to check the saved change. **Reset** restores the seven examples.

The demo keeps changes in the current tab with session storage. Browsers that block storage can still try the app in memory, but refreshing then resets edits. Signing in uses a separate Supabase store.

## Run locally

Use Node.js 22.13 or newer in the 22.x line and npm.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To make a single offline HTML file, run `npm run build:demo` and open `dist/demo.html` directly. The portable build contains only the demo and its assets. Generate it **after** the normal production build, which replaces the contents of `dist`.

### Optional account setup

1. For a new test project, review and apply [schema.sql](supabase/schema.sql) in Supabase. It creates a table, an index and row-level access policies. For an existing database, compare its columns and policies before planning a migration.
2. Enable email/password sign-in. Copy [the sample configuration](.env.example) to `.env.local` and fill in the project URL and browser publishable key. Keep private or service-role keys out of client code.
3. Restart Vite. For Vercel, supply the same two public settings before building. Run `npm run build` and serve `dist`. Verify sign-in, editing, sign-out and the demo separately in a test environment.

## Design choices

- **React and TypeScript** share a dashboard and editor between account and demo modes. The two [data stores](src/applications.ts) implement the same list, save and delete operations.
- **Save behavior** waits for the database to return the saved record before changing the dashboard. A failed save leaves the draft open. A second tab gets changes on reload.
- **PostgreSQL** filters by owner with row-level security. The [Supabase adapter](src/supabase.ts) also scopes requests to the active user. The demo entry loads without initializing the account client.
- **Search and status counts** run in the browser, which keeps a personal list responsive. Larger datasets would benefit from server-side search and pagination.

## Checks

```sh
npm run lint
npm test
npm run build
npm run build:demo
npx playwright install chromium
npm run test:e2e
```

[GitHub Actions](.github/workflows/ci.yml) runs these checks for pushes and pull requests. Vitest covers the edit and cancel paths, a failed save, search, filtering, validation, deletion and ownership filters. A [database test](src/rls.test.js) applies the SQL to in-memory PostgreSQL with synthetic identities. It checks the example policy independently of any hosted deployment.

[Playwright](e2e/demo.spec.js) checks a desktop edit and reload with networking disabled, plus a small-screen search and editor flow. To recreate the video, run `node scripts/walkthrough.mjs` after building the offline demo and installing Chromium.

Built by [Sheila Demonteverde](https://github.com/Shyed).
