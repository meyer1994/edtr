import { createTRPCClient, localLink, routerType } from '@trpc/client'
import { createTRPCContext } from '~~/server/lib/trpc'
import { appRouter, type AppRouter } from '~~/server/trpc'

// SSR: call the router in-process instead of fetching our own URL over HTTP
export default defineNuxtPlugin(() => {
  const event = useRequestEvent()
  if (!event) throw new Error('No event found')

  const trpc = createTRPCClient({
    router: routerType<AppRouter>(),
    links: [
      localLink({
        router: appRouter,
        createContext: () => createTRPCContext(event),
      }),
    ],
  })

  return { provide: { trpc } }
})
