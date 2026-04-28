# CLAUDE.md — Expo + Recursiv starter

> **Read this file before writing any code in this project.**
> It tells you how to use the Recursiv SDK correctly so the app gets working auth, AI, storage, database, and chat without re-inventing infrastructure.
> For the full SDK reference (every resource, every method), see `SDK.md` in this same folder.
> For visual rules, see `DESIGN.md`. For deploy, see `DEPLOY.md`.

## Golden rules

| Need | Use | Do **NOT** use |
|------|-----|----------------|
| User auth (sign up, sign in, sessions) | `r.auth` via [`lib/auth.tsx`](lib/auth.tsx) `AuthProvider` | Clerk, raw fetch outside the AuthProvider |
| AI chat / agents | `r.agents.create` + `r.agents.chat` | OpenAI / Anthropic SDK directly |
| Structured app data (tables, records) | `r.databases.ensure` + `r.databases.query` via [`lib/db.ts`](lib/db.ts) | Prisma, Drizzle, SQLite, Firebase Firestore |
| File uploads / images | `r.storage.ensureBucket` + presigned URLs | UploadThing, S3 directly, Firebase Storage |
| Messaging between users | `r.chat` | Custom WebSocket layer, Pusher |
| Multi-tenant (each customer = own workspace) | `r.organizations` + scoped API keys | Custom user-group tables |
| Transactional email | `r.email.send` | Resend / SendGrid directly |
| Persistent agent memory | `r.memory` | Storing knowledge in custom tables |

**The whole point**: one SDK, one API key. If you reach for a non-Recursiv solution, stop — there's a Recursiv resource above. The platform handles infra so the app can focus on product.

---

## Expo patterns in this template

### 1. The SDK is per-user, not per-app

Unlike a server-side template, an Expo app authenticates as the end user. The flow:

1. User signs up / signs in via `useAuth().signUp(...)` or `signIn(...)` ([`lib/auth.tsx`](lib/auth.tsx))
2. The flow creates a per-user **API key** scoped to the actions the app needs (posts, chat, agents, db, storage, etc.)
3. That API key is stored in `expo-secure-store` (or AsyncStorage on web)
4. All subsequent SDK calls go through the user's `sdk` instance from `useAuth()`

```tsx
import { useAuth } from '@/lib/auth';

function Screen() {
  const { sdk, user } = useAuth();
  if (!sdk) return null; // not signed in
  // sdk.posts.list(), sdk.databases.query(...), etc.
}
```

### 2. Database access takes the user's authenticated SDK

[`lib/db.ts`](lib/db.ts) exposes `ensureDb(sdk)`, `query<T>(sdk, sql, params?)`, and `migrate(sdk, statements[])`. They take the **user's authenticated SDK** from `useAuth()` so each query runs as that user — Recursiv enforces ownership.

```ts
import { useAuth } from '@/lib/auth';
import { migrate, query } from '@/lib/db';

function MyScreen() {
  const { sdk, user } = useAuth();

  React.useEffect(() => {
    if (!sdk) return;
    (async () => {
      await migrate(sdk, [
        `CREATE TABLE IF NOT EXISTS items (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          user_id TEXT NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )`,
      ]);
      const rows = await query<Item>(sdk, 'SELECT * FROM items WHERE user_id = $1', [user!.id]);
    })();
  }, [sdk, user]);
}
```

### 3. Files: use `r.storage` (presigned URLs), NOT `lib/storage.ts`

⚠️ **Naming collision**: [`lib/storage.ts`](lib/storage.ts) is `expo-secure-store` for the user's **session API key**. It is **not** for app file uploads.

For app file uploads (photos, documents), use the Recursiv `r.storage` resource via `sdk` from `useAuth()`:

```ts
const { sdk } = useAuth();
await sdk.storage.ensureBucket({ name: 'user-photos', project_id: PROJECT_ID });

const upload = await sdk.storage.getUploadUrl({
  bucket_name: 'user-photos',
  project_id: PROJECT_ID,
  key: `users/${user.id}/photo.jpg`,
  content_type: 'image/jpeg',
});
// PUT the file body to upload.data.url
```

