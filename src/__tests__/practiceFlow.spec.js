import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import PracticeView from '@/views/PracticeView.vue'
import ResultView from '@/views/ResultView.vue'
import { usePracticeStore } from '@/stores/practice'
import { useProgressStore } from '@/stores/progress'

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/practice', component: PracticeView },
      { path: '/result', component: ResultView },
    ],
  })
}

describe('練習流程', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('開始練習後可作答，並立即顯示糾錯', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const router = createTestRouter()
    router.push('/practice')
    await router.isReady()

    const wrapper = mount(PracticeView, {
      global: { plugins: [pinia, router] },
    })
    await flushPromises()

    expect(wrapper.text()).toContain('開始一場練習')

    await wrapper.find('.setup-footer .btn-primary').trigger('click')
    await flushPromises()

    const practice = usePracticeStore()
    const progress = useProgressStore()
    expect(practice.questions).toHaveLength(10)
    expect(wrapper.text()).toContain('第 1 / 10 題')

    const question = practice.currentQuestion
    const letters = ['A', 'B', 'C', 'D']
    const wrongLetter = letters.find((letter) => letter !== question.answer)
    const optionButtons = wrapper.findAll('.option')

    await optionButtons[letters.indexOf(wrongLetter)].trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('答錯了')
    expect(wrapper.text()).toContain(`正確答案是 ${question.answer}`)
    expect(progress.statsFor(question.id)).toMatchObject({ attempts: 1, wrong: 1, weight: 1 })
    expect(wrapper.text()).toContain('學習 Tips')
    expect(wrapper.text()).toContain(question.explanation)
    expect(wrapper.findAll('.option-note')).toHaveLength(4)

    await wrapper.find('.quiz-actions .btn-primary').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('第 2 / 10 題')
  })
})
