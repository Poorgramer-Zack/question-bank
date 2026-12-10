import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { gradeSession } from '@/utils/practice'

export const usePracticeStore = defineStore('practice', () => {
  const questions = ref([])
  const answers = ref([])
  const currentIndex = ref(0)
  const config = ref({ subjectId: 'all', count: 10 })
  const startedAt = ref(null)
  const finishedAt = ref(null)

  const hasSession = computed(() => questions.value.length > 0)
  const currentQuestion = computed(() => questions.value[currentIndex.value] ?? null)
  const currentAnswer = computed(
    () => answers.value.find((answer) => answer.questionId === currentQuestion.value?.id) ?? null,
  )
  const isAnswered = computed(() => Boolean(currentAnswer.value))
  const isLast = computed(
    () => hasSession.value && currentIndex.value >= questions.value.length - 1,
  )
  const isFinished = computed(
    () => hasSession.value && answers.value.length === questions.value.length,
  )
  const progressPercentage = computed(() =>
    hasSession.value ? Math.round((answers.value.length / questions.value.length) * 100) : 0,
  )

  const result = computed(() => gradeSession(answers.value))
  const wrongAnswers = computed(() => answers.value.filter((answer) => !answer.correct))

  const durationSeconds = computed(() => {
    if (!startedAt.value || !finishedAt.value) return 0
    return Math.max(1, Math.round((finishedAt.value - startedAt.value) / 1000))
  })

  function start(list, nextConfig) {
    questions.value = list
    answers.value = []
    currentIndex.value = 0
    startedAt.value = Date.now()
    finishedAt.value = null
    if (nextConfig) config.value = { ...nextConfig }
  }

  function answer(selected) {
    const question = currentQuestion.value
    if (!question || isAnswered.value) return null

    const entry = {
      questionId: question.id,
      selected,
      correct: selected === question.answer,
    }
    answers.value = [...answers.value, entry]

    if (answers.value.length === questions.value.length) {
      finishedAt.value = Date.now()
    }
    return entry
  }

  function next() {
    if (!isLast.value) currentIndex.value += 1
  }

  function reset() {
    questions.value = []
    answers.value = []
    currentIndex.value = 0
    startedAt.value = null
    finishedAt.value = null
  }

  return {
    questions,
    answers,
    currentIndex,
    config,
    hasSession,
    currentQuestion,
    currentAnswer,
    isAnswered,
    isLast,
    isFinished,
    progressPercentage,
    result,
    wrongAnswers,
    durationSeconds,
    start,
    answer,
    next,
    reset,
  }
})
