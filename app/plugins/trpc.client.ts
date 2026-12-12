import { createTRPCClient, httpBatchLink, httpLink, isNonJsonSerializable, routerType, splitLink } from '@trpc/client'
import { loggerLink } from '@trpc/client/links/loggerLink'
import type { AppRouter } from '~~/server/trpc'

// browser: call /api/trpc over HTTP
export default defineNuxtPlugin(() => {
  const links = []
  if (import.meta.dev) links.push(loggerLink())

  // enables form uploads via trpc
  links.push(
    splitLink({
      condition: op => isNonJsonSerializable(op.input),
      true: httpLink({ url: '/api/trpc' }),
      false: httpBatchLink({ url: '/api/trpc' }),
    }),
  )

  const trpc = createTRPCClient({ router: routerType<AppRouter>(), links })
  return { provide: { trpc } }
})
