import type { Flashcard } from '../types'

interface Props {
  card: Flashcard
  flipped: boolean
  onFlip: () => void
}

export default function FlashCard({ card, flipped, onFlip }: Props) {
  return (
    <div
      className="w-full cursor-pointer select-none"
      style={{ perspective: '1200px' }}
      onClick={onFlip}
      role="button"
      aria-label={flipped ? 'Show question' : 'Show answer'}
    >
      <div
        className="relative h-72 sm:h-80"
        style={{
          transition: 'transform 0.5s cubic-bezier(.2,.8,.2,1)',
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className="absolute inset-0 bg-white border border-gray-200 rounded-3xl shadow-md flex flex-col items-center justify-center p-6 sm:p-10 text-center overflow-y-auto"
        >
          <span className="text-xs font-semibold text-indigo-500 uppercase tracking-wider mb-4">Question</span>
          <p className="text-lg sm:text-2xl font-semibold text-gray-800 leading-snug">{card.question}</p>
          <p className="text-xs text-gray-400 mt-6">Click or press Space to flip</p>
        </div>
        <div
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-3xl shadow-md flex flex-col items-center justify-center p-6 sm:p-10 text-center overflow-y-auto"
        >
          <span className="text-xs font-semibold text-indigo-200 uppercase tracking-wider mb-4">Answer</span>
          <p className="text-base sm:text-xl font-medium text-white leading-relaxed">{card.answer}</p>
        </div>
      </div>
    </div>
  )
}
