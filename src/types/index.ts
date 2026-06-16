export interface Flashcard {
  id?: string
  question: string
  answer: string
}

export interface QuizQuestion {
  id?: string
  question: string
  options: string[]
  correct: number
}

export interface Deck {
  id: string
  title: string
  summary: string
  cards: Flashcard[]
  quiz: QuizQuestion[]
  createdAt: string
}

export type View = 'input' | 'cards' | 'quiz' | 'results'