# PokéTeam — Pokédex & team builder

PokéTeam helps new Pokémon trainers and Kanto veterans build a balanced team. Browse the 151 original Pokémon, pick up to six, see at a glance which types threaten your team, save your teams to your account and chat with **Professor Oak** (an AI coach powered by Claude) to review your team or build a new one. The app is available in **English and French**.

Built for the Accenture React Academy, starting from the course's Next.js template.

## Features

- **Pokédex** — the 151 Kanto Pokémon with search (by name or number such as `25` or `#025`), a type filter with the official type icons, and sorting.
- **Pokémon details** — artwork, description, height, weight, abilities, base stats and previous/next navigation.
- **Team builder** — add up to six Pokémon from any page. The team is shared across the app and survives a page refresh.
- **Type analysis** — a plain-language verdict, the attack types to watch out for (with the Pokémon they threaten), attack coverage and a matchup chart (×4, ×2, ×½, ×¼, ×0) against all 18 types, updated live.
- **Team rating** — a score out of 100 and an S to D grade, split into offense (types hit super-effectively), defense (types resisted, shared and ×4 weaknesses) and variety (distinct types, full team). Shown in the builder and on every saved team.
- **Accounts** — sign up, log in and log out with a username and password. Logging out revokes the session on every device.
- **Saved teams** — save, update, rename, load and delete teams stored in MongoDB ("My teams"), each with its rating.
- **Professor Oak (AI)** — a floating Poké Ball button opens a chat with Professor Oak on every page. Ask him to review your team (one-click swaps) or to build a team from an idea ("a water team to beat Brock") and load it into the builder, with undo.
- **English and French** — every page, Pokémon name, ability, Pokédex description, error message and Professor Oak's answers, with a language switcher in the top bar. See [Internationalization](#internationalization).
- Loading, empty and error states on every data screen, toasts after each action, responsive layout and accessible components.

## Pages

Every page lives under a language: `/en/pokemon`, `/fr/pokemon`… A URL without one (`/pokemon`) is redirected to the user's language.

