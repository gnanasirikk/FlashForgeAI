import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent } from 'react'
import type { GenerateOptions } from '../lib/ai'

interface Props {
  onGenerate: (notes: string, opts: GenerateOptions) => void
  loading: boolean
}

const MIN = 20
const MAX = 200_000
const DRAFT_KEY = 'flashforge_draft'
const TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|html?|xml|rtf|tex|srt|vtt|py|js|ts|java|c|cpp|cs|go|rb|sql|ya?ml)$/i

const SAMPLE = `Photosynthesis is the process by which green plants, algae and some bacteria convert light energy into chemical energy. It takes place mainly in the chloroplasts, which contain the pigment chlorophyll.

The light-dependent reactions occur in the thylakoid membranes. They split water (photolysis), release oxygen, and produce ATP and NADPH.

The Calvin cycle (light-independent reactions) happens in the stroma. It uses ATP and NADPH to fix carbon dioxide into glucose. The key enzyme is RuBisCO.

Overall equation: 6CO2 + 6H2O + light → C6H12O6 + 6O2. Limiting factors include light intensity, CO2 concentration and temperature.`

const LOADING_STEPS = ['Reading your notes…', 'Finding key concepts…', 'Writing flashcards…', 'Building the quiz…', 'Almost there…']

/** Turn pasted HTML (from web pages, Google Docs, Word) into clean readable text. */
function htmlToText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('script,style,noscript').forEach(n => n.remove())
  doc.querySelectorAll('br').forEach(n => n.replaceWith('\n'))
  doc.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,tr,section,article').forEach(n => n.append('\n'))
  doc.querySelectorAll('li').forEach(n => n.prepend('• '))
  return (doc.body.textContent ?? '').replace(/\n{3,}/g, '\n\n').trim()
}

function readDraft() {
  try {
    return localStorage.getItem(DRAFT_KEY) ?? ''
  } catch {
    return ''
  }
}

