import { useState } from 'react'
import { useDecks } from './hooks/useDecks'
import { generateDeck } from './lib/ai'
import NoteInput from './components/NoteInput'
import CardDeck from './components/CardDeck'
import QuizMode from './components/QuizMode'
import Sidebar from './components/Sidebar'
import type { Deck, View } from './types'

export default function App() {
  const { decks, addDeck, deleteDeck } = useDecks()
  const [activeDeck, setActiveDeck] = useState<Deck | null>(null)
  const [view, setView] = useState<View>('input')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGenerate = async (notes: string) => {
    setLoading(true)
    setError('')
    try {
      const result = await generateDeck(notes)
      const deck = addDeck(result)
      setActiveDeck(deck)
      setView('cards')
    } catch (e) {
      setError('Something went wrong. Check your API key and try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (deck: Deck) => {
    setActiveDeck(deck)
    setView('cards')
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        decks={decks}
        activeDeckId={activeDeck?.id ?? null}
        onSelect={handleSelect}
        onDelete={deleteDeck}
        onNew={() => { setActiveDeck(null); setView('input') }}
      />

      <main className="flex-1 overflow-y-auto">
        {error && (
          <div className="max-w-3xl mx-auto px-6 pt-6">
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          </div>
        )}

        {view === 'input' && (
          <NoteInput onGenerate={handleGenerate} loading={loading} />
        )}

        {view === 'cards' && activeDeck && (
          <CardDeck
            deck={activeDeck}
            onStartQuiz={() => setView('quiz')}
            onBack={() => setView('input')}
          />
        )}

        {view === 'quiz' && activeDeck && (
          <QuizMode
            deck={activeDeck}
            onBack={() => setView('cards')}
          />
        )}
      </main>
    </div>
  )
}