import { createTRPCClient, localLink } from '@trpc/client'
import { createTRPCContext } from '~~/server/lib/trpc'
import { appRouter, type AppRouter } from '~~/server/trpc'

// SSR: call the router in-process instead of fetching our own URL over HTTP
export default defineNuxtPlugin(() => {
  const event = useRequestEvent()!

  const trpc = createTRPCClient<AppRouter>({
    links: [localLink({ router: appRouter, createContext: () => createTRPCContext(event) })],
  })
  return { provide: { trpc } }
})
