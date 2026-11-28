import { useEffect, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { User } from '@supabase/supabase-js'
import type { Deck } from '../types'
import { supabase } from '../lib/supabase'

const LOCAL_KEY = 'flashforge_decks'

type NewDeck = Omit<Deck, 'id' | 'createdAt'>

interface DeckRow {
  id: string
  title: string
  summary: string
  key_points: string[]
  cards: Deck['cards']
  quiz: Deck['quiz']
  created_at: string
}

const fromRow = (r: DeckRow): Deck => ({
  id: r.id,
  title: r.title,
  summary: r.summary,
  keyPoints: r.key_points ?? [],
  cards: r.cards ?? [],
  quiz: r.quiz ?? [],
  createdAt: r.created_at,
})

const toRow = (d: Deck) => ({
  id: d.id,
  title: d.title,
  summary: d.summary,
  key_points: d.keyPoints ?? [],
  cards: d.cards,
  quiz: d.quiz,
  created_at: d.createdAt,
})

function readLocal(): Deck[] {
  try {
    const saved = localStorage.getItem(LOCAL_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function writeLocal(decks: Deck[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(decks))
  } catch {
    /* storage full or blocked — ignore */
  }
}

/**
 * Signed in → decks live in Supabase (synced across devices).
 * Guest / auth not configured → decks live in localStorage.
 * On first sign-in, any guest decks are moved into the account.
 */
export function useDecks(user: User | null) {
  const cloud = Boolean(supabase && user)
  const [decks, setDecks] = useState<Deck[]>(() => (cloud ? [] : readLocal()))
  const [syncError, setSyncError] = useState('')

  // Workspace is keyed by user id, so `user` is fixed for the lifetime of this hook.
  useEffect(() => {
    if (!supabase || !user) return
    const sb = supabase
    let cancelled = false
    ;(async () => {
      // Move guest decks into the account
      const local = readLocal()
      if (local.length) {
        const { error } = await sb.from('decks').upsert(local.map(toRow))
        if (!error) writeLocal([])
      }
      const { data, error } = await sb
        .from('decks')
        .select('*')
        .order('created_at', { ascending: false })
      if (cancelled) return
      if (error) {
        setSyncError(`Couldn't load your decks: ${error.message}`)
        return
      }
      setDecks((data as DeckRow[]).map(fromRow))
    })()
    return () => { cancelled = true }
  }, [user])

  const addDeck = async (deck: NewDeck) => {
    const newDeck: Deck = {
      ...deck,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      cards: deck.cards.map(c => ({ ...c, id: uuidv4() })),
      quiz: deck.quiz.map(q => ({ ...q, id: uuidv4() })),
    }
    setDecks(prev => {
      const next = [newDeck, ...prev]
      if (!cloud) writeLocal(next)
      return next
    })
    if (cloud && supabase) {
      const { error } = await supabase.from('decks').insert(toRow(newDeck))
      if (error) setSyncError(`Deck created but not saved to your account: ${error.message}`)
    }
    return newDeck
  }

  const deleteDeck = async (id: string) => {
    setDecks(prev => {
      const next = prev.filter(d => d.id !== id)
      if (!cloud) writeLocal(next)
      return next
    })
    if (cloud && supabase) {
      const { error } = await supabase.from('decks').delete().eq('id', id)
      if (error) setSyncError(`Couldn't delete deck: ${error.message}`)
    }
  }

  return { decks, addDeck, deleteDeck, syncError, clearSyncError: () => setSyncError('') }
}
