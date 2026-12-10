import { describe, it, expect } from 'vitest'
import {
  MAX_WEIGHT,
  pickWeighted,
  sampleQuestions,
  applyAnswer,
  gradeSession,
} from '@/utils/practice'

const makeQuestions = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: `q-${i + 1}`, number: i + 1 }))

describe('pickWeighted', () => {
  it('依權重比例挑選：rng 落在低權重區間時選第一個', () => {
    const items = [{ id: 'a' }, { id: 'b' }]
    const weights = [1, 9]
    expect(pickWeighted(items, weights, () => 0.05)).toBe(items[0])
  })

  it('依權重比例挑選：rng 落在高權重區間時選第二個', () => {
    const items = [{ id: 'a' }, { id: 'b' }]
    const weights = [1, 9]
    expect(pickWeighted(items, weights, () => 0.5)).toBe(items[1])
  })
})

describe('sampleQuestions', () => {
  it('回傳指定題數且不重複', () => {
    const questions = makeQuestions(10)
    const picked = sampleQuestions(questions, {}, 10)
    expect(picked).toHaveLength(10)
    expect(new Set(picked.map((q) => q.id)).size).toBe(10)
  })

  it('題目不足時最多回傳全部題目', () => {
    const questions = makeQuestions(5)
    expect(sampleQuestions(questions, {}, 50)).toHaveLength(5)
  })

  it('回傳的題目都來自題庫', () => {
    const questions = makeQuestions(20)
    const validIds = new Set(questions.map((q) => q.id))
    const picked = sampleQuestions(questions, {}, 10)
    for (const question of picked) {
      expect(validIds.has(question.id)).toBe(true)
    }
  })

  it('加權高的題目更容易被優先抽中', () => {
    const questions = [{ id: 'weak' }, { id: 'strong' }]
    const stats = { weak: { weight: 9 }, strong: { weight: 0 } }
    // 第一次抽選時，rng = 0.5 會落在 weak 的區間（權重 10 vs 1）
    const [first] = sampleQuestions(questions, stats, 1, () => 0.5)
    expect(first.id).toBe('weak')
  })
})

describe('applyAnswer', () => {
  it('首次答錯：建立紀錄並提高加權', () => {
    const next = applyAnswer(undefined, false)
    expect(next).toEqual({ attempts: 1, correct: 0, wrong: 1, weight: 1 })
  })

  it('答對後調降加權，最低為 0', () => {
    const afterWrong = applyAnswer(undefined, false)
    const afterCorrect = applyAnswer(afterWrong, true)
    expect(afterCorrect).toMatchObject({ attempts: 2, correct: 1, wrong: 1, weight: 0.5 })

    const secondCorrect = applyAnswer(afterCorrect, true)
    expect(secondCorrect.weight).toBe(0)
  })

  it('加權有上限，不會無限成長', () => {
    let stats
    for (let i = 0; i < 20; i++) {
      stats = applyAnswer(stats, false)
    }
    expect(stats.weight).toBe(MAX_WEIGHT)
  })
})

describe('gradeSession', () => {
  it('計算答對題數、答錯題數與百分比', () => {
    const answers = [
      { questionId: 'q-1', selected: 'A', correct: true },
      { questionId: 'q-2', selected: 'B', correct: false },
      { questionId: 'q-3', selected: 'C', correct: true },
    ]
    expect(gradeSession(answers)).toEqual({
      total: 3,
      correctCount: 2,
      wrongCount: 1,
      percentage: 67,
    })
  })

  it('沒有作答時回傳 0 分', () => {
    expect(gradeSession([])).toEqual({
      total: 0,
      correctCount: 0,
      wrongCount: 0,
      percentage: 0,
    })
  })
})
