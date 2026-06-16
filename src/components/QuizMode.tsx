import { useState } from 'react'
import type { Deck } from '../types'

interface Props {
  deck: Deck
  onBack: () => void
}

export default function QuizMode({ deck, onBack }: Props) {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [done, setDone] = useState(false)

  const question = deck.quiz[current]
  const score = answers.filter(Boolean).length

  const handleSelect = (i: number) => {
    if (selected !== null) return
    setSelected(i)
  }

  const handleNext = () => {
    if (selected === null) return
    const correct = selected === question.correct
    const newAnswers = [...answers, correct]
    setAnswers(newAnswers)

    if (current + 1 >= deck.quiz.length) {
      setDone(true)
    } else {
      setCurrent(c => c + 1)
      setSelected(null)
    }
  }

  if (done) {
    const pct = Math.round((score / deck.quiz.length) * 100)
    return (
      <div className="max-w-xl mx-auto px-6 py-16 text-center">
        <div className="text-6xl mb-6">{pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '📚'}</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {pct >= 80 ? 'Excellent!' : pct >= 50 ? 'Good effort!' : 'Keep studying!'}
        </h2>
        <p className="text-gray-500 mb-8">
          You scored <span className="font-semibold text-blue-500">{score}/{deck.quiz.length}</span> ({pct}%)
        </p>

        <div className="space-y-3 text-left mb-8">
          {deck.quiz.map((q, i) => (
            <div key={q.id} className={`border rounded-xl p-4 ${answers[i] ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
              <p className="text-sm font-medium text-gray-700 mb-1">{q.question}</p>
              <p className={`text-xs ${answers[i] ? 'text-green-600' : 'text-red-500'}`}>
                {answers[i] ? '✓ Correct' : `✗ Correct answer: ${q.options[q.correct]}`}
              </p>
            </div>
          ))}
        </div>

        <button onClick={onBack} className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-6 py-2.5 rounded-xl text-sm transition-colors">
          Back to deck
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-600">← Back</button>
        <span className="text-sm text-gray-400">{current + 1} / {deck.quiz.length}</span>
      </div>

      <div className="w-full bg-gray-100 rounded-full h-1.5 mb-8">
        <div
          className="bg-blue-500 h-1.5 rounded-full transition-all"
          style={{ width: `${((current) / deck.quiz.length) * 100}%` }}
        />
      </div>

      <h2 className="text-xl font-semibold text-gray-800 mb-6">{question.question}</h2>

      <div className="space-y-3 mb-8">
        {question.options.map((opt, i) => {
          let style = 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50'
          if (selected !== null) {
            if (i === question.correct) style = 'border-green-400 bg-green-50'
            else if (i === selected) style = 'border-red-400 bg-red-50'
            else style = 'border-gray-100 bg-gray-50 opacity-60'
          }
          return (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              className={`w-full text-left border rounded-xl p-4 text-sm text-gray-700 transition-colors ${style}`}
            >
              <span className="font-medium text-gray-400 mr-3">{['A', 'B', 'C', 'D'][i]}</span>
              {opt}
            </button>
          )
        })}
      </div>

      <button
        onClick={handleNext}
        disabled={selected === null}
        className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white font-medium py-3 rounded-xl text-sm transition-colors"
      >
        {current + 1 === deck.quiz.length ? 'See Results' : 'Next Question →'}
      </button>
    </div>
  )
}