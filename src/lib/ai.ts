import { supabase } from './supabase'
import type { Deck } from '../types'

export type GeneratedDeck = Omit<Deck, 'id' | 'createdAt'> & { provider?: string }

export interface GenerateOptions {
  cardCount: number
  quizCount: number
}

export async function generateDeck(notes: string, opts: GenerateOptions): Promise<GeneratedDeck> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (supabase) {
    const { data } = await supabase.auth.getSession()
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`
  }

  let res: Response
  try {
    res = await fetch('/api/generate', {
      method: 'POST',
      headers,
      body: JSON.stringify({ notes, ...opts }),
    })
  } catch {
    throw new Error("Couldn't reach the server. Check your connection and try again.")
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 404) throw new Error('The AI endpoint was not found. Restart `npm run dev`.')
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data as GeneratedDeck
}
