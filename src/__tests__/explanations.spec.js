import { describe, expect, it } from 'vitest'
import bank from '@/assets/questions.json'
import explanations from '@/assets/explanations.json'
import { allQuestions } from '@/utils/bank'

const allIds = bank.subjects.flatMap((subject) => subject.questions.map((question) => question.id))

describe('題目解析資料', () => {
  it('100 題都有對應的解析，沒有多餘或缺漏', () => {
    expect(Object.keys(explanations).sort()).toEqual([...allIds].sort())
  })

  it('每題都有非空的 explanation 與 A-D 四個選項註解', () => {
    for (const id of allIds) {
      const entry = explanations[id]

      expect(entry, `缺少 ${id} 的解析`).toBeTruthy()
      expect(entry.explanation.trim().length, `${id} 的 explanation 太短`).toBeGreaterThan(10)
      expect(Object.keys(entry.optionNotes).sort()).toEqual(['A', 'B', 'C', 'D'])

      for (const letter of ['A', 'B', 'C', 'D']) {
        expect(
          entry.optionNotes[letter].trim().length,
          `${id} 選項 ${letter} 註解為空`,
        ).toBeGreaterThan(0)
      }
    }
  })

  it('bank 工具會把解析合併進題目物件', () => {
    for (const question of allQuestions) {
      expect(question.explanation, `${question.id} 未合併 explanation`).toBeTruthy()
      expect(question.optionNotes, `${question.id} 未合併 optionNotes`).toBeTruthy()
    }
  })
})
