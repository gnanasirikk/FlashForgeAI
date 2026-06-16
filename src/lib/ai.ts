// 

export async function generateDeck(_notes: string): Promise<{
  title: string
  summary: string
  cards: { question: string; answer: string }[]
  quiz: { question: string; options: string[]; correct: number }[]
}> {
  await new Promise(res => setTimeout(res, 1500))

  return {
    title: 'Study Deck',
    summary: 'This deck covers the key concepts from your notes. Review the flashcards to reinforce your understanding, then test yourself with the quiz.',
    cards: [
      { question: 'What is the main topic discussed in these notes?', answer: 'The notes cover fundamental concepts that form the foundation of this subject area.' },
      { question: 'What is the first key concept?', answer: 'The first key concept involves understanding the core principles and how they apply in practice.' },
      { question: 'How does concept A relate to concept B?', answer: 'Concept A and B are interconnected — understanding one helps clarify the other.' },
      { question: 'What is an example of this in real life?', answer: 'A real-life example would be applying these principles in everyday scenarios and problem solving.' },
      { question: 'What are the main components?', answer: 'The main components include the foundational elements, supporting structures, and practical applications.' },
      { question: 'Why is this topic important?', answer: 'This topic is important because it underpins many related concepts and has broad practical applications.' },
      { question: 'What is the key takeaway?', answer: 'The key takeaway is that mastering these fundamentals enables deeper understanding of advanced topics.' },
      { question: 'How would you summarize this in one sentence?', answer: 'These concepts form an interconnected framework that builds toward a comprehensive understanding of the subject.' },
    ],
    quiz: [
      { question: 'Which of the following best describes the main topic?', options: ['A foundational concept', 'An advanced theory', 'A historical event', 'A technical process'], correct: 0 },
      { question: 'What is the relationship between the key concepts?', options: ['They are unrelated', 'They contradict each other', 'They are interconnected', 'Only one is relevant'], correct: 2 },
      { question: 'Which is a real-world application of these concepts?', options: ['Ignoring the principles', 'Applying them in practice', 'Memorizing without understanding', 'Avoiding practical use'], correct: 1 },
      { question: 'What makes these concepts important?', options: ['They are rarely used', 'They have no applications', 'They underpin related concepts', 'They are too complex'], correct: 2 },
      { question: 'What is the best way to master this material?', options: ['Skip the basics', 'Only read once', 'Review and practice regularly', 'Avoid quizzes'], correct: 2 },
    ],
  }
}