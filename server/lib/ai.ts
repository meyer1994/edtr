import { createAI } from 'agents/models/ai-sdk'
import type { H3Event } from 'h3'

// access the Cloudflare Workers AI binding (`env.AI`) through the Vercel AI SDK
export const serverAI = (event: H3Event) => {
  const env = event.context.cloudflare.env as Env
  return createAI({ binding: env.AI })
}