export default function NoteInput({ onGenerate, loading }: Props) {
  const [notes, setNotes] = useState(readDraft)
  const [cardCount, setCardCount] = useState(10)
  const [quizCount, setQuizCount] = useState(5)
  const [dragging, setDragging] = useState(false)
  const [fileError, setFileError] = useState('')
  const [step, setStep] = useState(0)
  const fileRef = useRef<HTMLInputElement>(null)
  const textRef = useRef<HTMLTextAreaElement>(null)

  const len = notes.trim().length
  const tooShort = len > 0 && len < MIN
  const tooLong = len > MAX
  const canGenerate = len >= MIN && !tooLong && !loading

  // Keep unsent notes if the page reloads
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, notes)
    } catch { /* ignore */ }
  }, [notes])

  // Cycle loading messages
  useEffect(() => {
    if (!loading) return
    const t = setInterval(() => setStep(s => Math.min(s + 1, LOADING_STEPS.length - 1)), 2500)
    return () => { clearInterval(t); setStep(0) }
  }, [loading])

  const generate = () => {
    if (canGenerate) onGenerate(notes.trim(), { cardCount, quizCount })
  }

  // Prefer clean text, but convert HTML when that's all the clipboard has (or plain text is empty)
  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const plain = e.clipboardData.getData('text/plain')
    if (plain.trim()) return // default paste is fine
    const html = e.clipboardData.getData('text/html')
    if (html) {
      e.preventDefault()
      insertAtCursor(htmlToText(html))
    }
  }

  const insertAtCursor = (text: string) => {
    const el = textRef.current
    if (!el) return setNotes(n => n + text)
    const { selectionStart: s, selectionEnd: end } = el
    setNotes(n => n.slice(0, s) + text + n.slice(end))
  }

  const loadFile = async (file: File) => {
    setFileError('')
    if (file.size > 5 * 1024 * 1024) return setFileError('That file is over 5 MB.')
    if (!(file.type.startsWith('text/') || file.type === 'application/json' || TEXT_EXT.test(file.name))) {
      return setFileError('Only text files (.txt, .md, .csv, .html…) are supported. For PDFs or Word docs, copy the text and paste it here.')
    }
    let text = await file.text()
    if (/\.html?$/i.test(file.name) || file.type === 'text/html') text = htmlToText(text)
    setNotes(n => (n.trim() ? `${n.trim()}\n\n${text}` : text))
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) loadFile(file)
    else {
      const text = e.dataTransfer.getData('text/plain')
      if (text) setNotes(n => n + text)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="text-center mb-8 sm:mb-10">
        <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 rounded-full px-3 py-1 mb-4">
          AI study deck generator
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-3">
          Turn any notes into{' '}
          <span className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">flashcards</span>
        </h1>
        <p className="text-gray-500 text-base sm:text-lg">
          Paste text, drop a file, or just type a topic — get flashcards, a quiz and a summary.
        </p>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`bg-white rounded-2xl border shadow-sm p-4 sm:p-6 space-y-4 transition-colors ${
          dragging ? 'border-indigo-400 ring-4 ring-indigo-100' : 'border-gray-200'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="notes" className="text-sm font-semibold text-gray-700">Your study material</label>
          <div className="flex gap-2">
            <button onClick={() => fileRef.current?.click()} className="text-xs font-medium text-gray-500 hover:text-indigo-600 border border-gray-200 rounded-lg px-2.5 py-1">
              Upload file
            </button>
            {!notes && (
              <button onClick={() => setNotes(SAMPLE)} className="text-xs font-medium text-gray-500 hover:text-indigo-600 border border-gray-200 rounded-lg px-2.5 py-1">
                Try a sample
              </button>
            )}
            {notes && (
              <button onClick={() => setNotes('')} className="text-xs font-medium text-gray-500 hover:text-red-600 border border-gray-200 rounded-lg px-2.5 py-1">
                Clear
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,.markdown,.csv,.tsv,.json,.html,.htm,.xml,.srt,.vtt,text/*"
            className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) loadFile(f); e.target.value = '' }}
          />
        </div>

        <textarea
          id="notes"
          ref={textRef}
          value={notes}
          onChange={e => setNotes(e.target.value)}
          onPaste={handlePaste}
          onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') generate() }}
          placeholder={'Paste lecture notes, an article, a transcript… or just type a topic like "The French Revolution".\n\nYou can also drag a .txt or .md file here.'}
          className="w-full h-64 sm:h-72 border border-gray-200 rounded-xl p-4 text-sm leading-relaxed text-gray-800 resize-y focus:outline-none focus:ring-2 focus:ring-indigo-300 placeholder-gray-400"
        />

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Stepper label="Flashcards" value={cardCount} min={3} max={30} onChange={setCardCount} />
          <Stepper label="Quiz questions" value={quizCount} min={3} max={20} onChange={setQuizCount} />
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <span className={`text-xs ${tooLong ? 'text-red-500' : 'text-gray-400'}`}>
            {len.toLocaleString()} / {MAX.toLocaleString()} characters
            <span className="hidden sm:inline"> · ⌘/Ctrl + Enter to generate</span>
          </span>
          <button
            onClick={generate}
            disabled={!canGenerate}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-xl transition-colors text-sm shadow-sm min-w-48"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                {LOADING_STEPS[step]}
              </span>
            ) : '✨ Generate deck'}
          </button>
        </div>
        {tooShort && <p className="text-xs text-amber-600">Add a bit more — at least {MIN} characters.</p>}
        {tooLong && <p className="text-xs text-red-500">That's too long for one deck. Split it into smaller parts.</p>}
        {fileError && <p className="text-xs text-red-500">{fileError}</p>}
      </div>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-center">
        {[
          { icon: '🃏', label: 'Flashcards', desc: 'Flip cards with keyboard shortcuts' },
          { icon: '📝', label: 'Quizzes', desc: 'Multiple choice with explanations' },
          { icon: '📋', label: 'Summaries', desc: 'Key points at a glance' },
        ].map(f => (
          <div key={f.label} className="bg-white border border-gray-100 rounded-xl p-4">
            <div className="text-2xl mb-2">{f.icon}</div>
            <div className="text-sm font-semibold text-gray-700">{f.label}</div>
            <div className="text-xs text-gray-400 mt-1">{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Stepper({ label, value, min, max, onChange }: {
  label: string; value: number; min: number; max: number; onChange: (n: number) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <div className="flex items-center border border-gray-200 rounded-lg">
        <button onClick={() => onChange(Math.max(min, value - 1))} className="px-2.5 py-1 text-gray-500 hover:text-indigo-600" aria-label={`Fewer ${label}`}>−</button>
        <span className="w-7 text-center text-sm font-semibold tabular-nums">{value}</span>
        <button onClick={() => onChange(Math.min(max, value + 1))} className="px-2.5 py-1 text-gray-500 hover:text-indigo-600" aria-label={`More ${label}`}>+</button>
      </div>
    </div>
  )
}
