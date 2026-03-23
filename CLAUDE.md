# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component IDE. Users describe React components in natural language, Claude generates the code, and it renders live in an iframe preview — all without writing files to disk.

## Commands

```bash
# Initial setup (install deps, generate Prisma client, run migrations)
npm run setup

# Development server (Turbopack)
npm run dev

# Build for production
npm run build

# Lint
npm run lint

# Run all tests
npm run test

# Reset database
npm run db:reset
```

**Note:** A `node-compat.cjs` file is required for Node 25+ compatibility (removes conflicting Web Storage globals from the Node global scope during SSR).

## Architecture

### Data Flow

1. User types a description in `ChatInterface`
2. `ChatProvider` (Vercel AI SDK `useChat`) sends messages to `/api/chat`
3. The API route streams responses from Anthropic Claude with tool use
4. Claude calls `str_replace_editor` (file CRUD) and `file_manager` (directory ops) tools
5. Tool results update the virtual `FileSystem` held in `FileSystemProvider`
6. `PreviewFrame` (iframe) detects file system changes and re-renders by transpiling JSX in-browser via Babel Standalone and resolving imports via an esm.sh import map

### Key Abstractions

**Virtual File System** (`src/lib/file-system.ts`): In-memory file tree, serializable to JSON. No real disk I/O. Core methods: `createFile`, `createDirectory`, `replaceInFile`, `insertInFile`, `viewFile`.

**AI Provider** (`src/lib/provider.ts`): Returns either a real Anthropic language model or a `MockLanguageModel` (simulates multi-step generation without an API key). Set `ANTHROPIC_API_KEY` env var to use the real model.

**AI Tools** (`src/lib/tools/`):
- `str_replace_editor` — view/create/str_replace/insert operations on files
- `file_manager` — create/delete directories

**Client-Side JSX Transformation** (`src/lib/transform/jsx-transformer.ts`): Babel Standalone transpiles JSX → JS in the browser, creates blob URLs for dynamic module loading. Relative local imports are resolved within the virtual FS; third-party packages resolve via `esm.sh` CDN using an import map.

**Anonymous Work Tracking** (`src/lib/anon-work-tracker.ts`): Persists chat messages and file system data in `localStorage` for unauthenticated users. Migrated to the database on sign-up.

### Authentication

JWT tokens in `httpOnly` cookies (7-day expiry). `src/middleware.ts` protects routes. Server actions in `src/actions/` handle `signUp`, `signIn`, `signOut`. Passwords hashed with bcrypt. Session helpers in `src/lib/auth.ts`.

### Database

SQLite via Prisma. Two models:
- `User` — email + hashed password + relation to projects
- `Project` — stores `messages` (JSON string of chat history) and `data` (serialized virtual file system JSON)

Schema: `prisma/schema.prisma`. After modifying it, run `npx prisma migrate dev`.

**Importante:** Siempre consultar `prisma/schema.prisma` antes de trabajar con la base de datos para entender la estructura actual de los modelos.

### State Management

Two React context providers wrap the app:
- `ChatProvider` (`src/lib/contexts/chat-context.tsx`) — wraps Vercel AI SDK `useChat`, owns message history and streaming state
- `FileSystemProvider` (`src/lib/contexts/file-system-context.tsx`) — owns the `FileSystem` instance

### Routing

- `/` — home page; authenticated users are redirected to their projects
- `/[projectId]` — full editor for a specific project
- `/api/chat` — POST streaming endpoint; uses Vercel AI SDK `streamText` with prompt caching (`ephemeral` cache control on system prompt)

## Testing

Vitest + jsdom + Testing Library. Tests live in `__tests__` folders alongside source. Run a single test file:

```bash
npx vitest run src/lib/__tests__/file-system.test.ts
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Required for real AI generation; omit to use mock provider |
| `DATABASE_URL` | Prisma connection string (defaults to `./prisma/dev.db`) |
| `JWT_SECRET` | Secret for signing session tokens |
