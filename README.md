# edtr

A TipTap block editor built with Nuxt 4 + Nuxt UI + tRPC on Cloudflare Workers
(D1 + R2 + Workers AI).

The editor lives at `/` (`app/app.vue`): opening it without `?id=` creates a new
document; `?id=<id>` loads the latest revision. Save with the toolbar button or
`Mod-Shift-Enter`. Images, audio, video and PDFs can be inserted from the
toolbar or dropped/pasted into the editor, and media blocks are resizable.

## Endpoints

```text
/api/trpc         tRPC endpoint
```

### tRPC procedures

All procedures are public.

```text
ping              query
health            query
editor.create     mutation  new document
editor.get        query     latest revision
editor.update     mutation  save a new revision
chat.list         query
chat.ask          mutation  Workers AI chat reply
chat.append       mutation
chat.clear        mutation
ai.ask            mutation  Workers AI one-shot prompt
ai.get            query
files.create      mutation  upload (FormData, max 10MB)
files.get         query     metadata + signed URL
files.list        query
files.delete      mutation
```

## Development

```bash
pnpm install
cp -v .env.example .env
docker compose up -d          # SeaweedFS: S3 on localhost:9000, bucket edtr
pnpm db:migrate -- --local
pnpm dev
```

## Database

```bash
# After schema changes
pnpm db:generate

# Apply migrations
pnpm db:migrate -- --local
pnpm db:migrate -- --remote
```

## Deploy

```bash
pnpm build
pnpm cf:deploy
```

Regenerate Worker binding types after changing `wrangler.jsonc`:

```bash
pnpm cf:types
```
