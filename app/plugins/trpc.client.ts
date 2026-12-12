import { createTRPCClient, httpBatchLink, httpLink, isNonJsonSerializable, routerType, splitLink } from '@trpc/client'
import { loggerLink } from '@trpc/client/links/loggerLink'
import type { AppRouter } from '~~/server/trpc'

// browser: call /api/trpc over HTTP
export default defineNuxtPlugin(() => {
  const trpc = createTRPCClient({
    router: routerType<AppRouter>(),
    links: [
      loggerLink({ enabled: () => import.meta.dev }),
      splitLink({
        condition: op => isNonJsonSerializable(op.input),
        true: httpLink({ url: '/api/trpc' }),
        false: httpBatchLink({ url: '/api/trpc' }),
      }),
    ],
  })

  return { provide: { trpc } }
})
