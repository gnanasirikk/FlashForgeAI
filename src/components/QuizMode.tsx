import { useState } from 'react'
import type { Deck } from '../types'

interface Props {
  deck: Deck
  onBack: () => void
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

export default function QuizMode({ deck, onBack }: Props) {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [answers, setAnswers] = useState<number[]>([])
  const [done, setDone] = useState(false)

  const quiz = deck.quiz
  const question = quiz[current]
  const score = answers.filter((a, i) => a === quiz[i].correct).length

  const restart = () => {
    setCurrent(0)
    setSelected(null)
    setAnswers([])
    setDone(false)
  }

  const handleNext = () => {
    if (selected === null) return
    setAnswers(a => [...a, selected])
    if (current + 1 >= quiz.length) setDone(true)
    else {
      setCurrent(c => c + 1)
      setSelected(null)
    }
  }

  if (quiz.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16 text-center text-gray-500">
        This deck has no quiz questions. <button onClick={onBack} className="text-indigo-600 font-semibold">Back to cards</button>
      </div>
    )
  }

  if (done) {
    const pct = Math.round((score / quiz.length) * 100)
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12 text-center">
        <div className="text-6xl mb-4">{pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '📚'}</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">
          {pct >= 80 ? 'Excellent!' : pct >= 50 ? 'Good effort!' : 'Keep studying!'}
        </h2>
        <p className="text-gray-500 mb-8">
          You scored <span className="font-bold text-indigo-600">{score}/{quiz.length}</span> ({pct}%)
        </p>

        <div className="space-y-3 text-left mb-8">
          {quiz.map((q, i) => {
            const right = answers[i] === q.correct
            return (
              <div key={q.id ?? i} className={`border rounded-xl p-4 ${right ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
                <p className="text-sm font-medium text-gray-800 mb-1">{q.question}</p>
                <p className={`text-xs ${right ? 'text-emerald-700' : 'text-red-600'}`}>
                  {right ? '✓ Correct' : `✗ You chose "${q.options[answers[i]]}". Correct: ${q.options[q.correct]}`}
                </p>
                {q.explanation && <p className="text-xs text-gray-500 mt-1.5">{q.explanation}</p>}
              </div>
            )
          })}
        </div>

        <div className="flex justify-center gap-3">
          <button onClick={restart} className="border border-gray-200 bg-white hover:bg-gray-50 font-semibold px-5 py-2.5 rounded-xl text-sm">Retry quiz</button>
          <button onClick={onBack} className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm">Back to cards</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-700">← Cards</button>
        <span className="text-sm text-gray-400">Question {current + 1} / {quiz.length}</span>
      </div>

      <div className="w-full bg-gray-100 rounded-full h-1.5 mb-8">
        <div className="bg-indigo-500 h-1.5 rounded-full transition-all" style={{ width: `${(current / quiz.length) * 100}%` }} />
      </div>

      <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-6 leading-snug">{question.question}</h2>

      <div className="space-y-3 mb-6">
        {question.options.map((opt, i) => {
          let style = 'border-gray-200 bg-white hover:border-indigo-300 hover:bg-indigo-50'
          if (selected !== null) {
            if (i === question.correct) style = 'border-emerald-400 bg-emerald-50'
            else if (i === selected) style = 'border-red-400 bg-red-50'
            else style = 'border-gray-100 bg-gray-50 opacity-60'
          }
          return (
            <button
              key={i}
              onClick={() => selected === null && setSelected(i)}
              className={`w-full text-left border rounded-xl p-4 text-sm text-gray-800 transition-colors flex gap-3 ${style}`}
            >
              <span className="font-bold text-gray-400">{LETTERS[i]}</span>
              <span>{opt}</span>
            </button>
          )
        })}
      </div>

      {selected !== null && question.explanation && (
        <div className={`text-sm rounded-xl p-4 mb-6 ${selected === question.correct ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
          <span className="font-semibold">{selected === question.correct ? 'Correct! ' : 'Not quite. '}</span>
          {question.explanation}
        </div>
      )}

      <button
        onClick={handleNext}
        disabled={selected === null}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-semibold py-3 rounded-xl text-sm transition-colors"
      >
        {current + 1 === quiz.length ? 'See results' : 'Next question →'}
      </button>
    </div>
  )
}
