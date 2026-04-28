# Expo + Recursiv starter

A React Native + Expo starter pre-wired to use the Recursiv SDK for **auth, database, AI agents, file storage, chat,** and **deploys**. Targets iOS, Android, and web from one codebase via `react-native-web`.

This template is what apps like **Kempt**, **Alua**, **Dibs**, and **Minds** are built on.

## What's wired

| Surface | Files | Notes |
|---|---|---|
| **Auth** — sign up / sign in / per-user API key | [`lib/auth.tsx`](lib/auth.tsx), [`app/(auth)`](app/(auth)) | `useAuth()` hook |
| **Database** — Postgres via `r.databases` | [`lib/db.ts`](lib/db.ts) | `ensureDb`, `query<T>`, `migrate` |
| **AI Agents** — chat with your agent via `r.agents` | [`lib/agent.ts`](lib/agent.ts) | Project-scoped agent helpers |
| **Project context** | [`lib/project.tsx`](lib/project.tsx) | `useProject()` for project_id, deploy URL |
| **UI primitives** | [`components`](components) | Button, Card, Container, Input, Skeleton, Text, SideNav |

For file uploads, chat, and other Recursiv resources, see [`CLAUDE.md`](CLAUDE.md) — it has the recipe and decision rules.

## For AI coding assistants

Read [`CLAUDE.md`](CLAUDE.md) **before** writing any code. It covers Expo-specific patterns (the `useAuth()` SDK, multi-platform considerations, why streaming chat needs special handling on RN) and decision rules for which SDK resource to reach for. Full reference in [`SDK.md`](SDK.md).

## Setup

```bash
# 1. Install
npm install

# 2. Configure
# Set the env vars below in app.config.js or .env.
#   EXPO_PUBLIC_RECURSIV_BASE_URL=https://recursiv.io
#   EXPO_PUBLIC_PROJECT_ID=proj_...
#   EXPO_PUBLIC_ORG_ID=org_...
# Use the Recursiv MCP from Claude Desktop to provision project + org in one step.

# 3. Run
npm start          # opens Expo dev tools
npm run web        # web only
npm run ios        # iOS simulator (requires Xcode)
npm run android    # Android emulator (requires Android Studio)
```

## Deploy (web)

```bash
npm run build      # exports static web build to dist/
npm run serve      # serves dist/ on http://localhost:3000
```

From Claude Desktop with the Recursiv MCP, just say:

> *Deploy this project.*

See [`DEPLOY.md`](DEPLOY.md).

## Architecture

See [`DESIGN.md`](DESIGN.md) for the design philosophy (minimal, precise, intentional — Claude-level polish).

## License

MIT
