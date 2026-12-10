<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useEventListener } from '@vueuse/core'
import QuestionCard from '@/components/QuestionCard.vue'
import { useProgressStore } from '@/stores/progress'
import { usePracticeStore } from '@/stores/practice'
import { questionsOfSubject, subjects, totalQuestions } from '@/utils/bank'
import { PRACTICE_COUNTS, sampleQuestions } from '@/utils/practice'

const router = useRouter()
const progress = useProgressStore()
const practice = usePracticeStore()

const mode = ref(practice.hasSession && !practice.isFinished ? 'quiz' : 'setup')
const subjectId = ref(practice.config?.subjectId ?? 'all')
const count = ref(practice.config?.count ?? 10)

const subjectOptions = computed(() => [
  { id: 'all', name: '全部題庫', total: totalQuestions },
  ...subjects.map((subject) => ({
    id: subject.id,
    name: subject.name,
    total: subject.questions.length,
  })),
])

const availableCount = computed(() => questionsOfSubject(subjectId.value).length)
const unseenCount = computed(
  () =>
    questionsOfSubject(subjectId.value).filter(
      (question) => progress.statsFor(question.id).attempts === 0,
    ).length,
)
const countOptions = computed(() =>
  PRACTICE_COUNTS.filter((option) => option <= availableCount.value),
)
const selectedSubjectName = computed(
  () => subjectOptions.value.find((option) => option.id === subjectId.value)?.name ?? '',
)

const currentStats = computed(() => {
  if (!practice.currentQuestion) return { attempts: 0, correct: 0, wrong: 0, weight: 0 }
  return progress.statsFor(practice.currentQuestion.id)
})

watch(availableCount, (total) => {
  if (count.value > total) count.value = total
})

function startPractice() {
  const pool = questionsOfSubject(subjectId.value)
  const picked = sampleQuestions(pool, progress.records, count.value)
  practice.start(picked, { subjectId: subjectId.value, count: count.value })
  mode.value = 'quiz'
}

function choose(letter) {
  if (!practice.currentQuestion || practice.isAnswered) return
  const entry = practice.answer(letter)
  if (entry) progress.record(entry.questionId, entry.correct)
}

function goNext() {
  if (!practice.isAnswered) return
  if (practice.isLast) {
    router.push('/result')
    return
  }
  practice.next()
}

function backToSetup() {
  practice.reset()
  mode.value = 'setup'
}

const keyMap = { a: 'A', b: 'B', c: 'C', d: 'D', 1: 'A', 2: 'B', 3: 'C', 4: 'D' }

useEventListener(window, 'keydown', (event) => {
  if (mode.value !== 'quiz' || event.metaKey || event.ctrlKey || event.altKey) return

  const key = event.key.toLowerCase()

  if (!practice.isAnswered) {
    const letter = keyMap[key]
    if (letter) {
      event.preventDefault()
      choose(letter)
    }
    return
  }

  if (event.key === 'Enter' || event.key === 'ArrowRight') {
    event.preventDefault()
    goNext()
  }
})
</script>

<template>
  <div class="container page">
    <template v-if="mode === 'setup'">
      <header class="page-head">
        <p class="eyebrow">練習模式</p>
        <h1 class="page-title">開始一場練習</h1>
        <p class="page-subtitle">
          選擇科目與題數。系統會先出還沒練過的題目；全部練過後，再依錯誤加權抽題。
        </p>
      </header>

      <section class="setup card">
        <div class="setup-block">
          <div class="block-head">
            <h2>1. 選擇範圍</h2>
            <span>{{ availableCount }} 題可選</span>
          </div>
          <div class="subject-options">
            <button
              v-for="option in subjectOptions"
              :key="option.id"
              type="button"
              class="subject-option"
              :class="{ 'is-active': subjectId === option.id }"
              @click="subjectId = option.id"
            >
              <span class="subject-name">{{ option.name }}</span>
              <span class="subject-total">{{ option.total }} 題</span>
              <span class="radio-dot" aria-hidden="true"></span>
            </button>
          </div>
        </div>

        <div class="setup-block">
          <div class="block-head">
            <h2>2. 選擇題數</h2>
            <span>10 的倍數，最多 50 題</span>
          </div>
          <div class="count-options">
            <button
              v-for="option in countOptions"
              :key="option"
              type="button"
              class="count-chip"
              :class="{ 'is-active': count === option }"
              @click="count = option"
            >
              {{ option }} 題
            </button>
          </div>
        </div>

        <div class="setup-footer">
          <p class="setup-summary">
            從「{{ selectedSubjectName }}」隨機抽出 <strong>{{ count }}</strong> 題，同一輪不重複。
            <template v-if="unseenCount > 0">
              這範圍還有 <strong>{{ unseenCount }}</strong> 題沒練過，會優先出現。
            </template>
            <template v-else> 這範圍已全部練過，接下來依錯誤加權優先複習。 </template>
          </p>
          <button class="btn btn-primary btn-lg" type="button" @click="startPractice">
            開始練習 →
          </button>
        </div>
      </section>

      <section v-if="progress.answeredCount" class="record-note card">
        已練習 {{ progress.answeredCount }} / {{ totalQuestions }} 題 · 總正確率
        {{ progress.overallAccuracy }}%
      </section>
    </template>

    <template v-else>
      <div class="quiz-top">
        <button class="back-link" type="button" @click="backToSetup">← 重新選擇</button>
        <div class="quiz-progress-info">
          <span class="subject-tag">{{ practice.currentQuestion?.subjectName }}</span>
          <span class="quiz-count">
            第 {{ practice.currentIndex + 1 }} / {{ practice.questions.length }} 題
          </span>
        </div>
        <span class="quiz-percent">{{ practice.progressPercentage }}%</span>
      </div>

      <div class="progress-track quiz-progress" role="presentation">
        <div class="progress-fill" :style="{ width: `${practice.progressPercentage}%` }"></div>
      </div>

      <Transition name="card-swap" mode="out-in">
        <QuestionCard
          v-if="practice.currentQuestion"
          :key="practice.currentQuestion.id"
          :question="practice.currentQuestion"
          :subject-name="practice.currentQuestion.subjectName"
          :selected="practice.currentAnswer?.selected ?? null"
          :answered="practice.isAnswered"
          :stats="currentStats"
          @select="choose"
        />
      </Transition>

      <div class="quiz-actions">
        <p class="quiz-hint">
          <template v-if="practice.isAnswered">
            按 Enter 或點擊按鈕{{ practice.isLast ? '查看結果' : '繼續' }}
          </template>
          <template v-else>選一個你認為正確的答案</template>
        </p>
        <button v-if="practice.isAnswered" class="btn btn-primary" type="button" @click="goNext">
          {{ practice.isLast ? '查看結果 →' : '下一題 →' }}
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page-head {
  display: grid;
  gap: 0.4rem;
}

