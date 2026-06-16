import { useState } from 'react'

interface Props {
  onGenerate: (notes: string) => void
  loading: boolean
}

export default function NoteInput({ onGenerate, loading }: Props) {
  const [notes, setNotes] = useState('')

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-800 mb-3">
          ⚡ FlashForge AI
        </h1>
        <p className="text-gray-500 text-lg">
          Paste your notes — AI generates flashcards, quizzes, and summaries instantly
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
        <label className="text-sm font-medium text-gray-700 block">
          Paste your notes or study material
        </label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="e.g. Photosynthesis is the process by which plants convert sunlight into energy. It occurs in the chloroplasts..."
          className="w-full h-64 border border-gray-200 rounded-xl p-4 text-sm text-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-blue-300 placeholder-gray-300"
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">{notes.length} characters</span>
          <button
            onClick={() => onGenerate(notes)}
            disabled={notes.trim().length < 50 || loading}
            className="bg-blue-500 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-6 py-2.5 rounded-xl transition-colors text-sm"
          >
            {loading ? 'Generating...' : '✨ Generate Deck'}
          </button>
        </div>
        {notes.trim().length > 0 && notes.trim().length < 50 && (
          <p className="text-xs text-red-400">Add at least 50 characters for better results</p>
        )}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4 text-center">
        {[
          { icon: '🃏', label: '8 Flashcards', desc: 'Auto-generated Q&A pairs' },
          { icon: '📝', label: '5 Quiz Questions', desc: 'Multiple choice with scoring' },
          { icon: '📋', label: 'AI Summary', desc: 'Key concepts in 3 sentences' },
        ].map(f => (
          <div key={f.label} className="bg-white border border-gray-100 rounded-xl p-4">
            <div className="text-2xl mb-2">{f.icon}</div>
            <div className="text-sm font-medium text-gray-700">{f.label}</div>
            <div className="text-xs text-gray-400 mt-1">{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}