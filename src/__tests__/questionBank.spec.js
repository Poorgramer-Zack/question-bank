import { describe, it, expect } from 'vitest'
import bank from '@/assets/questions.json'

const EXPECTED_SUBJECTS = [
  { id: 'basics', name: '物聯網基礎架構概論' },
  { id: 'applications', name: '物聯網系統與應用' },
]

describe('questionBank 資料完整性', () => {
  it('包含兩個科目，各有 50 題', () => {
    expect(bank.subjects).toHaveLength(2)

    bank.subjects.forEach((subject, index) => {
      expect(subject.id).toBe(EXPECTED_SUBJECTS[index].id)
      expect(subject.name).toBe(EXPECTED_SUBJECTS[index].name)
      expect(subject.questions).toHaveLength(50)
    })
  })

  it('全題庫共 100 題，id 不重複', () => {
    const ids = bank.subjects.flatMap((subject) => subject.questions.map((q) => q.id))
    expect(ids).toHaveLength(100)
    expect(new Set(ids).size).toBe(100)
  })

  it('每題欄位完整：題號連續、題幹非空、四個選項、答案為 A-D', () => {
    for (const subject of bank.subjects) {
      subject.questions.forEach((question, index) => {
        expect(question.number).toBe(index + 1)
        expect(question.text.trim().length).toBeGreaterThan(0)
        expect(Object.keys(question.options).sort()).toEqual(['A', 'B', 'C', 'D'])
        for (const option of Object.values(question.options)) {
          expect(option.trim().length).toBeGreaterThan(0)
        }
        expect(['A', 'B', 'C', 'D']).toContain(question.answer)
      })
    }
  })

  it('id 格式為 科目代碼-題號', () => {
    for (const subject of bank.subjects) {
      subject.questions.forEach((question) => {
        expect(question.id).toBe(`${subject.id}-${question.number}`)
      })
    }
  })
})
