# Edtr Agent Guide

Vue 3 + Nuxt 4 + tRPC app on Cloudflare Workers (D1 + R2). Built around a TipTap
editor with custom nodes, Workers AI, chat, and file uploads. No auth, no pages:
the editor is rendered directly from `app/app.vue`.

## Agent working style

Most requests are small UI work: **create a component**, **move/wire it into
place**, and **mirror an existing sibling**. Prefer that over inventing new
architecture.

- **Copy nearby examples first.** For TipTap nodes, start from peers under
  `app/components/editor/` (`JPlaceholder.vue`, `JImage.vue`, `JAudio.vue`,
  `JPdf.client.vue`, `JAI.vue`, `JAIChat.vue`, `JAIInput.vue`, plus the
  `J*Upload.vue` insert nodes, `JResizeHandles.vue`), along with the matching
  bits in `extensions.ts`, `handler.ts`, and the toolbar/command lists in
  `JEditor.vue`.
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
- **DB**: Cloudflare D1 (SQLite)
- **Files**: S3-compatible storage — SeaweedFS in dev, R2 in prod
  (`server/lib/files.ts`)
- **AI**: Workers AI via `createAI` (`agents/models/ai-sdk`) + Vercel AI SDK
  (`server/lib/ai.ts`)
- **Package Manager**: pnpm

## Structure

```
├── app/                      # Frontend (Vue/Nuxt)
│   ├── app.vue               # the only page: loads/creates content + JEditor
│   ├── components/
│   │   ├── JEditor.vue       # UEditor wrapper: toolbar, commands, mentions
│   │   └── editor/           # J* node views + extensions.ts + handler.ts
│   ├── composables/          # useNodeResize.ts (drag-to-resize node views)
│   └── plugins/              # trpc.ts
├── server/
│   ├── api/trpc/[trpc].ts    # tRPC endpoint
│   ├── db/                   # schema.ts, migrations/
│   ├── lib/                  # ai.ts, drizzle.ts, files.ts, trpc.ts
│   └── trpc/                 # appRouter (index.ts)
├── shared/                   # wrangler.d.ts, env.d.ts
├── docker-compose.yml        # SeaweedFS (S3 on :9000, bucket edtr)
├── drizzle.config.ts
└── wrangler.jsonc            # D1 (edtr) + R2 (edtr) + AI bindings
```

## Pages

```text
/                 Editor (app/app.vue). No ?id= creates a new document;
                  ?id=<id> loads the latest revision.
```

## Endpoints

```text
/api/trpc         tRPC
```

### tRPC procedures

All procedures use `baseProcedure` (public).

```text
ping             query     'pong'
health           query     status + timestamp
editor.create    mutation  creates a content row
editor.get       query     latest revision of a content id
editor.update    mutation  upsert content JSON (new revision)
chat.list        query     messages for a chatId
chat.ask         mutation  persist user msg -> Workers AI reply (DeepSeek V4.1 Flash) -> persist
chat.append      mutation  insert a raw message
chat.clear       mutation  delete messages for a chatId
ai.ask           mutation  Workers AI textgen (DeepSeek V4.1 Flash), persisted to ai_query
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
docker compose up -d   # starts SeaweedFS (S3 on localhost:9000, bucket edtr)
pnpm db:migrate -- --local
pnpm dev              # Nuxt dev server (localhost:3000)
pnpm build            # production build
pnpm preview          # preview production build locally
pnpm typecheck        # TypeScript type check
pnpm lint             # ESLint
pnpm lint:fix         # auto-fix lint issues
pnpm clean            # remove .output .wrangler .nuxt node_modules .playwright-mcp
```

### Database (Drizzle + Wrangler D1)

D1 database name is `edtr`.

