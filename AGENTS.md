# Flower Agent Guide

Vue 3 + Nuxt 4 + tRPC app on Cloudflare Workers (D1 + R2). Built around a
TipTap editor with custom nodes, Workers AI, chat, and file uploads.

## Agent working style

Most requests are small UI work: **create a component**, **move/wire it into
place**, and **mirror an existing sibling**. Prefer that over inventing new
architecture.

- **Copy nearby examples first.** For TipTap nodes, start from peers under
  `app/components/editor/` (`JPlaceholder.vue`, `JImage.vue`, `JAudio.vue`,
  `JPdf.client.vue`, `JAI.vue`, `JAIChat.vue`, `JAIInput.vue`, plus the
  `J*Upload.vue` insert nodes), along with the matching bits in
  `extensions.ts`, `handler.ts`, and the toolbar/command lists in `JEditor.vue`.
- **Minimal surface area.** Add the Vue file, register the
  extension/handler/toolbar item if needed, and stop. Do not refactor unrelated
  files, introduce abstractions, or redesign patterns unless asked.
- **Match local conventions.** Same props (`NodeViewProps`), wrappers
  (`NodeViewWrapper`), naming (`J*` nodes), and import style as the neighbors
  you copy.
- **Do not expand scope.** Skip new backend routes, schemas, deps, docs, or
  'while we're here' cleanups unless the user explicitly wants them.

## Stack

- **Frontend**: Vue 3, Nuxt 4, Nuxt UI, VueUse, TipTap
- **Backend**: tRPC, Drizzle ORM, H3
- **Auth**: Better Auth (email/password)
- **DB**: Cloudflare D1 (SQLite)
- **Files**: S3-compatible storage — MinIO in dev, R2 in prod (`server/lib/files.ts`)
- **AI**: Workers AI via `workers-ai-provider` + Vercel AI SDK (`server/lib/ai.ts`)
- **Package Manager**: pnpm

## Structure

```
├── app/                      # Frontend (Vue/Nuxt)
│   ├── components/
│   │   ├── JEditor.vue       # UEditor wrapper: toolbar, commands, mentions
│   │   └── editor/           # J* node views + extensions.ts + handler.ts
│   ├── pages/                # routes (/, /signin, /profile, /dash/*)
│   └── plugins/              # auth.ts, trpc.ts
├── server/
│   ├── api/
│   │   ├── auth/[...all].ts  # Better Auth handler
│   │   └── trpc/[trpc].ts    # tRPC endpoint
│   ├── db/                   # schema.ts, auth.ts, migrations/
│   ├── lib/                  # auth.ts, ai.ts, drizzle.ts, files.ts, trpc.ts
│   └── trpc/                 # appRouter (index.ts)
├── shared/                   # wrangler.d.ts, env.d.ts
├── auth.config.ts            # Better Auth CLI config
├── drizzle.config.ts
└── wrangler.jsonc            # D1 (edtr) + R2 (edtr) + AI bindings
```

## Pages

```text
/                 Landing
/signin           Sign in / sign up
/profile          Current user session
/dash             Dashboard layout
/dash/editor      TipTap editor (create/get/update JSON content)
/dash/files       File upload / list / delete
```

## Endpoints

```text
/api/auth/*       Better Auth
/api/trpc         tRPC
```

### tRPC procedures

All current procedures use `baseProcedure` (public — no session required).

```text
editor.create    mutation  creates a content row
editor.get       query     latest revision of a content id
editor.update    mutation  upsert content JSON (new revision)
chat.list        query     messages for a chatId
chat.ask         mutation  persist user msg -> Workers AI reply -> persist
chat.append      mutation  insert a raw message
chat.clear       mutation  delete messages for a chatId
ai.ask           mutation  Workers AI textgen, persisted to ai_query
ai.get           query     persisted ai_query row
files.create     mutation  upload (FormData, max 10MB)
files.get        query     file meta + signed URL
files.list       query     list files
files.delete     mutation  delete file
```

---

## Commands

### Dev

```bash
pnpm install
cp -v .env.example .env
docker compose up -d   # starts MinIO (localhost:9000) for local file uploads
pnpm db:migrate -- --local
pnpm dev              # Nuxt dev server (localhost:3000)
pnpm build            # production build
pnpm preview          # preview production build locally
pnpm typecheck        # TypeScript type check
pnpm lint             # ESLint
pnpm lint:fix         # auto-fix lint issues
pnpm clean            # remove .output .wrangler .nuxt node_modules
```

### Database (Drizzle + Wrangler D1)

