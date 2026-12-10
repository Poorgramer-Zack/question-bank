import bank from '@/assets/questions.json'
import explanations from '@/assets/explanations.json'

export const subjects = bank.subjects

export const allQuestions = bank.subjects.flatMap((subject) =>
  subject.questions.map((question) => ({
    ...question,
    ...(explanations[question.id] ?? {}),
    subjectId: subject.id,
    subjectName: subject.name,
  })),
)

export const questionById = new Map(allQuestions.map((question) => [question.id, question]))

export const totalQuestions = allQuestions.length

export function questionsOfSubject(subjectId) {
  if (subjectId === 'all') return allQuestions
  return allQuestions.filter((question) => question.subjectId === subjectId)
}
