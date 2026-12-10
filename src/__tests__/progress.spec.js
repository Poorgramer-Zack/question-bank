import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useProgressStore } from '@/stores/progress'

describe('progress store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('記錄作答並彙總正確率', () => {
    const store = useProgressStore()

    store.record('basics-1', false)
    store.record('basics-1', true)
    store.record('basics-2', true)

    expect(store.records['basics-1']).toMatchObject({
      attempts: 2,
      correct: 1,
      wrong: 1,
      weight: 0.5,
    })
    expect(store.totalAttempts).toBe(3)
    expect(store.totalCorrect).toBe(2)
    expect(store.answeredCount).toBe(2)
    expect(store.overallAccuracy).toBe(67)
    expect(store.totalWrong).toBe(1)
  })

  it('可查詢單題統計，未作答回傳預設值', () => {
    const store = useProgressStore()
    store.record('basics-3', false)

    expect(store.statsFor('basics-3')).toMatchObject({ attempts: 1, wrong: 1, weight: 1 })
    expect(store.statsFor('basics-4')).toMatchObject({
      attempts: 0,
      correct: 0,
      wrong: 0,
      weight: 0,
    })
  })

  it('可重置所有紀錄', () => {
    const store = useProgressStore()
    store.record('basics-1', false)
    store.reset()

    expect(store.records).toEqual({})
    expect(store.totalAttempts).toBe(0)
  })
})
