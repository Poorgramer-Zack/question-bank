<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useProgressStore } from '@/stores/progress'
import ExplanationBox from '@/components/ExplanationBox.vue'
import { allQuestions, subjects } from '@/utils/bank'

const route = useRoute()
const progress = useProgressStore()

const SUBJECT_SHORT_NAMES = {
  basics: '基礎架構',
  applications: '系統應用',
}

const search = ref('')
const subjectFilter = ref('all')
const statusFilter = ref('all')
const expandedId = ref(null)

const filtered = computed(() => {
  const keyword = search.value.trim().toLowerCase()

  return allQuestions.filter((question) => {
    if (subjectFilter.value !== 'all' && question.subjectId !== subjectFilter.value) return false

    const stats = progress.statsFor(question.id)
    if (statusFilter.value === 'unseen' && stats.attempts > 0) return false
    if (statusFilter.value === 'wrong' && stats.wrong === 0) return false
    if (statusFilter.value === 'mastered' && !(stats.attempts > 0 && stats.weight === 0))
      return false

    if (!keyword) return true
    return (
      question.text.toLowerCase().includes(keyword) ||
      Object.values(question.options).some((option) => option.toLowerCase().includes(keyword))
    )
  })
})

function statsOf(questionId) {
  return progress.statsFor(questionId)
}

function accuracyOf(questionId) {
  const stats = statsOf(questionId)
  if (!stats.attempts) return 0
  return Math.round((stats.correct / stats.attempts) * 100)
}

function accuracyClass(questionId) {
  const accuracy = accuracyOf(questionId)
  if (accuracy >= 80) return 'chip-success'
  if (accuracy >= 50) return 'chip-warning'
  return 'chip-danger'
}

function toggle(questionId) {
  expandedId.value = expandedId.value === questionId ? null : questionId
}

