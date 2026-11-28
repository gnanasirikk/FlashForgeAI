import type { Deck } from '../types'
import { authEnabled } from '../lib/supabase'

interface Props {
  decks: Deck[]
  activeDeckId: string | null
  email: string | null
  open: boolean
  onClose: () => void
  onSelect: (deck: Deck) => void
  onDelete: (id: string) => void
  onNew: () => void
  onSignOut: () => void
}

export default function Sidebar({ decks, activeDeckId, email, open, onClose, onSelect, onDelete, onNew, onSignOut }: Props) {
  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={onClose}
        className={`md:hidden fixed inset-0 z-20 bg-black/30 transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />

      <aside
        className={`fixed md:static z-30 inset-y-0 left-0 w-72 bg-white border-r border-gray-100 flex flex-col h-screen transition-transform md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-extrabold tracking-tight">⚡ FlashForge <span className="text-indigo-600">AI</span></h1>
            <p className="text-xs text-gray-400 mt-0.5">{decks.length} {decks.length === 1 ? 'deck' : 'decks'}</p>
          </div>
          <button onClick={onClose} className="md:hidden text-gray-400 text-2xl leading-none" aria-label="Close menu">×</button>
        </div>

        <div className="px-4 pb-3">
          <button
            onClick={onNew}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors shadow-sm"
          >
            + New deck
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-3">
          {decks.length === 0 ? (
            <div className="text-center mt-12 px-4">
              <div className="text-3xl mb-3">🃏</div>
              <p className="text-xs text-gray-400">No decks yet. Paste some notes to make your first one.</p>
            </div>
          ) : (
            <ul className="space-y-1">
              {decks.map(deck => (
                <li key={deck.id}>
                  <div
                    onClick={() => onSelect(deck)}
                    className={`group rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${
                      activeDeckId === deck.id ? 'bg-indigo-50 ring-1 ring-indigo-200' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className={`text-sm font-medium truncate ${activeDeckId === deck.id ? 'text-indigo-700' : 'text-gray-700'}`}>{deck.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {deck.cards.length} cards · {deck.quiz.length} quiz · {new Date(deck.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={e => {
                          e.stopPropagation()
                          if (confirm(`Delete "${deck.title}"?`)) onDelete(deck.id)
                        }}
                        aria-label={`Delete ${deck.title}`}
                        className="md:opacity-0 md:group-hover:opacity-100 text-gray-300 hover:text-red-500 text-lg leading-none transition-all"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-4 border-t border-gray-100">
          {authEnabled && email ? (
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold">
                {email[0]?.toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-700 truncate">{email}</p>
                <button onClick={onSignOut} className="text-xs text-gray-400 hover:text-red-500">Sign out</button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-400">Guest mode — decks are saved in this browser only.</p>
          )}
        </div>
      </aside>
    </>
  )
}
