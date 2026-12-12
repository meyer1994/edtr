import type { H3Event } from 'h3'
import { createAI } from 'agents/models/ai-sdk'

// access the Cloudflare Workers AI binding (`env.AI`) through the Vercel AI SDK
export const serverAI = (event: H3Event) =>
  createAI({ binding: (event.context.cloudflare.env as Env).AI })