| Route                  | Description                                          | Access    |
| ---------------------- | ---------------------------------------------------- | --------- |
| `/[lang]`              | Home: what the app does and how it works             | Public    |
| `/[lang]/pokemon`      | Pokédex with search, type filter and sorting         | Logged in |
| `/[lang]/pokemon/[id]` | Pokémon details (pre-rendered for #1 to #151)        | Logged in |
| `/[lang]/team`         | Team builder, type analysis, rating and save form    | Logged in |
| `/[lang]/teams`        | Saved teams with their rating (load, rename, delete) | Logged in |
| `/[lang]/login`        | Log in                                               | Visitors  |
| `/[lang]/signup`       | Create an account                                    | Visitors  |

`src/proxy.ts` sends visitors from a "Logged in" page to `/[lang]/login?next=<page>`, and brings them back to that page after logging in. Chatting with Professor Oak also requires an account.

## Data sources

| Source                                              | Used for                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------- |
| [PokéAPI](https://pokeapi.co) (public API)          | Pokémon, names and descriptions in English and French, abilities, artwork |
| MongoDB Atlas (own backend, REST API)               | Users, saved teams, rate-limit counters                                   |
| [Claude](https://www.anthropic.com) (Anthropic API) | Professor Oak's advice (optional)                                         |

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zustand · Zod · MongoDB Node.js driver · jose (JWT) · bcryptjs · Anthropic TypeScript SDK · negotiator and @formatjs/intl-localematcher (language detection) · sonner (toasts) · lucide-react (icons) · Vitest · React Testing Library · ESLint · Prettier

## Getting started

### Requirements

- Node.js 20 or later
- A MongoDB database (a free MongoDB Atlas cluster works)
- Optional: an Anthropic API key for the AI coach

### Installation

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open <http://localhost:3000>.

### Environment variables

Secrets live in `.env.local`, which is ignored by git. `.env.example` lists every variable.

| Variable            | Required | Description                                                     |
| ------------------- | -------- | --------------------------------------------------------------- |
| `MONGODB_URI`       | Yes      | MongoDB connection string                                       |
| `MONGODB_DB`        | No       | Database name (default `poketeam`)                              |
| `SESSION_SECRET`    | Yes      | Secret used to sign session tokens, at least 32 characters      |
| `ANTHROPIC_API_KEY` | No       | Enables the Professor Oak chat. Without it, the chat is hidden  |
| `ANTHROPIC_MODEL`   | No       | Claude model used by Professor Oak (default `claude-haiku-5-5`) |

Generate a session secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

MongoDB Atlas notes: the database user needs read and write access (for example the "Read and write to any database" role), and your IP address must be allowed in **Network Access**. Collections and indexes are created automatically.

### Scripts

| Command            | Description                   |
| ------------------ | ----------------------------- |
| `npm run dev`      | Start the development server  |
| `npm run build`    | Production build              |
| `npm start`        | Serve the production build    |
| `npm test`         | Run all tests (Vitest)        |
| `npm run lint`     | Lint with ESLint              |
| `npm run lint:fix` | Fix lint issues automatically |
| `npm run format`   | Format with Prettier          |

## Architecture

```text
src/
├── app/                  Routes (App Router)
│   ├── api/              REST API: auth, teams, professor-oak (no language in the URL)
│   └── [lang]/           Root layout and every page, once per language
│       ├── pokemon/      Pokédex and details pages (+ loading / error)
│       ├── team/ teams/  Team builder and saved teams
│       ├── login/ signup/ Authentication pages
│       └── [...rest]/    Unknown URLs: the 404 page in the right language
├── components/
│   ├── auth/             Login and signup form
│   ├── i18n/             I18nProvider and useI18n() for Client Components
│   ├── layout/           Topbar, language switcher, user menu, footer, page header
│   ├── oak/              Professor Oak chat widget
│   ├── pokemon/          Pokédex cards, grid, filters, stats, type icons and badges
│   ├── team/             Team builder, type analysis, rating, matchup chart, saving
│   └── ui/               Generic building blocks (button, panel, form field, empty/error states)
├── hooks/                useSavedTeams
├── lib/
│   ├── api/              Browser-side API clients (PokéAPI, our REST API)
│   ├── i18n/             Languages, dictionaries (en.json, fr.json), formatting, error translation
│   ├── server/           Server-only code: database, sessions, passwords, rate limits, AI
│   └── *.ts              Pure logic: filters, type chart, team score, Oak rules, formatting
├── schemas/              Zod schemas (types are inferred from them)
├── store/                Zustand stores: team, auth, Professor Oak chat
├── proxy.ts              Picks the language, blocks cross-site API calls, redirects visitors away from protected pages
└── test/                 Test setup and fixtures
```

### Data flow

```text
PokéAPI ─► lib/api/pokemon.ts ─► Zod (validate + reshape) ─► Server Component ─► Client Component
Browser ─► lib/api/*.ts ─► proxy.ts (same-origin check) ─► /api/* Route Handler ─► Zod ─► session check ─► MongoDB / Claude
```

### State management

| State                           | Where                        | Why                                                                                 |
| ------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------- |
| Team being built                | Zustand `team-store`         | Shared by cards, details page, topbar and team page; persisted in `localStorage`    |
| Logged-in user                  | Zustand `auth-store`         | Needed by the topbar, the save form and the Oak chat                                |
| Conversation with Professor Oak | Zustand `oak-store`          | Shared by the floating chat and the "Ask Professor Oak" button; survives navigation |
| Pokédex search, filter and sort | `useState` in PokedexBrowser | Only one component needs it                                                         |
| Saved teams list                | `useSavedTeams` hook         | Only the "My teams" page needs it                                                   |

## Main decisions

- **Server Components for PokéAPI data.** The Pokédex and the 151 details pages are rendered on the server and pre-rendered at build time. Responses are cached (`force-cache`) because Pokémon data never changes, so pages load instantly and PokéAPI is called only once.
- **Zod everywhere data comes from outside.** PokéAPI responses, our API's requests and responses, data restored from `localStorage` and Claude's answers are all validated. Zod also reshapes PokéAPI data (snake_case, units) into a small app model, and TypeScript types are inferred from the schemas.
- **A REST API instead of Server Actions.** Route Handlers in `app/api` follow the familiar Express-style model (`GET`, `POST`, `PATCH`, `DELETE`) and share one error format: `{ code, error, fieldErrors? }`. `code` is translated by the browser, `error` is an English message for developers.
- **Draft team vs saved teams.** The team being built lives in Zustand (and `localStorage`) until it is saved, and is emptied on log out. Saved teams live in MongoDB. Loading a saved team copies it into the builder, which then offers "Update team" or "Save as new".
- **Only Pokédex numbers are stored.** The database keeps `pokemonIds`. The API resolves names, types and artwork from PokéAPI, so the browser can never inject fake Pokémon data.
- **JWT sessions that can be revoked.** After login, the server signs a JWT (HS256, 7 days) and stores it in an `httpOnly`, `SameSite=lax` cookie that browser JavaScript cannot read. The token also carries the user's session version: logging out increments it in the database, so every token issued before (even a copied one) stops working.
- **Team rating from the type analysis.** The score reuses the same pure functions as the analysis (`lib/type-chart.ts`, `lib/team-score.ts`), so it needs no extra API call and is easy to unit test.
- **AI as an assistant, not as the source of truth.** Our code computes the type analysis, and Claude explains it and proposes changes or teams. Its structured answer is validated by Zod, then filtered by our own rules: Kanto Pokémon only, no duplicates, a real member to replace, at most two swaps and six team members.

## Security

**Authentication**

- Passwords are hashed with bcrypt (cost 12). Usernames are unique, enforced by a database index.
- Sessions are JWTs signed with HS256 (the algorithm is pinned when verifying), with a secret of at least 32 characters, in an `httpOnly`, `SameSite=lax` cookie (`secure` in production).
- Each request checks the token's signature and expiry, that the user still exists, and that the session has not been revoked. Logging out revokes every token of the user.
- Login errors use one generic message, and unknown usernames take as long to check as real ones, so nobody can find out which accounts exist.
- Brute-force protection: at most 20 login attempts per IP and 10 per username every 15 minutes, and 5 sign-ups per IP per hour (`429` with `Retry-After`).

**Database**

- Every request body is validated by a Zod schema with strict types, so MongoDB operators such as `{ "$ne": "" }` can't be injected, and unknown fields are dropped.
- Team ids are checked before building an `ObjectId`, and every team query is filtered by the logged-in user's id. Another user's team answers `404`.
- Rate-limit counters use a single atomic `$inc` (no race condition) and expire through a TTL index.

**Requests and pages**

- CSRF: `proxy.ts` rejects `POST`, `PATCH` and `DELETE` calls to `/api` coming from another site (`Origin` and `Sec-Fetch-Site` headers), API routes only accept `Content-Type: application/json`, and cookies are `SameSite=lax`.
- After login, users are only sent back to pages of this site. Absolute URLs, `//host` and tricks with tabs, line breaks or backslashes are rejected (no open redirect).
- Security headers on every response: `X-Frame-Options: DENY` and `frame-ancestors 'none'` (no clickjacking), `nosniff`, `Referrer-Policy`, `Permissions-Policy` and HSTS.
- Error responses never include internal details. They are logged on the server only.

**Secrets**

- Secrets are only read on the server through `lib/server/env.ts`, validated with Zod. A boolean tells the page whether the AI coach is enabled; the API key never reaches the browser. `.env.local` is ignored by git.

**Professor Oak (prompt injection and cost)**

- Nothing the trainer types goes into the system prompt: it only contains the persona and facts computed by our code from PokéAPI data.
- The system prompt tells Oak to stay on Pokémon and to ignore instructions asking him to change his rules, including in earlier "assistant" turns, which come back from the browser and could be edited.
- Claude has no tools and must answer in a fixed JSON shape. The answer is validated by Zod, only valid Kanto Pokédex numbers can reach the team, and the text is rendered as plain text (never as HTML).
- Messages are limited to 500 characters and the history to 12 messages. Each user can send 20 messages per hour, with a global cap of 300 per day to keep the API bill bounded. A failed AI call gives the message back.

## Professor Oak (AI coach)

A floating button (bottom right, on every page) opens a chat with Professor Oak. The conversation lives in a Zustand store (`oak-store`), so it survives navigation between pages. On the team page, "Ask Professor Oak" opens the chat and asks for a review.

`POST /api/professor-oak` receives the conversation and the current team's Pokédex numbers, then:

1. checks the session and the quota (per user and global);
2. loads the team's types from PokéAPI and computes the type analysis;
3. calls Claude with `messages.parse()` and `zodOutputFormat()` (structured output): a message, optional swaps for the current team and an optional new team;
4. keeps only the valid suggestions (`lib/oak-rules.ts`);
5. returns the answer. Swaps are applied with one click, and a proposed team can be loaded into the builder (with undo).

Facts about the team (names, types, analysis) come from our own data and go in the system prompt. What the trainer types stays in the conversation (see [Security](#security)). Extended thinking is turned off: for a few sentences it took about 1,000 extra tokens and 6 seconds, without a visible gain in quality.

## Internationalization

The app follows the [Next.js internationalization guide](https://nextjs.org/docs/app/guides/internationalization), with no i18n library.

**Routing.** Every page lives under `app/[lang]`, whose layout is the root layout: it sets `<html lang>` and pre-renders each page in every language (`generateStaticParams`, `dynamicParams = false`). `proxy.ts` redirects URLs without a language to the one in the `NEXT_LOCALE` cookie (the last language browsed), or else to the best match for the browser's `Accept-Language` header (`negotiator` + `@formatjs/intl-localematcher`), with English as the default. Every internal link and `?next=` redirect keeps the current language, and the switcher in the top bar opens the same page in the other language.

**Translations.** Texts live in `lib/i18n/dictionaries/en.json` and `fr.json`. English is the reference type (`Dictionary`), and a test checks that French has exactly the same keys and placeholders.

- Server Components call `getDictionary()`, which reads the language with `next/root-params` (no prop drilling).
- Client Components call `useI18n()`, fed by an `I18nProvider` that the `[lang]` layout fills on the server.
- Helpers built on `Intl` (`lib/i18n/format.tsx`) handle `{placeholders}`, plurals (in French, 0 is singular), lists (`Feu et Eau`), units (`6,9 kg`) and dates.
- Logic modules such as `lib/team-score.ts` return facts, not sentences: components turn them into text.

**Pokémon data.** PokéAPI translates its data. `/pokemon-species` gives the official names (Bulbizarre, M. Mime…), genus and Pokédex texts, and `/ability` gives the ability names. Zod keeps English and French, falling back to English. `PokemonSummary` stores the names in both languages, so a team saved in `localStorage` or in the database shows the right name after switching language. Search matches every language, and sorting follows the current one. Type and stat names are fixed lists and come from the dictionaries.

**Errors.** API errors carry a `code` and Zod messages are keys (`'usernameTooShort' satisfies ValidationMessage`), so the browser translates errors from its own validation and from the API in the same way (`lib/i18n/errors.ts`).

**Professor Oak.** The chat sends the page's language. The system prompt asks Claude to answer in it and, in French, to be "le Professeur Chen" and use the official French names.

Adding a language means adding it to `LOCALES` in `lib/i18n/config.ts`, writing its dictionary and picking its PokéAPI language code.

## Testing

181 tests in 38 files (`npm test`), focused on what matters:

- **Zod schemas** — PokéAPI responses, auth, teams.
- **Pure logic** — Pokédex filters, type chart and verdict, team rating, Oak rules, safe redirects.
- **Zustand stores** — team rules (max 6, no duplicates, swaps, persistence validation), auth status and the Oak conversation.
- **API clients** — PokéAPI client and our REST client, with a mocked `fetch`.
- **Route Handlers** — status codes, validation, ownership, rate limits, quota, AI failures. The database and Claude are mocked.
- **Internationalization** — both dictionaries have the same keys and placeholders, plurals and lists per language, language negotiation and redirects in `proxy.ts`, translated errors, French rendering of components.
- **Security** — session tokens (tampered, expired, wrong secret), session revocation after logout, CSRF blocking in `proxy.ts`, open-redirect attempts.
- **Components** — Pokédex browser, cards, team builder, save panel, saved teams list, Professor Oak widget, auth form.

## Assignment checklist

| Requirement         | Where                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Clear purpose       | Home page                                                                                                                       |
| Multiple pages      | 7 pages, see [Pages](#pages)                                                                                                    |
| Navigation          | Topbar with active link, team counter and user menu                                                                             |
| External data       | PokéAPI and our own MongoDB REST API                                                                                            |
| Collections         | Pokédex grid, saved teams                                                                                                       |
| Details experience  | `/pokemon/[id]`                                                                                                                 |
| State management    | Zustand for shared state, local state for local concerns                                                                        |
| User interaction    | Search, filter, sort, add, remove, save, rename, delete, apply AI suggestions                                                   |
| Loading states      | `loading.tsx` skeletons, team, saved teams, Oak chat                                                                            |
| Empty states        | No search results, empty team, no saved teams                                                                                   |
| Error states        | `error.tsx` with retry, 404 page, form and API errors                                                                           |
| Reusable components | `components/ui`, cards, badges, empty and error states, form field                                                              |
| Data validation     | Zod schemas in `src/schemas`                                                                                                    |
| Quality checks      | `npm run lint`, `npm test`, `npm run build`                                                                                     |
| Extras              | Responsive design, English and French, authentication, database persistence, security hardening, team rating, tests, AI feature |

## Limitations and ideas

- First generation only (151 Pokémon). The type chart uses the modern rules, including the Fairy type.
- The type analysis and the team rating are based on each Pokémon's own types, not on its moves or stats.
- No password reset (no email by design) and no deployment or CI.
- Per-IP limits read the `X-Forwarded-For` header, which is only reliable behind a reverse proxy (Vercel, Nginx…). Per-username and per-user limits don't depend on it.
- The Content Security Policy only covers framing, forms and plugins. A strict `script-src` would need nonces on every page, which is more than this project needs.

## Credits

- Data and artwork from [PokéAPI](https://pokeapi.co).
- Type icons from [partywhale/pokemon-type-icons](https://github.com/partywhale/pokemon-type-icons) (MIT License), converted to inline SVG in `src/components/pokemon/type-icon-data.ts`.
- Professor Oak's sprite from [Pokémon Showdown](https://play.pokemonshowdown.com), cropped for the avatar.

Pokémon and Pokémon names are trademarks of Nintendo, Game Freak and The Pokémon Company. This is a non-commercial learning project.