.setup {
  padding: clamp(1.3rem, 3vw, 2rem);
  display: grid;
  gap: 1.6rem;
}

.setup-block {
  display: grid;
  gap: 0.8rem;
}

.block-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.block-head h2 {
  font-size: 0.98rem;
  font-weight: 800;
}

.block-head span {
  font-size: 0.76rem;
  color: var(--text-faint);
  font-weight: 600;
}

.subject-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
}

.subject-option {
  position: relative;
  display: grid;
  gap: 0.15rem;
  padding: 0.95rem 1rem;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--border);
  background: var(--surface-solid);
  text-align: left;
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease,
    transform 0.18s ease;
}

.subject-option:hover {
  border-color: var(--primary);
  transform: translateY(-2px);
}

.subject-option.is-active {
  border-color: var(--primary);
  background: var(--primary-soft);
  box-shadow: var(--ring);
}

.subject-name {
  font-size: 0.9rem;
  font-weight: 800;
}

.subject-total {
  font-size: 0.75rem;
  color: var(--text-faint);
  font-weight: 600;
}

.radio-dot {
  position: absolute;
  top: 0.95rem;
  right: 0.95rem;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid var(--border-strong);
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease;
}

.subject-option.is-active .radio-dot {
  border-color: var(--primary);
  background: var(--primary);
  box-shadow: inset 0 0 0 3px var(--surface-solid);
}

.count-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.count-chip {
  min-width: 76px;
  padding: 0.6rem 1rem;
  border-radius: 999px;
  border: 1.5px solid var(--border);
  background: var(--surface-solid);
  font-size: 0.88rem;
  font-weight: 800;
  color: var(--text-soft);
  transition:
    transform 0.18s ease,
    border-color 0.18s ease,
    background-color 0.18s ease,
    color 0.18s ease;
}

.count-chip:hover {
  border-color: var(--primary);
  color: var(--primary);
  transform: translateY(-2px);
}

.count-chip.is-active {
  border-color: transparent;
  background: linear-gradient(135deg, var(--primary), var(--primary-strong));
  color: var(--primary-ink);
  box-shadow: 0 12px 24px -12px rgb(91 91 214 / 0.7);
  transform: translateY(-2px);
}

.setup-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.2rem;
  padding-top: 1.1rem;
  border-top: 1px dashed var(--border);
}

.setup-summary {
  font-size: 0.85rem;
  color: var(--text-soft);
  max-width: 34rem;
}

.setup-summary strong {
  color: var(--primary);
  font-size: 1rem;
}

.record-note {
  padding: 0.9rem 1.2rem;
  font-size: 0.84rem;
  color: var(--text-soft);
  font-weight: 600;
  border-radius: var(--radius-md);
}

.quiz-top {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.back-link {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-faint);
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.back-link:hover {
  color: var(--text);
  background: var(--surface-3);
}

.quiz-progress-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
}

.quiz-count {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}

.quiz-percent {
  font-size: 0.82rem;
  font-weight: 800;
  color: var(--primary);
  font-variant-numeric: tabular-nums;
}

.progress-track {
  height: 8px;
  border-radius: 999px;
  background: var(--surface-3);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--primary), var(--accent));
  transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.quiz-progress {
  margin-top: -0.9rem;
}

.quiz-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 48px;
}

.quiz-hint {
  font-size: 0.82rem;
  color: var(--text-faint);
}

@media (max-width: 720px) {
  .subject-options {
    grid-template-columns: 1fr;
  }

  .setup-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .setup-footer .btn {
    width: 100%;
  }

  .quiz-top {
    flex-wrap: wrap;
  }

  .quiz-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .quiz-actions .btn {
    width: 100%;
  }

  .quiz-hint {
    text-align: center;
  }
}

@media (max-width: 400px) {
  .quiz-top {
    row-gap: 0.35rem;
  }

  .quiz-progress-info {
    gap: 0.35rem;
  }

  .quiz-count,
  .quiz-percent {
    font-size: 0.76rem;
  }

  .setup {
    padding: 1.1rem;
  }
}
</style>