D1 database name is `edtr`.

```bash
pnpm db:generate                 # Better Auth schema (auth:generate) + drizzle migration
pnpm db:migrate -- --local       # apply migrations to local D1
pnpm db:migrate -- --remote      # apply migrations to remote D1

# Direct wrangler D1 commands
wrangler d1 execute edtr --local --command "SELECT * FROM content"
wrangler d1 execute edtr --remote --command "SELECT * FROM content"
```

### Cloudflare

```bash
# Regenerate TypeScript bindings after changing wrangler.jsonc
pnpm cf:types

# Deploy (build first)
pnpm build
pnpm cf:deploy                   # wrangler --cwd .output deploy
```

### Local secrets

Use `.env` for Nuxt/`nuxt dev` — `BETTER_AUTH_*` and `NUXT_FILES_*` (MinIO
creds) live there. For Wrangler-only runs, create `.dev.vars` (gitignored):

```bash
BETTER_AUTH_SECRET=my-local-secret
```

---

## Database (Drizzle)

Always access the DB via `ctx.db` in tRPC procedures.

### Table pattern

```typescript
import { desc, sql } from 'drizzle-orm'
import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { uuidv7 } from 'uuidv7'

export const TContent = sqliteTable('content',
  {
    id: text('id').notNull().$default(() => uuidv7()),
    body: text('body', { mode: 'json' })
      .notNull()
      .$type<JSONContent>()
      .$default(() => ({ type: 'doc', content: [] })),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .$default(() => sql`CURRENT_TIMESTAMP`),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .$default(() => sql`CURRENT_TIMESTAMP`)
      .$onUpdateFn(() => sql`CURRENT_TIMESTAMP`),
  },
  t => [
    primaryKey({ columns: [t.id, t.createdAt] }),
    index('idx_content_id_created_at').on(desc(t.id), desc(t.createdAt)),
  ],
)
```

Notes:

- IDs default to `uuidv7()`; audit `created_at`/`updated_at` via
  `timestamp_ms` + SQL defaults.
- `content` is keyed on composite `(id, createdAt)` — `editor.update` inserts a
  new revision, `editor.get` returns the latest via `orderBy desc + limit(1)`.
- Auth tables live in `server/db/auth.ts` (generated via `pnpm auth:generate`)
  and are re-exported from `server/db/schema.ts`.

### Queries

```typescript
await ctx.db.select().from(TTable).where(eq(TTable.id, id)).all()
await ctx.db.select().from(TTable).where(eq(TTable.id, id)).get()   // single row
await ctx.db.insert(TTable).values({ ... }).run()                  // fire & forget
await ctx.db.insert(TTable).values({ ... }).returning().get()
await ctx.db.update(TTable).set({ ... }).where(eq(TTable.id, id)).returning()
await ctx.db.delete(TTable).where(eq(TTable.id, id))
```

---

## tRPC (Backend)

Procedures live in `server/trpc/index.ts`. Context is built in
`server/lib/trpc.ts`.

### Router structure

Features are grouped in nested routers; every procedure runs through the
logger middleware and is public unless it uses `protectedProcedure`.

```typescript
import { TRPCError } from '@trpc/server'
import { eq } from 'drizzle-orm'
import * as z from 'zod'
import { TTable } from '~~/server/db/schema'
import { baseProcedure, createTRPCRouter } from '~~/server/lib/trpc'

export const appRouter = createTRPCRouter({
  editor: createTRPCRouter({
    list: baseProcedure
      .query(async ({ ctx }) => await ctx.db.select().from(TTable).all()),

    create: baseProcedure
      .mutation(async ({ ctx }) => {
        const row = await ctx.db.insert(TTable).values({}).returning().get()
        if (!row) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' })
        return row
      }),
  }),
})
```

### Conventions

- Always validate input with Zod
- Skip try/catch — keep routes simple
- Throw `TRPCError` for not-found / internal errors
- Current routes use `baseProcedure` (public); use `protectedProcedure` for
  anything that needs `ctx.session`
- Context: `ctx.db`, `ctx.files`, `ctx.ai`, `ctx.auth`, `ctx.session`
- AI calls use `generateText` with `ctx.ai('<model-id>')`, e.g.
  `ctx.ai('@cf/zai-org/glm-5.3-flash')`

---

## tRPC (Frontend)

```typescript
const { $trpc } = useNuxtApp()
```

**Queries go in `useAsyncData`** (key includes params); **mutations are called
directly**, then `refresh()` the affected query.

### Queries

