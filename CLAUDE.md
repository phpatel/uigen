# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# First-time setup (install deps + generate Prisma client + run migrations)
npm run setup

# Development server (Next.js + Turbopack)
npm run dev

# Background dev server (logs to logs.txt)
npm run dev:daemon

# Build for production
npm run build

# Lint
npm run lint

# Run all tests
npm test

# Run a single test file
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx

# Reset database (destructive)
npm run db:reset

# Re-generate Prisma client after schema changes
npx prisma generate

# Create a new migration after schema changes
npx prisma migrate dev
```

## Environment

Copy `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=your-api-key-here
```

Without a key the app runs in mock mode — a `MockLanguageModel` in `src/lib/provider.ts` returns static hardcoded components instead of calling Claude.

## Architecture

### Overview
UIGen is a Next.js 15 (App Router) app that lets users describe React components in a chat, then streams AI-generated JSX files into a **virtual file system** and renders them live in a sandboxed iframe — nothing is ever written to disk.

### Key data flow
1. User sends a message → `ChatContext` (`src/lib/contexts/chat-context.tsx`) calls `POST /api/chat` via Vercel AI SDK's `useChat`.
2. The API route (`src/app/api/chat/route.ts`) reconstructs the `VirtualFileSystem` from serialized data, calls the LLM (Claude or mock), and streams tool calls back. The LLM uses two tools: `str_replace_editor` (create/edit files) and `file_manager` (rename/delete).
3. Tool calls are forwarded client-side to `FileSystemContext.handleToolCall` (`src/lib/contexts/file-system-context.tsx`), which mutates the in-memory `VirtualFileSystem` and increments `refreshTrigger`.
4. `PreviewFrame` (`src/components/preview/PreviewFrame.tsx`) reacts to `refreshTrigger`, calls `createImportMap` + `createPreviewHTML` from `src/lib/transform/jsx-transformer.ts`, and writes the result to an `<iframe srcdoc>`. JSX is compiled in-browser via `@babel/standalone`; third-party imports resolve through `esm.sh`; local files become blob URLs.

### Virtual File System (`src/lib/file-system.ts`)
`VirtualFileSystem` is an in-memory tree (root `FileNode`, each node has `type`, `name`, `path`, and either `content` or `children`). It supports CRUD, rename (with recursive path updates), serialize/deserialize. A singleton `fileSystem` export is provided but each request reconstructs its own instance. `FileSystemContext` wraps this with React state and exposes it app-wide.

### Authentication (`src/lib/auth.ts`, `src/middleware.ts`)
JWT-based, stored in an httpOnly cookie (`auth-token`). `createSession`/`getSession`/`deleteSession` run server-side only (marked `server-only`). Middleware protects `/api/projects` and `/api/filesystem`. Users can use the app anonymously; anonymous work is tracked via `src/lib/anon-work-tracker.ts` so it can be saved if they later sign up.

### Persistence
SQLite via Prisma. Schema: `User` (email + bcrypt password) and `Project` (serialized `messages` JSON and `data` JSON representing the VFS snapshot). Prisma client is generated to `src/generated/prisma/`.

### AI provider (`src/lib/provider.ts`)
`getLanguageModel()` returns `anthropic("claude-haiku-4-5")` when `ANTHROPIC_API_KEY` is set, otherwise `MockLanguageModel`. The system prompt lives in `src/lib/prompts/generation.tsx`.

### Preview pipeline (`src/lib/transform/jsx-transformer.ts`)
`createImportMap(files)` compiles every `.js/.jsx/.ts/.tsx` file with Babel, creates blob URLs, and builds an ES module import map. `@/` aliases, relative imports, and third-party packages (resolved via `esm.sh`) are all handled. CSS files are inlined as `<style>` tags. `createPreviewHTML` wraps everything in an HTML document with Tailwind CDN, an error boundary, and a `loadApp()` bootstrap.

### Testing
Vitest + jsdom + React Testing Library. Config in `vitest.config.mts`. Tests live alongside source in `__tests__/` subdirectories.

### Routing
- `/` — home/new session
- `/[projectId]` — loads a saved project (authenticated users only)
- `/api/chat` — AI streaming endpoint
