---
applyTo: '**'
---

# Project general coding standards

This repository is PokéTeam, a Frontend Academy project built with Next.js, TypeScript, Tailwind CSS, Zustand and Zod: a Pokédex (PokéAPI) and team builder with accounts and saved teams (MongoDB) and an AI coach (Anthropic Claude), in English and French. When generating code, always follow these guidelines.

## General Rules

- Use TypeScript for all new code.
- Prefer explicit types when they improve readability.
- Keep code simple, readable, and maintainable.
- Follow existing project structure and conventions.
- Avoid introducing unnecessary dependencies.

## Imports

- Use absolute imports with the `@` alias.
- Do not use deep relative imports such as `../../../component`.
- Organize imports consistently: external libraries first, then internal modules, and finally styles or assets.

Prefered:

```ts
import { Button } from '@/components/ui/button';
import { PokemonSummarySchema } from '@/schemas/pokemon';
```

Avoid:

```ts
import { Button } from '../../../components/ui/button';
import { PokemonSummarySchema } from '../../../schemas/pokemon';
```

## Components

- Create small, focused, reusable components.
- Follow the single responsibility principle: each component should have one clear purpose.
- Prefer composition over large monolithic components.
- Keep business logic outside UI components whenever possible.
- Use functional components.

Prefered:

```ts
<PokemonCard/>
<PokemonGrid/>
<TeamAnalysisPanel/>
```

Avoid:

```ts
<PokedexPageWithAllLogicInside />
```

## State Management

- Use Zustand for shared or global state.
- Keep stores small and focused, each store should manage a specific piece of state.
- Store loading and error states when consuming data from APIs.
- Avoid unnecessary global state.

Existing stores:

- `team-store`: the team being built (persisted in `localStorage`, validated with Zod on rehydration)
- `auth-store`: the logged-in user and the session loading status
- `oak-store`: the conversation with Professor Oak (open state, messages, loading and error)

Use local state (`useState` or a small hook) when only one component needs the data.

## API and Data Validation

- Validate API inputs and outputs using Zod.
- Define schemas before creating TypeScript types to ensure consistency.
- Infer TypeScript types from Zod schemas to avoid duplication and maintain type safety.

Prefered:

```ts
export type PokemonSummary = z.infer<typeof PokemonSummarySchema>;
```

Avoid duplicating types and schemas.

Validate every external source: PokéAPI responses, request bodies, API responses read by the browser, data restored from `localStorage` and AI answers.

## Server code and REST API

- Server-only code (database, sessions, passwords, AI) lives in `src/lib/server` and imports `server-only`.
- Route Handlers live in `app/api` and return errors as `{ code, error, fieldErrors? }` using the helpers in `lib/server/http.ts`. Add new codes to `API_ERROR_CODES` in `schemas/errors.ts`.
- Check the session with `getSession()` in every protected route, and scope every database query by the user id.
- Read request bodies with `readJsonBody()` (JSON only). `proxy.ts` rejects cross-site `POST`/`PATCH`/`DELETE` calls to `/api`.
- Rate-limit sensitive or costly routes (login, signup, AI) with `hitRateLimit()` from `lib/server/rate-limit.ts`.
- Browser code calls the API through `lib/api/client.ts` (`apiRequest`), which validates responses with Zod.
- Never expose secrets to the browser: no `NEXT_PUBLIC_` secrets, read environment variables through `lib/server/env.ts`.
- Treat AI output as untrusted input: validate it with Zod and apply business rules before using it.

## Next.js

- Use App Router conventions for routing and layouts.
- Prefer Server Components by default.
- Use `"use client"` only when required.
- Keep API route handlers inside `app/api`.

## Internationalization

- The app is available in English and French, following the Next.js i18n guide: every page lives under `app/[lang]` and `proxy.ts` picks the language.
- Never hardcode user-facing text (including `aria-label`, `title`, toasts and metadata): add it to both `lib/i18n/dictionaries/en.json` and `fr.json`.
- Server Components read texts with `getDictionary()` from `lib/i18n/server.ts`; Client Components use `useI18n()`.
- Internal links and redirects keep the language: `localePath('/team')` in Client Components, `localizePath(locale, '/team')` on the server.
- Use the helpers of `lib/i18n/format.tsx` for placeholders, plurals, lists, units and dates instead of building sentences by hand.
- Logic in `lib` returns data, not sentences. Zod messages are `ValidationMessage` keys, translated with `lib/i18n/errors.ts`.
- Pokémon names come from `PokemonSummary.names[locale]`; type and stat names from the dictionaries.
- Tests render components with `render` from `@/test/render` (English by default, `{ locale: 'fr' }` for French).

## Styling

- Use Tailwind CSS for styling.
- Reuse UI components when possible.
- Avoid inline styles unless strictly necessary.
- Keep styling consistent across the project.

## Testing

When adding new functionality:

- Create unit tests whenever applicable.
- Cover state management logic with tests.
- Cover Zod schema validation with tests.
- Cover component rendering and behavior with tests.
- Keep tests simple and focused.

## Accessibility

- Use semantic HTML elements.
- Add accessible labels when necessary.
- Ensure buttons, forms, and interactive elements are accessible.

## Folder Structure

Follow the existing project structure:

```text
src/
├── app/                # API Route Handlers (app/api) and every page under app/[lang]
├── components/         # Reusable UI components
│   ├── auth/
│   ├── i18n/           # I18nProvider and useI18n()
│   ├── oak/
│   ├── layout/
│   ├── pokemon/
│   ├── team/
│   └── ui/
├── hooks/
├── lib/
│   ├── api/            # Browser-side API clients
│   ├── i18n/           # Languages, dictionaries, formatting, error translation
│   └── server/         # Server-only code
├── schemas/
├── store/
└── test/
```

## Code Generation Expectations

When generating new features:

1. Create reusable components in the `components` folder.
2. Create related Zod schemas.
3. Infer TypeScript types from Zod schemas.
4. Use Zustand for state management if needed.
5. Use absolute imports.
6. Suggest tests when appropriate.
7. Follow ESLint and Prettier rules already configured in the repository.
