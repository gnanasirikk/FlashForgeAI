import { useState, useEffect } from 'react'
import type { Deck } from '../types'
import { v4 as uuidv4 } from 'uuid'

export function useDecks() {
  const [decks, setDecks] = useState<Deck[]>(() => {
    try {
      const saved = localStorage.getItem('flashforge_decks')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('flashforge_decks', JSON.stringify(decks))
  }, [decks])

  const addDeck = (deck: Omit<Deck, 'id' | 'createdAt'>) => {
    const newDeck: Deck = {
      ...deck,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      cards: deck.cards.map(c => ({ ...c, id: uuidv4() })),
      quiz: deck.quiz.map(q => ({ ...q, id: uuidv4() })),
    }
    setDecks(prev => [newDeck, ...prev])
    return newDeck
  }

  const deleteDeck = (id: string) =>
    setDecks(prev => prev.filter(d => d.id !== id))

  return { decks, addDeck, deleteDeck }
}