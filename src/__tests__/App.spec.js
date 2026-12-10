import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../App.vue'
import HomeView from '../views/HomeView.vue'
import BankView from '../views/BankView.vue'
import PracticeView from '../views/PracticeView.vue'
import ResultView from '../views/ResultView.vue'

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: HomeView },
      { path: '/bank', component: BankView },
      { path: '/practice', component: PracticeView },
      { path: '/result', component: ResultView },
    ],
  })
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('首頁可正常渲染，並顯示導覽', async () => {
    const router = createTestRouter()
    router.push('/')
    await router.isReady()

    const wrapper = mount(App, {
      global: { plugins: [createPinia(), router] },
    })
    await flushPromises()

    expect(wrapper.find('header').exists()).toBe(true)
    expect(wrapper.text()).toContain('把物聯網知識')
    expect(wrapper.text()).toContain('題庫查詢')
    expect(wrapper.text()).toContain('開始練習')
  })
})