```bash
pnpm db:generate                 # drizzle migration from schema.ts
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

Use `.env` for Nuxt/`nuxt dev` — `NUXT_FILES_*` (S3 endpoint, bucket and creds)
live there. In dev, files go through the S3 client to `NUXT_FILES_ENDPOINT`; in
prod through the `FILES` R2 binding, with signed URLs built against
`NUXT_FILES_ENDPOINT`/`NUXT_FILES_BUCKET`.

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

- IDs default to `uuidv7()`; audit `created_at`/`updated_at` via `timestamp_ms`
  + SQL defaults.
- `content` is keyed on composite `(id, createdAt)` — `editor.update` inserts a
  new revision, `editor.get` returns the latest via `orderBy desc + limit(1)`.
- Other tables: `ai_query` (ai.ask results), `chat_message` (keyed on `(chatId,
  id)`).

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

Features are grouped in nested routers; every procedure runs through the logger
middleware via `baseProcedure`.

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
- All routes use `baseProcedure` (public; there is no auth)
- Context: `ctx.event`, `ctx.db`, `ctx.files`, `ctx.ai`
- AI calls use `generateText` with `ctx.ai('<model-id>')`, e.g.
  `ctx.ai('@cf/deepseek-ai/deepseek-v4.1-flash-1017')`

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

`app/components/JEditor.vue` wraps Nuxt UI `UEditor` with custom block nodes. To
add a new node, mirror an existing `J*` peer end-to-end:

1. **Node view** — `app/components/editor/JXxx.vue`:
   `defineProps<NodeViewProps>()`, render inside `<NodeViewWrapper>`, fetch data
   with `useAsyncData` (e.g. `JImage.vue` resolves its `imageId` attr through
   `$trpc.files.get`).
2. **Extension** — `app/components/editor/extensions.ts`: `Node.create({ name:
   'jXxx', group: 'block', atom: true, draggable: true })` with attrs,
   `parseHTML`/`renderHTML` (`data-type` hooks), a `VueNodeViewRenderer` node
   view, and an `insertJXxx` command registered in the `declare module
   '@tiptap/core'` Commands interface.
3. **Toolbar handler** — `app/components/editor/handler.ts`: add a `jXxx` entry
   with `canExecute` / `execute` / `isActive`.
4. **Wire into the UI** — `JEditor.vue`: import the extension, add it to the
   `extensions` array, and add a toolbar item (`itemsLeft`) and/or a suggestion
   command (`commands`, or `aicommands` for AI nodes).
5. **Persist** — JEditor emits `save` with `{ id, content }` (also bound to
   `Mod-Shift-Enter`); `app/app.vue` saves via `editor.update` and updates
   `?id=`.

### Example: `jCounter`

A block that stores a `count` attr and increments it on click.

`app/components/editor/JCounter.vue`:

```vue
<script setup lang="ts">
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/vue-3'

const props = defineProps<NodeViewProps>()
const inc = () => props.updateAttributes({ count: props.node.attrs.count + 1 })
</script>

<template>
  <NodeViewWrapper>
    <UButton
      icon="i-lucide-plus"
      :label="`Count: ${node.attrs.count}`"
      contenteditable="false"
      @click="inc"
    />
  </NodeViewWrapper>
</template>
```

`extensions.ts`:

```typescript
import JCounterNode from './JCounter.vue'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    // ...
    jCounter: {
      insertJCounter: () => ReturnType
    }
  }
}

export const JCounter = Node.create({
  name: 'jCounter',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      count: { default: 0 },
    }
  },
  parseHTML() {
    return [{ tag: 'div[data-type="j-counter"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'j-counter' })]
  },
  addNodeView(): NodeViewRenderer {
    return VueNodeViewRenderer(JCounterNode)
  },
  addCommands() {
    return {
      insertJCounter: () => ({ commands }: CommandProps) =>
        commands.insertContent({ type: this.name }),
    }
  },
})
```

`handler.ts`:

```typescript
jCounter: {
  canExecute: (editor: Editor) => editor.can().insertContent({ type: 'jCounter' }),
  execute: (editor: Editor) => editor.chain().focus().insertContent({ type: 'jCounter' }),
  isActive: (editor: Editor) => editor.isActive('jCounter'),
},
```

`JEditor.vue`: import `JCounter` from `~/components/editor/extensions`, add it
to `extensions`, then add a toolbar item and/or slash command:

```typescript
{ kind: 'jCounter', icon: 'i-lucide-plus', tooltip: { text: 'Counter' } }   // itemsLeft
{ kind: 'jCounter', label: 'Counter', icon: 'i-lucide-plus' }               // commands
```

Notes:

- J* components in `components/editor/` must be **imported explicitly** inside
  other J* components (Nuxt auto-registers them as `EditorJXxx`).
- **Resizing** — media nodes (`jImage`, `jVideo`, `jPdf`) store `width` (and
  `height` for PDF) attrs; the view uses `useNodeResize(props)` plus
  `<JResizeHandles>` inside a `group relative` wrapper.
- **Drop/paste** — `JImageDrop`, `JAudioDrop`, `JVideoDrop`, `JPdfDrop` upload
  matching files and insert the J* node; JEditor passes them an `upload` fn.
- UEditor's built-in image node is disabled (`:image="false"`); use `jImage`.

---

## Frontend Components

### Data Flow

**Fetch at page level, pass down via props, emit events up.** Child components
must not call the API — except TipTap node views (`J*.vue`), which fetch their
own data via `$trpc`.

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
- [TipTap](https://tiptap.dev/docs) · [Workers
  AI](https://developers.cloudflare.com/workers-ai/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/commands/)
- [SeaweedFS](https://github.com/seaweedfs/seaweedfs/wiki)