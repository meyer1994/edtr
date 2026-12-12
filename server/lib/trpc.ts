import { initTRPC } from '@trpc/server'
import type { H3Event } from 'h3'
import { serverAI } from './ai'
import { serverDrizzle } from './drizzle'
import { serverFiles } from './files'

export type TRPCContext = {
  event: H3Event

  db: ReturnType<typeof serverDrizzle>
  files: ReturnType<typeof serverFiles>
  ai: ReturnType<typeof serverAI>
}

export const createTRPCContext = async (event: H3Event): Promise<TRPCContext> => {
  const db = serverDrizzle(event)
  const files = serverFiles(event)
  const ai = serverAI(event)

  return { event, db, files, ai }
}

const t = initTRPC.context<TRPCContext>().create()

const logger = t.middleware(async ({ next, ctx }) => {
  const path = ctx.event.path.split('?')[0]
  console.info(`[server.trpc] start ${path}`)

  const start = Date.now()
  const result = await next({ ctx })
  const end = Date.now()
  console.info(`[server.trpc] end ${path} - ${end - start}ms`)

  if (!result.ok) throw createError({
    status: 500,
    message: result.error.message,
    data: result.error,
  })

  return result
})

export const createTRPCRouter = t.router
export const createCallerFactory = t.createCallerFactory
export const baseProcedure = t.procedure.use(logger)
