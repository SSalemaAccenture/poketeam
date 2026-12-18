# PokéTeam — Pokédex & team builder

PokéTeam helps new Pokémon trainers and Kanto veterans build a balanced team. Browse the 151 original Pokémon, pick up to six, see at a glance which types threaten your team, save your teams to your account and chat with **Professor Oak** (an AI coach powered by Claude) to review your team or build a new one.

Built for the Accenture React Academy, starting from the course's Next.js template.

## Features

- **Pokédex** — the 151 Kanto Pokémon with search (by name or number such as `25` or `#025`), type filter and sorting.
- **Pokémon details** — artwork, description, height, weight, abilities, base stats and previous/next navigation.
- **Team builder** — add up to six Pokémon from any page. The team is shared across the app and survives a page refresh.
- **Type analysis** — a plain-language verdict, the attack types to watch out for (with the Pokémon they threaten), attack coverage and a matchup chart (×4, ×2, ×½, ×¼, ×0) against all 18 types, updated live.
- **Team rating** — a score out of 100 and an S to D grade, split into offense (types hit super-effectively), defense (types resisted, shared and ×4 weaknesses) and variety (distinct types, full team). Shown in the builder and on every saved team.
- **Accounts** — sign up and log in with a username and password.
- **Saved teams** — save, update, rename, load and delete teams stored in MongoDB ("My teams").
- **Professor Oak (AI)** — a floating chat available on every page. Ask him to review your team (one-click swaps) or to build a team from an idea ("a water team to beat Brock") and load it into the builder.
- Loading, empty and error states on every data screen, toasts after each action, responsive layout and accessible components.

## Pages

