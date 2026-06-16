import type { Deck } from '../types'

interface Props {
  decks: Deck[]
  activeDeckId: string | null
  onSelect: (deck: Deck) => void
  onDelete: (id: string) => void
  onNew: () => void
}

export default function Sidebar({ decks, activeDeckId, onSelect, onDelete, onNew }: Props) {
  return (
    <div className="w-64 bg-white border-r border-gray-100 flex flex-col min-h-screen pt-4">
      <div className="p-4 border-b border-gray-100">
        <button
          onClick={onNew}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium py-2 rounded-xl transition-colors"
        >
          + New Deck
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {decks.length === 0 ? (
          <p className="text-xs text-gray-400 text-center mt-8">No decks yet. Generate your first one!</p>
        ) : (
          <div className="space-y-2">
            {decks.map(deck => (
              <div
                key={deck.id}
                onClick={() => onSelect(deck)}
                className={`group rounded-xl p-3 cursor-pointer transition-colors ${
                  activeDeckId === deck.id ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50 border border-transparent'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{deck.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{deck.cards.length} cards · {deck.quiz.length} questions</p>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); onDelete(deck.id) }}
                    className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-lg leading-none transition-all"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}