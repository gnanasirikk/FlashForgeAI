import { useEffect, useState } from 'react'
import type { Deck } from '../types'
import FlashCard from './FlashCard'

interface Props {
  deck: Deck
  onStartQuiz: () => void
  onBack: () => void
}

export default function CardDeck({ deck, onStartQuiz, onBack }: Props) {
  const [order, setOrder] = useState(() => deck.cards.map((_, i) => i))
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState<Set<number>>(new Set())

  const total = order.length
  const cardIndex = order[pos]
  const card = deck.cards[cardIndex]

  const go = (delta: number) => {
    setFlipped(false)
    setPos(p => Math.min(total - 1, Math.max(0, p + delta)))
  }

  const shuffle = () => {
    const next = [...order]
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[next[i], next[j]] = [next[j], next[i]]
    }
    setOrder(next)
    setPos(0)
    setFlipped(false)
  }

  const toggleKnown = () =>
    setKnown(prev => {
      const s = new Set(prev)
      if (s.has(cardIndex)) s.delete(cardIndex)
      else s.add(cardIndex)
      return s
    })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'TEXTAREA' || (e.target as HTMLElement)?.tagName === 'INPUT') return
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped(f => !f) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!card) return null

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex items-center justify-between gap-3 mb-6">
        <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-700 shrink-0">← New deck</button>
        <h2 className="text-base sm:text-xl font-bold text-gray-900 truncate text-center">{deck.title}</h2>
        <button
          onClick={onStartQuiz}
          disabled={deck.quiz.length === 0}
          className="shrink-0 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
        >
          Take quiz →
        </button>
      </div>

      {(deck.summary || deck.keyPoints?.length) && (
        <details open className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-5 mb-8 group">
          <summary className="text-xs font-semibold text-indigo-500 uppercase tracking-wider cursor-pointer list-none flex justify-between">
            AI summary <span className="group-open:rotate-180 transition-transform">⌄</span>
          </summary>
          {deck.summary && <p className="text-sm text-indigo-950 leading-relaxed mt-3">{deck.summary}</p>}
          {!!deck.keyPoints?.length && (
            <ul className="mt-3 space-y-1.5">
              {deck.keyPoints.map((k, i) => (
                <li key={i} className="text-sm text-indigo-900 flex gap-2"><span className="text-indigo-400">•</span>{k}</li>
              ))}
            </ul>
          )}
        </details>
      )}

      <div className="flex items-center justify-between text-sm text-gray-400 mb-3">
        <span>Card {pos + 1} of {total}</span>
        <span>{known.size} known</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-1.5 mb-6">
        <div className="bg-indigo-500 h-1.5 rounded-full transition-all" style={{ width: `${((pos + 1) / total) * 100}%` }} />
      </div>

      <FlashCard card={card} flipped={flipped} onFlip={() => setFlipped(f => !f)} />

      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-6">
        <button onClick={() => go(-1)} disabled={pos === 0} className="px-4 py-2 border border-gray-200 bg-white rounded-xl text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-30">← Prev</button>
        <button onClick={shuffle} className="px-4 py-2 border border-gray-200 bg-white rounded-xl text-sm text-gray-600 hover:bg-gray-50">🔀 Shuffle</button>
        <button
          onClick={toggleKnown}
          className={`px-4 py-2 rounded-xl text-sm border ${known.has(cardIndex) ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
        >
          {known.has(cardIndex) ? '✓ Known' : 'Mark known'}
        </button>
        <button onClick={() => go(1)} disabled={pos === total - 1} className="px-4 py-2 border border-gray-200 bg-white rounded-xl text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-30">Next →</button>
      </div>

      <div className="mt-10">
        <h3 className="text-sm font-semibold text-gray-600 mb-3">All cards</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {deck.cards.map((c, i) => (
            <button
              key={c.id ?? i}
              onClick={() => { setPos(order.indexOf(i)); setFlipped(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
              className={`text-left border rounded-xl p-4 transition-colors ${
                i === cardIndex ? 'border-indigo-300 bg-indigo-50' : 'border-gray-100 bg-white hover:border-gray-200'
              }`}
            >
              <p className="text-xs text-gray-400 mb-1 flex justify-between">Q{i + 1}{known.has(i) && <span className="text-emerald-600">✓</span>}</p>
              <p className="text-sm font-medium text-gray-800">{c.question}</p>
              <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{c.answer}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
