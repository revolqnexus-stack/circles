# Progress

## M0: Foundation (in review)

Built:

- Supabase config (`supabase/config.toml`): signups off, magic links expire in 15 min.
- Migrations: all §4 tables, RLS + privileges, settings defaults. **Pushed to project `nokklqtpbqayyhpnaoiz`.**
- RLS tests `tests/rls/*_test.sql` (structure, host, admin, anon/stranger) and an independent production-safe check `supabase/snippets/rls_sanity_check.sql`.
- Seed `supabase/seed.sql`: 1 org, 1 event, 100 members and registrations, 2 hosts, 1 season, 3 circles of 6, 6 sessions each, deposits, consents. Local only.
- Next.js 16 app: Tailwind 4, shadcn-style `Button`/`Input`/`Label`, base layout, public home, `/login` (magic link), `/auth/confirm`, `/auth/signout`, `/admin` (admin role checked against `public.staff`), `/no-access`.
- next-intl scaffold: `messages/en.json`, `messages/ml.json` (falls back to English).
- Unit tests (Vitest): admin access decision, open-redirect guard, login schema, env parsing, i18n fallback.
- CI `.github/workflows/ci.yml`: lint, typecheck, unit tests, build; RLS tests against Supabase's Postgres via the CLI.

Verified in the build sandbox (registry and network blocked; packages from a local npm cache, with local stand-ins for `next-intl` and `server-only`):

- `tsc --noEmit` clean, `eslint .` clean, 12/12 unit tests pass, `next build --webpack` succeeds.

Not yet verified:

- RLS tests have not run anywhere. Run `bash scripts/test-rls.sh` locally (needs Homebrew Postgres) or let CI run them.
- Admin login, non-admin block and logged-out redirect against the real project (needs a browser and network).
- CI has not run (repo not on GitHub yet).
- Build with the real `next-intl` package and Turbopack (the default `next build`).

Done when: an admin can log in, a non-admin is blocked from `/admin`, CI is green.

## Design system (in review)

Built:

- `DESIGN.md` saved at the repo root.
- Tokens in `src/app/globals.css` (light default, dark via `prefers-color-scheme`, `data-theme` override), mapped to Tailwind utilities.
- Fonts: Plus Jakarta Sans (400–700) and Instrument Serif italic via `next/font/google`, latin subset, with system fallbacks.
- Components in `src/components/circles/`: `CircleRing` (+ `CircleMark` logo), `Avatar`, `Chip`/`ChipGroup`, `StepFlow`, `EventCard`; `Button` restyled in `src/components/ui/button.tsx`.
- `/design` page: every component in light and dark side by side.
- Existing pages (home, login, admin, no-access) switched to the tokens.
- Tests: contrast for every text/background pair the UI uses in both themes; avatar colour, initials and ring geometry.

Verified in sandbox: lint, typecheck, 6 test files pass, `next build --webpack` with mocked font downloads; compiled CSS contains the token utilities.
Not verified: how it looks. Nothing has been rendered in a browser yet.