function syncFromQuery() {
  const { subject, q } = route.query

  if (
    typeof subject === 'string' &&
    ['all', ...subjects.map((item) => item.id)].includes(subject)
  ) {
    subjectFilter.value = subject
  }

  if (typeof q === 'string') {
    expandedId.value = q
    nextTick(() => {
      document.getElementById(`q-${q}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }
}

onMounted(syncFromQuery)
watch(() => route.query, syncFromQuery)
</script>

<template>
  <div class="container page">
    <header class="page-head">
      <p class="eyebrow">題庫查詢</p>
      <h1 class="page-title">100 題，一次掌握</h1>
      <p class="page-subtitle">
        搜尋題目、選項或切換科目，展開卡片就能對答案。練習過的題目會顯示正確率與加權評級。
      </p>
    </header>

    <section class="toolbar card">
      <div class="search-wrap">
        <svg
          class="search-icon"
          viewBox="0 0 24 24"
          width="17"
          height="17"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="6.4" stroke="currentColor" stroke-width="1.8" />
          <path d="m16 16 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        <input
          v-model="search"
          class="text-input"
          type="search"
          placeholder="搜尋題目或選項關鍵字…"
          aria-label="搜尋題庫"
        />
      </div>

      <div class="filter-row">
        <div class="segmented" aria-label="科目篩選">
          <button
            type="button"
            :class="{ 'is-active': subjectFilter === 'all' }"
            @click="subjectFilter = 'all'"
          >
            全部
          </button>
          <button
            v-for="subject in subjects"
            :key="subject.id"
            type="button"
            :class="{ 'is-active': subjectFilter === subject.id }"
            @click="subjectFilter = subject.id"
          >
            <span class="seg-full">{{ subject.name }}</span>
            <span class="seg-short">{{ SUBJECT_SHORT_NAMES[subject.id] }}</span>
          </button>
        </div>

        <select v-model="statusFilter" class="select-input" aria-label="學習狀態篩選">
          <option value="all">全部狀態</option>
          <option value="unseen">尚未練習</option>
          <option value="wrong">有錯題</option>
          <option value="mastered">已熟練</option>
        </select>
      </div>
    </section>

    <p class="result-count">
      共 {{ filtered.length }} 題
      <span v-if="filtered.length !== allQuestions.length" class="count-filtered">已套用篩選</span>
    </p>

    <ul v-if="filtered.length" class="bank-list">
      <li v-for="question in filtered" :key="question.id">
        <article
          :id="`q-${question.id}`"
          class="bank-item card"
          :class="{ 'is-open': expandedId === question.id }"
        >
          <button
            type="button"
            class="bank-summary"
            :aria-expanded="expandedId === question.id"
            @click="toggle(question.id)"
          >
            <span class="summary-main">
              <span class="summary-meta">
                <span class="subject-tag">{{ question.subjectName }}</span>
                <span class="q-no">第 {{ question.number }} 題</span>
                <span v-if="statsOf(question.id).weight > 0" class="chip chip-warning">
                  加權 {{ statsOf(question.id).weight }}
                </span>
              </span>
              <span class="summary-text">{{ question.text }}</span>
            </span>

            <span class="summary-side">
              <span v-if="statsOf(question.id).attempts === 0" class="chip">未練習</span>
              <template v-else>
                <span class="chip" :class="accuracyClass(question.id)">
                  正確率 {{ accuracyOf(question.id) }}%
                </span>
                <span v-if="statsOf(question.id).wrong > 0" class="chip chip-danger">
                  錯 {{ statsOf(question.id).wrong }} 次
                </span>
              </template>
              <span
                class="chevron"
                :class="{ 'is-open': expandedId === question.id }"
                aria-hidden="true"
              >
                ⌄
              </span>
            </span>
          </button>

          <Transition name="expand">
            <div v-if="expandedId === question.id" class="bank-detail">
              <ul class="answer-list">
                <li
                  v-for="(text, letter) in question.options"
                  :key="letter"
                  :class="{ 'is-answer': letter === question.answer }"
                >
                  <span class="answer-letter">{{ letter }}</span>
                  <span class="answer-body">
                    <span class="answer-text">{{ text }}</span>
                    <span v-if="question.optionNotes?.[letter]" class="answer-note">
                      {{ question.optionNotes[letter] }}
                    </span>
                  </span>
                  <span v-if="letter === question.answer" class="chip chip-success">正確答案</span>
                </li>
              </ul>

              <ExplanationBox :question="question" />

              <div v-if="statsOf(question.id).attempts" class="detail-stats">
                <span>作答 {{ statsOf(question.id).attempts }} 次</span>
                <span>答對 {{ statsOf(question.id).correct }} 次</span>
                <span>答錯 {{ statsOf(question.id).wrong }} 次</span>
                <span>加權 {{ statsOf(question.id).weight }}</span>
              </div>
              <p v-else class="detail-empty">這題還沒練習過，到練習模式試試看吧。</p>
            </div>
          </Transition>
        </article>
      </li>
    </ul>

    <div v-else class="empty-state card">
      <span class="empty-icon" aria-hidden="true">🔍</span>
      <h3>找不到符合的題目</h3>
      <p>換個關鍵字，或把篩選條件調回「全部」。</p>
    </div>
  </div>
</template>

<style scoped>
.page-head {
  display: grid;
  gap: 0.4rem;
}

.toolbar {
  padding: 1.1rem;
  display: grid;
  gap: 0.9rem;
}

.search-wrap {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 0.95rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-faint);
  pointer-events: none;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
  justify-content: space-between;
}

.seg-short {
  display: none;
}

.result-count {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-faint);
  margin-top: -0.4rem;
}

.count-filtered {
  margin-left: 0.5rem;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 0.72rem;
}

.bank-list {
  display: grid;
  gap: 0.6rem;
}

.bank-item {
  border-radius: var(--radius-md);
  overflow: hidden;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.bank-item.is-open {
  border-color: color-mix(in srgb, var(--primary) 45%, var(--border));
  box-shadow: var(--shadow-md);
}

.bank-summary {
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  padding: 1rem 1.15rem;
  text-align: left;
}

.bank-summary:hover {
  background: color-mix(in srgb, var(--primary-soft) 45%, transparent);
}

.summary-main {
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 0.28rem;
}

.summary-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.q-no {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-faint);
}

.summary-text {
  font-size: 0.92rem;
  font-weight: 650;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.summary-side {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex: none;
}

.chevron {
  display: inline-block;
  font-size: 1.1rem;
  color: var(--text-faint);
  transition: transform 0.25s ease;
  transform: translateY(-2px);
}

.chevron.is-open {
  transform: rotate(180deg) translateY(2px);
}

.bank-detail {
  padding: 0 1.15rem 1.15rem;
  display: grid;
  gap: 0.9rem;
}

.answer-list {
  display: grid;
  gap: 0.4rem;
}

.answer-list li {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  padding: 0.6rem 0.75rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-2);
  font-size: 0.88rem;
}

.answer-list li.is-answer {
  border-color: color-mix(in srgb, var(--success) 45%, transparent);
  background: var(--success-soft);
}

.answer-letter {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 8px;
  background: var(--surface-3);
  color: var(--text-soft);
  font-size: 0.74rem;
  font-weight: 800;
  flex: none;
  margin-top: 0.05rem;
}

.answer-list li.is-answer .answer-letter {
  background: var(--success);
  color: #fff;
}

.answer-body {
  flex: 1;
  display: grid;
  gap: 0.15rem;
}

.answer-text {
  flex: 1;
}

.answer-note {
  font-size: 0.76rem;
  line-height: 1.5;
  color: var(--text-soft);
}

.answer-list li.is-answer .answer-note {
  color: color-mix(in srgb, var(--success) 70%, var(--text-soft));
}

.detail-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1rem;
  font-size: 0.76rem;
  color: var(--text-faint);
  font-weight: 600;
}

.detail-empty {
  font-size: 0.8rem;
  color: var(--text-faint);
}

.empty-state {
  padding: 3rem 1.5rem;
  text-align: center;
  display: grid;
  gap: 0.5rem;
  place-items: center;
}

.empty-icon {
  font-size: 2rem;
}

.empty-state h3 {
  font-size: 1.05rem;
  font-weight: 800;
}

.empty-state p {
  font-size: 0.85rem;
  color: var(--text-soft);
}

.expand-enter-active,
.expand-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 720px) {
  .summary-side .chip {
    display: none;
  }

  .summary-text {
    -webkit-line-clamp: 3;
  }

  .filter-row {
    align-items: stretch;
  }

  .segmented {
    width: 100%;
  }

  .segmented button {
    flex: 1;
    padding-inline: 0.5rem;
    font-size: 0.78rem;
  }
}

@media (max-width: 620px) {
  .seg-full {
    display: none;
  }

  .seg-short {
    display: inline;
  }

  .segmented button {
    padding-inline: 0.4rem;
    white-space: nowrap;
  }
}
</style>
