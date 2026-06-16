import { useState } from 'react'
import type { Flashcard } from '../types'

interface Props {
  card: Flashcard
  index: number
  total: number
  onNext: () => void
  onPrev: () => void
}

export default function FlashCard({ card, index, total, onNext, onPrev }: Props) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div className="flex flex-col items-center justify-center py-10 px-6">
      <div className="text-sm text-gray-400 mb-6">{index + 1} / {total}</div>

      <div
        className="w-full max-w-xl cursor-pointer"
        style={{ perspective: '1000px' }}
        onClick={() => setFlipped(f => !f)}
      >
        <div
          style={{
            transition: 'transform 0.5s',
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            position: 'relative',
            height: '260px',
          }}
        >
          {/* Front */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 bg-white border border-gray-200 rounded-2xl shadow-sm flex flex-col items-center justify-center p-8 text-center"
          >
            <span className="text-xs font-medium text-blue-400 uppercase tracking-wider mb-4">Question</span>
            <p className="text-xl font-medium text-gray-800">{card.question}</p>
            <p className="text-xs text-gray-400 mt-6">Click to reveal answer</p>
          </div>

          {/* Back */}
          <div
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            className="absolute inset-0 bg-blue-500 border border-blue-400 rounded-2xl shadow-sm flex flex-col items-center justify-center p-8 text-center"
          >
            <span className="text-xs font-medium text-blue-200 uppercase tracking-wider mb-4">Answer</span>
            <p className="text-xl font-medium text-white">{card.answer}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mt-8">
        <button
          onClick={() => { setFlipped(false); onPrev() }}
          disabled={index === 0}
          className="px-5 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-30 transition-colors"
        >
          ← Prev
        </button>
        <button
          onClick={() => setFlipped(false)}
          className="px-5 py-2 bg-gray-100 rounded-xl text-sm text-gray-600 hover:bg-gray-200 transition-colors"
        >
          Flip
        </button>
        <button
          onClick={() => { setFlipped(false); onNext() }}
          disabled={index === total - 1}
          className="px-5 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-30 transition-colors"
        >
          Next →
        </button>
      </div>
    </div>
  )
}