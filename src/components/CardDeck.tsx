import { useState } from 'react'
import type { Deck } from '../types'
import FlashCard from './FlashCard'

interface Props {
  deck: Deck
  onStartQuiz: () => void
  onBack: () => void
}

export default function CardDeck({ deck, onStartQuiz, onBack }: Props) {
  const [current, setCurrent] = useState(0)

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-600">← Back</button>
        <h2 className="text-lg font-semibold text-gray-800">{deck.title}</h2>
        <button
          onClick={onStartQuiz}
          className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
        >
          Take Quiz →
        </button>
      </div>

      {/* Summary */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 mb-6">
        <p className="text-xs font-medium text-blue-400 uppercase tracking-wider mb-2">AI Summary</p>
        <p className="text-sm text-blue-800 leading-relaxed">{deck.summary}</p>
      </div>

      {/* Flashcard */}
      <FlashCard
        card={deck.cards[current]}
        index={current}
        total={deck.cards.length}
        onNext={() => setCurrent(c => Math.min(c + 1, deck.cards.length - 1))}
        onPrev={() => setCurrent(c => Math.max(c - 1, 0))}
      />

      {/* All cards grid */}
      <div className="mt-8">
        <h3 className="text-sm font-medium text-gray-600 mb-3">All cards</h3>
        <div className="grid grid-cols-1 gap-3">
          {deck.cards.map((card, i) => (
            <div
              key={card.id}
              onClick={() => setCurrent(i)}
              className={`border rounded-xl p-4 cursor-pointer transition-colors ${
                i === current ? 'border-blue-300 bg-blue-50' : 'border-gray-100 bg-white hover:border-gray-200'
              }`}
            >
              <p className="text-xs text-gray-400 mb-1">Q{i + 1}</p>
              <p className="text-sm text-gray-700">{card.question}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}