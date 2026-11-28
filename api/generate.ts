// Vercel serverless function: POST /api/generate
// Body: { notes: string, cardCount?: number, quizCount?: number }
// Set ANTHROPIC_API_KEY (and optionally SUPABASE_URL / SUPABASE_ANON_KEY) in Vercel.
import { handleGenerate } from '../server/generate.js'

export const maxDuration = 60

export async function POST(request: Request) {
  return handleGenerate(request)
}
