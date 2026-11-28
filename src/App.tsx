import { useState } from 'react'
import { useAuth } from './hooks/useAuth'
import { useDecks } from './hooks/useDecks'
import { generateDeck, type GenerateOptions } from './lib/ai'
import { authEnabled } from './lib/supabase'
import AuthScreen from './components/AuthScreen'
import NoteInput from './components/NoteInput'
import CardDeck from './components/CardDeck'
import QuizMode from './components/QuizMode'
import Sidebar from './components/Sidebar'
import type { View } from './types'

export default function App() {
  const { user, ready, signOut } = useAuth()

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-8 w-8 rounded-full border-2 border-indigo-200 border-t-indigo-600 animate-spin" />
      </div>
    )
  }
  if (authEnabled && !user) return <AuthScreen />

  return <Workspace key={user?.id ?? 'guest'} email={user?.email ?? null} onSignOut={signOut} user={user} />
}

function Workspace({ user, email, onSignOut }: {
  user: ReturnType<typeof useAuth>['user']
  email: string | null
  onSignOut: () => void
}) {
  const { decks, addDeck, deleteDeck, syncError, clearSyncError } = useDecks(user)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [view, setView] = useState<View>('input')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const activeDeck = decks.find(d => d.id === activeId) ?? null

  const handleGenerate = async (notes: string, opts: GenerateOptions) => {
    setLoading(true)
    setError('')
    try {
      const result = await generateDeck(notes, opts)
      const deck = await addDeck(result)
      setActiveId(deck.id)
      setView('cards')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const banner = error || syncError

  return (
    <div className="flex h-screen bg-slate-50 text-gray-900">
      <Sidebar
        decks={decks}
        activeDeckId={activeDeck?.id ?? null}
        email={email}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onSelect={d => { setActiveId(d.id); setView('cards'); setMenuOpen(false) }}
        onDelete={id => { deleteDeck(id); if (id === activeId) { setActiveId(null); setView('input') } }}
        onNew={() => { setActiveId(null); setView('input'); setMenuOpen(false) }}
        onSignOut={onSignOut}
      />

      <main className="flex-1 overflow-y-auto">
        {/* Mobile top bar */}
        <div className="md:hidden sticky top-0 z-10 flex items-center justify-between bg-white/90 backdrop-blur border-b border-gray-100 px-4 py-3">
          <button onClick={() => setMenuOpen(true)} aria-label="Open menu" className="text-gray-600 text-xl leading-none">☰</button>
          <span className="font-bold">⚡ FlashForge</span>
          <span className="w-5" />
        </div>

        {banner && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6">
            <div className="flex items-start justify-between gap-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              <span>{banner}</span>
              <button onClick={() => { setError(''); clearSyncError() }} className="text-red-400 hover:text-red-600" aria-label="Dismiss">×</button>
            </div>
          </div>
        )}

        {view === 'input' && <NoteInput onGenerate={handleGenerate} loading={loading} />}

        {view === 'cards' && activeDeck && (
          <CardDeck
            key={activeDeck.id}
            deck={activeDeck}
            onStartQuiz={() => setView('quiz')}
            onBack={() => setView('input')}
          />
        )}

        {view === 'quiz' && activeDeck && (
          <QuizMode key={activeDeck.id} deck={activeDeck} onBack={() => setView('cards')} />
        )}
      </main>
    </div>
  )
}
