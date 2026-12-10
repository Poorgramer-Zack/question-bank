import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import { applyAnswer, DEFAULT_STATS } from '@/utils/practice'

const STORAGE_KEY = 'qb-progress-v1'

export const useProgressStore = defineStore('progress', () => {
  const records = useLocalStorage(STORAGE_KEY, {})

  function statsFor(questionId) {
    return { ...DEFAULT_STATS, ...(records.value[questionId] ?? {}) }
  }

  function record(questionId, isCorrect) {
    records.value = {
      ...records.value,
      [questionId]: applyAnswer(records.value[questionId], isCorrect),
    }
  }

  function reset() {
    records.value = {}
  }

  const statsList = computed(() => Object.values(records.value))
  const answeredCount = computed(() => statsList.value.length)
  const totalAttempts = computed(() =>
    statsList.value.reduce((sum, stats) => sum + stats.attempts, 0),
  )
  const totalCorrect = computed(() =>
    statsList.value.reduce((sum, stats) => sum + stats.correct, 0),
  )
  const totalWrong = computed(() => statsList.value.reduce((sum, stats) => sum + stats.wrong, 0))
  const overallAccuracy = computed(() =>
    totalAttempts.value === 0 ? 0 : Math.round((totalCorrect.value / totalAttempts.value) * 100),
  )

  return {
    records,
    statsFor,
    record,
    reset,
    answeredCount,
    totalAttempts,
    totalCorrect,
    totalWrong,
    overallAccuracy,
  }
})