```typescript
const { data, refresh, status } = await useAsyncData('content',
  () => $trpc.editor.get.query({ id }))

// With dynamic params — include params in cache key
const { data } = await useAsyncData(`image-${imageId}`,
  () => $trpc.files.get.query({ id: imageId }))
```

### Mutations

```typescript
const { data: list, refresh } = useAsyncData('files',
  () => $trpc.files.list.query())

const onDelete = async (id: string) => {
  await $trpc.files.delete.mutate({ id })
  await refresh()
}
```

### File upload

Files are sent as raw `FormData` — the client plugin (`app/plugins/trpc.ts`)
routes non-JSON payloads through an `httpLink` via `splitLink` /
`isNonJsonSerializable`, so `mutate(form)` works as-is:

```typescript
const form = new FormData()
form.append('file', file)
await $trpc.files.create.mutate(form)
```

---

## Editor (TipTap)

`app/components/JEditor.vue` wraps Nuxt UI `UEditor` with custom block nodes.
To add a new node, mirror an existing `J*` peer end-to-end:

1. **Node view** — `app/components/editor/JXxx.vue`: `defineProps<NodeViewProps>()`,
   render inside `<NodeViewWrapper>`, fetch data with `useAsyncData` (e.g.
   `JImage.vue` resolves its `imageId` attr through `$trpc.files.get`).
2. **Extension** — `app/components/editor/extensions.ts`:
   `Node.create({ name: 'jXxx', group: 'block', atom: true, draggable: true })`
   with attrs, `parseHTML`/`renderHTML` (`data-type` hooks), a
   `VueNodeViewRenderer` node view, and an `insertJXxx` command registered in
   the `declare module '@tiptap/core'` Commands interface.
3. **Toolbar handler** — `app/components/editor/handler.ts`: add a `jXxx` entry
   with `canExecute` / `execute` / `isActive`.
4. **Wire into the UI** — `JEditor.vue`: import the extension, add it to the
   `extensions` array, and add a toolbar item (`itemsLeft`) and/or a suggestion
   command (`commands`, or `aicommands` for AI nodes).
5. **Persist** — JEditor emits `save` with `{ id, content }` (also bound to
   `Mod-Shift-Enter`); `dash/editor.vue` saves via `editor.update` and previews
   the live JSON next to the editor.

---

## Frontend Components

### Data Flow

**Fetch at page level, pass down via props, emit events up.** Child components
must not call the API.

### Form Components

- Zod schema at the top, export `FormXxxData` type
- Props: `defaultValue?`, `loading?`
- Watch `defaultValue` to sync state
- Emit `submit: [e: Schema]`, use `@submit.prevent`

```vue
<script setup lang="ts">
import * as z from 'zod'

const schema = z.object({ name: z.string().min(1) })
type Schema = z.output<typeof schema>
export type FormExampleData = Schema

const props = withDefaults(defineProps<{
  defaultValue?: Partial<Schema>
  loading?: boolean
}>(), { defaultValue: () => ({}), loading: false })

const state = reactive<Partial<Schema>>(props.defaultValue)
watch(() => props.defaultValue, (v) => v && Object.assign(state, v))

const emits = defineEmits<{ submit: [e: Schema] }>()
</script>

<template>
  <UForm :schema="schema" :state="state" @submit.prevent="(e) => emits('submit', e.data)">
    <UFormField name="name" label="Name">
      <UInput v-model="state.name" class="w-full" />
    </UFormField>
    <UButton type="submit" label="Save" />
  </UForm>
</template>
```

---

## UI & Theming

| Token     | Use               |
| --------- | ----------------- |
| primary   | CTAs, brand       |
| secondary | Alt actions       |
| success   | Confirmations     |
| info      | Neutral alerts    |
| warning   | Attention         |
| error     | Destructive       |
| neutral   | Backgrounds, text |

```vue
<UButton color="error">Delete</UButton>
<UButton color="success">Save</UButton>
```

---

## Links

- [Nuxt](https://nuxt.com/docs) · [Nuxt UI](https://ui.nuxt.com/getting-started)
- [tRPC](https://trpc.io/docs) · [tRPC-Nuxt](https://trpc-nuxt.pages.dev/setup/)
- [Drizzle ORM](https://orm.drizzle.team/docs/overview) · [Cloudflare
  D1](https://developers.cloudflare.com/d1/)
- [TipTap](https://tiptap.dev/docs) · [Workers AI](https://developers.cloudflare.com/workers-ai/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/commands/)
- [Better Auth](https://www.better-auth.com/docs)