| Route           | Description                                   | Access    |
| --------------- | --------------------------------------------- | --------- |
| `/`             | Home: what the app does and how it works      | Public    |
| `/pokemon`      | Pokédex with search, type filter and sorting  | Public    |
| `/pokemon/[id]` | Pokémon details (pre-rendered for #1 to #151) | Public    |
| `/team`         | Team builder, type analysis and save form     | Public \* |
| `/teams`        | Saved teams (load, rename, delete)            | Logged in |
| `/login`        | Log in                                        | Visitors  |
| `/signup`       | Create an account                             | Visitors  |

\* Saving a team and chatting with Professor Oak require an account.

## Data sources

| Source                                              | Used for                                  |
| --------------------------------------------------- | ----------------------------------------- |
| [PokéAPI](https://pokeapi.co) (public API)          | Pokémon, species descriptions and artwork |
| MongoDB Atlas (own backend, REST API)               | Users, saved teams, AI usage quota        |
| [Claude](https://www.anthropic.com) (Anthropic API) | Professor Oak's advice (optional)         |

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zustand · Zod · MongoDB Node.js driver · jose (JWT) · bcryptjs · Anthropic TypeScript SDK · sonner (toasts) · lucide-react (icons) · Vitest · React Testing Library · ESLint · Prettier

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
│   ├── api/              REST API: auth, teams, professor-oak
│   ├── pokemon/          Pokédex and details pages (+ loading / error)
│   ├── team/ teams/      Team builder and saved teams
│   └── login/ signup/    Authentication pages
├── components/
│   ├── auth/             Login and signup form
│   ├── layout/           Topbar, user menu, footer, page header
│   ├── oak/              Professor Oak chat widget
│   ├── pokemon/          Pokédex cards, grid, filters, stats, type icons and badges
│   ├── team/             Team builder, type analysis, matchup chart, saving
│   └── ui/               Generic building blocks (button, form field, empty/error states)
├── hooks/                useSavedTeams
├── lib/
│   ├── api/              Browser-side API clients (PokéAPI, our REST API)
│   ├── server/           Server-only code: database, sessions, passwords, AI
│   └── *.ts              Pure logic: filters, type chart, Oak rules, formatting
├── schemas/              Zod schemas (types are inferred from them)
├── store/                Zustand stores: team, auth
├── proxy.ts              Redirects visitors away from protected pages
└── test/                 Test setup and fixtures
```

### Data flow

```text
PokéAPI ─► lib/api/pokemon.ts ─► Zod (validate + reshape) ─► Server Component ─► Client Component
Browser ─► lib/api/*.ts ─► /api/* Route Handler ─► Zod ─► session check ─► MongoDB / Claude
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
- **A REST API instead of Server Actions.** Route Handlers in `app/api` follow the familiar Express-style model (`GET`, `POST`, `PATCH`, `DELETE`) and share one error format: `{ error, fieldErrors? }`.
- **Draft team vs saved teams.** The team being built lives in Zustand and works without an account. Saved teams live in MongoDB. Loading a saved team copies it into the builder, which then offers "Update team" or "Save as new".
- **Only Pokédex numbers are stored.** The database keeps `pokemonIds`. The API resolves names, types and artwork from PokéAPI, so the browser can never inject fake Pokémon data.
- **Stateless sessions.** After login, the server signs a JWT (HS256, 7 days) and stores it in an `httpOnly`, `SameSite=lax` cookie. Browser JavaScript cannot read it, which protects it from XSS.
- **AI as an assistant, not as the source of truth.** Our code computes the type analysis, and Claude explains it and proposes changes or teams. Its structured answer is validated by Zod, then filtered by our own rules: Kanto Pokémon only, no duplicates, a real member to replace, at most two swaps and six team members.

## Security

- Passwords are hashed with bcrypt (cost 12). Usernames are unique, enforced by a database index.
- Login errors use one generic message, and unknown usernames take as long to check as real ones, so nobody can find out which accounts exist.
- Every team query is filtered by the logged-in user's id. Another user's team answers `404`.
- API routes only accept JSON bodies, which blocks simple cross-site form posts (on top of `SameSite` cookies).
- After login, users are only redirected to pages of this site (no open redirect).
- Secrets are only read on the server. A boolean tells the page whether the AI coach is enabled; the API key never reaches the browser.
- Professor Oak is limited to 20 messages per hour per user (MongoDB TTL collection). A failed AI call gives the message back. Messages are limited to 500 characters and the history to 12 messages.
- Environment variables are validated with Zod when first used, with a clear message when something is missing.

## Professor Oak (AI coach)

A floating button (bottom right, on every page) opens a chat with Professor Oak. The conversation lives in a Zustand store (`oak-store`), so it survives navigation between pages. On the team page, "Ask Professor Oak" opens the chat and asks for a review.

`POST /api/professor-oak` receives the conversation and the current team's Pokédex numbers, then:

1. checks the session and the hourly quota;
2. loads the team's types from PokéAPI and computes the type analysis;
3. calls Claude with `messages.parse()` and `zodOutputFormat()` (structured output): a message, optional swaps for the current team and an optional new team;
4. keeps only the valid suggestions (`lib/oak-rules.ts`);
5. returns the answer. Swaps are applied with one click, and a proposed team can be loaded into the builder (with undo).

Facts about the team (names, types, analysis) come from our own data and go in the system prompt. What the trainer types stays in the conversation, and the system prompt keeps Oak on the topic of Pokémon. Whatever Claude answers, only validated Pokédex numbers ever reach the team, and text is rendered as plain text. Extended thinking is turned off: for a few sentences it took about 1,000 extra tokens and 6 seconds, without a visible gain in quality.

## Testing

183 tests in 28 files (`npm test`), covering:

- **Zod schemas** — PokéAPI responses, auth, teams.
- **Pure logic** — Pokédex filters, type chart, team analysis and verdict, Oak rules, safe redirects, formatting.
- **Zustand stores** — team rules (max 6, no duplicates, swaps, persistence validation) and auth status.
- **API clients** — PokéAPI client and our REST client, with a mocked `fetch`.
- **Route Handlers** — status codes, validation, authorization, quota, AI failures. The database and Claude are mocked.
- **Session tokens** — valid, tampered, expired and wrong-secret tokens.
- **Components** — Pokédex browser, cards, team builder, save panel, saved teams list, Professor Oak widget, auth form.

## Assignment checklist

| Requirement         | Where                                                                         |
| ------------------- | ----------------------------------------------------------------------------- |
| Clear purpose       | Home page                                                                     |
| Multiple pages      | 7 pages, see [Pages](#pages)                                                  |
| Navigation          | Topbar with active link, team counter and user menu                           |
| External data       | PokéAPI and our own MongoDB REST API                                          |
| Collections         | Pokédex grid, saved teams                                                     |
| Details experience  | `/pokemon/[id]`                                                               |
| State management    | Zustand for shared state, local state for local concerns                      |
| User interaction    | Search, filter, sort, add, remove, save, rename, delete, apply AI suggestions |
| Loading states      | `loading.tsx` skeletons, team, saved teams, Oak chat                          |
| Empty states        | No search results, empty team, no saved teams                                 |
| Error states        | `error.tsx` with retry, 404 page, form and API errors                         |
| Reusable components | `components/ui`, cards, badges, empty and error states, form field            |
| Data validation     | Zod schemas in `src/schemas`                                                  |
| Quality checks      | `npm run lint`, `npm test`, `npm run build`                                   |
| Extras              | Responsive design, authentication, database persistence, tests, AI feature    |

## Limitations and ideas

- First generation only (151 Pokémon). The type chart uses the modern rules, including the Fairy type.
- The type analysis and the team rating are based on each Pokémon's own types, not on its moves or stats.
- No password reset (no email by design) and no deployment or CI.
- The AI quota is per user only. A public deployment would also need a global limit.

## Credits

- Data and artwork from [PokéAPI](https://pokeapi.co).
- Type icons from [partywhale/pokemon-type-icons](https://github.com/partywhale/pokemon-type-icons) (MIT License), converted to inline SVG in `src/components/pokemon/type-icon-data.ts`.
- Professor Oak's sprite from [Pokémon Showdown](https://play.pokemonshowdown.com), cropped for the avatar.

Pokémon and Pokémon names are trademarks of Nintendo, Game Freak and The Pokémon Company. This is a non-commercial learning project.