If you add file uploads, create a new `lib/files.ts` (don't put it in `lib/storage.ts`).

### 4. Streaming chat does NOT work in React Native — use `r.agents.chat` (non-streaming)

Native React Native fetch doesn't support real streaming. Use `r.agents.chat()` (non-streaming) for the agent reply, or use `r.realtime` (WebSocket) if you need live updates. The non-streaming response arrives in one chunk; show a loading indicator. See `SDK.md` for the WebSocket-based approach.

### 5. Multi-platform considerations

This template targets iOS, Android, and web from one codebase via `react-native-web`. When you write features:

- Avoid Node-only APIs in shared code (no `Buffer`, `process`, `fs`)
- Some `expo-*` modules don't work on web — check the docs page for each module before importing
- For platform-specific logic: `import { Platform } from 'react-native'; if (Platform.OS === 'web') { ... }`

---

## What's already wired in this template

| Surface | Files | Notes |
|---------|-------|-------|
| **Auth** | [`lib/auth.tsx`](lib/auth.tsx), [`app/(auth)/sign-in.tsx`](app/(auth)/sign-in.tsx), [`app/(auth)/sign-up.tsx`](app/(auth)/sign-up.tsx) | `useAuth()` returns `{ user, sdk, signIn, signUp, signOut }` |
| **Database** | [`lib/db.ts`](lib/db.ts) | `ensureDb`, `query<T>`, `migrate` |
| **Agents** | [`lib/agent.ts`](lib/agent.ts) | Helpers for the project's primary AI agent |
| **Session storage** | [`lib/storage.ts`](lib/storage.ts) | ⚠️ device storage for the user's API key — NOT for files |
| **Project context** | [`lib/project.tsx`](lib/project.tsx) | Per-project context (project_id, deploy URL, etc.) |
| **Cache + hooks** | [`lib/cache.ts`](lib/cache.ts), [`lib/hooks.ts`](lib/hooks.ts) | Reusable data-loading hooks |
| **Toast** | [`lib/toast.ts`](lib/toast.ts) | Lightweight toast notifications |

---

## Adding a new feature — the recipe

When the user asks for something this template doesn't already cover (e.g. "add file uploads," "add team chat," "add Stripe subscriptions"):

1. **Find the right Recursiv resource** in the golden-rules table at the top of this file. If it's not there, search [`SDK.md`](SDK.md).
2. **Add a `lib/<feature>.ts`** with thin SDK wrappers that take `sdk` from `useAuth()` (or accept it as a parameter).
3. **Add a screen** under `app/(tabs)/<feature>.tsx` (or a new top-level route).
4. **Update [`components/SideNav.tsx`](components/SideNav.tsx)** if you want it in the nav.
5. **Update this file** with the new row in the "What's already wired" table.

### Common asks and what they map to

| User asks for | Recursiv resource |
|---------------|-------------------|
| "Let users upload photos" | `r.storage` — bucket + presigned URLs |
| "Add a chat between users" | `r.chat.dm` / `r.chat.send` / `r.chat.messages` + `r.realtime` for live updates |
| "Add Google sign-in" | `r.auth` OAuth (open browser to Recursiv OAuth URL) |
| "Make it multi-tenant" | `r.organizations` — each customer is their own org |
| "Send email notifications" | `r.email.send` |

---

## Environment variables

```bash
# .env — required
EXPO_PUBLIC_RECURSIV_BASE_URL=https://recursiv.io
EXPO_PUBLIC_PROJECT_ID=proj_...      # set by Recursiv MCP `create_project` or via dashboard
EXPO_PUBLIC_ORG_ID=org_...           # your organization UUID
```

Set these via `app.config.js` or directly in `.env`. They are public (`EXPO_PUBLIC_*`) because the Expo bundler inlines them — that's fine because the app authenticates as the end user, not the platform.

---

## When you're stuck

- [`SDK.md`](SDK.md) is the full reference (every resource, every method).
- [`DESIGN.md`](DESIGN.md) covers visual rules (typography, spacing, no-decoration philosophy).
- [`DEPLOY.md`](DEPLOY.md) covers shipping the Expo web build.
- The Recursiv MCP from Claude Desktop covers most platform operations (provision project, deploy, manage agents).

If a Recursiv resource doesn't exist for what you need, that's a signal to ask the user — don't reach for a non-Recursiv alternative without flagging it.
