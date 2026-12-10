export const PRACTICE_COUNTS = [10, 20, 30, 40, 50]

export const MAX_WEIGHT = 10
export const WEIGHT_STEP_UP = 1
export const WEIGHT_STEP_DOWN = 0.5

export const DEFAULT_STATS = {
  attempts: 0,
  correct: 0,
  wrong: 0,
  weight: 0,
}

const roundWeight = (value) => Math.round(value * 100) / 100

/**
 * 依權重比例隨機挑選一個項目。
 * random 可注入，方便測試。
 */
export function pickWeighted(items, weights, random = Math.random) {
  if (items.length === 0) return undefined

  const total = weights.reduce((sum, weight) => sum + weight, 0)
  if (total <= 0) return items[0]

  let target = random() * total
  for (let i = 0; i < items.length; i++) {
    target -= weights[i]
    if (target < 0) return items[i]
  }
  return items[items.length - 1]
}

/**
 * 從題庫抽樣，題目不重複。
 * 規則：
 * 1. 先抽尚未練習過的題目，直到該範圍全部練過。
 * 2. 未練習題不足時，剩餘名額才從已練習題依加權抽選。
 * 3. 權重 = 1 + 該題加權評級，答錯過的題目更容易被抽中。
 */
export function sampleQuestions(questions, statsById = {}, count = 10, random = Math.random) {
  const pool = [...questions]
  const picked = []
  const target = Math.min(Math.max(0, count), pool.length)

  const pickFrom = (candidates) => {
    const weights = candidates.map((question) => 1 + (statsById[question.id]?.weight ?? 0))
    const question = pickWeighted(candidates, weights, random)
    candidates.splice(candidates.indexOf(question), 1)
    return question
  }

  const unseen = pool.filter((question) => (statsById[question.id]?.attempts ?? 0) === 0)

  while (picked.length < target && unseen.length > 0) {
    const question = pickFrom(unseen)
    picked.push(question)
    pool.splice(pool.indexOf(question), 1)
  }

  while (picked.length < target && pool.length > 0) {
    picked.push(pickFrom(pool))
  }

  return picked
}

/**
 * 套用一次作答結果：
 * - 答錯：加權 +1（上限 MAX_WEIGHT）
 * - 答對：加權 -0.5（最低 0）
 */
export function applyAnswer(stats, isCorrect) {
  const base = { ...DEFAULT_STATS, ...stats }
  const weight = isCorrect
    ? Math.max(0, roundWeight(base.weight - WEIGHT_STEP_DOWN))
    : Math.min(MAX_WEIGHT, roundWeight(base.weight + WEIGHT_STEP_UP))

  return {
    attempts: base.attempts + 1,
    correct: base.correct + (isCorrect ? 1 : 0),
    wrong: base.wrong + (isCorrect ? 0 : 1),
    weight,
  }
}

/**
 * 計算一次練習的成績。
 */
export function gradeSession(answers = []) {
  const total = answers.length
  const correctCount = answers.filter((answer) => answer.correct).length

  return {
    total,
    correctCount,
    wrongCount: total - correctCount,
    percentage: total === 0 ? 0 : Math.round((correctCount / total) * 100),
  }
}
