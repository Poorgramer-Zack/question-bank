<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import ConfettiBurst from '@/components/ConfettiBurst.vue'
import ExplanationBox from '@/components/ExplanationBox.vue'
import { usePracticeStore } from '@/stores/practice'
import { useProgressStore } from '@/stores/progress'
import { questionById, questionsOfSubject } from '@/utils/bank'
import { sampleQuestions } from '@/utils/practice'

const router = useRouter()
const practice = usePracticeStore()
const progress = useProgressStore()

const animated = ref(false)

onMounted(() => {
  if (!practice.hasSession || practice.answers.length === 0) {
    router.replace('/practice')
    return
  }
  requestAnimationFrame(() => {
    animated.value = true
  })
})

const result = computed(() => practice.result)

const wrongItems = computed(() =>
  practice.wrongAnswers
    .map((answer) => ({ answer, question: questionById.get(answer.questionId) }))
    .filter((item) => item.question),
)

const message = computed(() => {
  const percentage = result.value.percentage
  if (percentage === 100) {
    return { title: '完美通關！', text: '全部答對，這個科目已經難不倒你了。' }
  }
  if (percentage >= 80) {
    return { title: '漂亮的一輪！', text: '節奏很好，把剩下的錯題練熟就無敵了。' }
  }
  if (percentage >= 60) {
    return { title: '差一點就穩了', text: '錯題已提高加權，下一輪練習會優先出現。' }
  }
  return {
    title: '別灰心，這輪很有價值',
    text: '每個錯誤都被記錄下來了，下一輪會更針對你的弱點。',
  }
})

const durationLabel = computed(() => {
  const total = practice.durationSeconds
  if (!total) return '—'
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return minutes ? `${minutes} 分 ${seconds} 秒` : `${seconds} 秒`
})

const CIRCUMFERENCE = 2 * Math.PI * 76
const dashOffset = computed(
  () => CIRCUMFERENCE * (1 - (animated.value ? result.value.percentage : 0) / 100),
)

function practiceAgain() {
  const pool = questionsOfSubject(practice.config.subjectId)
  const picked = sampleQuestions(pool, progress.records, practice.config.count)
  practice.start(picked, practice.config)
  router.push('/practice')
}
</script>

<template>
  <div v-if="practice.hasSession" class="container page">
    <section class="result-hero card">
      <ConfettiBurst v-if="result.percentage >= 80" />

      <div class="score-ring">
        <svg viewBox="0 0 180 180" width="180" height="180" aria-hidden="true">
          <defs>
            <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="var(--primary)" />
              <stop offset="100%" stop-color="var(--accent)" />
            </linearGradient>
          </defs>
          <circle class="ring-bg" cx="90" cy="90" r="76" />
          <circle
            class="ring-value"
            cx="90"
            cy="90"
            r="76"
            :style="{ strokeDasharray: CIRCUMFERENCE, strokeDashoffset: dashOffset }"
          />
        </svg>
        <div class="score-center">
          <span class="score-value">{{ result.percentage }}<small>%</small></span>
          <span class="score-label">本輪得分</span>
        </div>
      </div>

      <div class="result-copy">
        <p class="eyebrow">練習結果</p>
        <h1>{{ message.title }}</h1>
        <p class="result-text">{{ message.text }}</p>

        <div class="result-stats">
          <div>
            <strong>{{ result.correctCount }}</strong>
            <span>答對</span>
          </div>
          <div>
            <strong>{{ result.wrongCount }}</strong>
            <span>答錯</span>
          </div>
          <div>
            <strong>{{ result.total }}</strong>
            <span>總題數</span>
          </div>
          <div>
            <strong>{{ durationLabel }}</strong>
            <span>用時</span>
          </div>
        </div>

        <div class="result-actions">
          <button class="btn btn-primary" type="button" @click="practiceAgain">再練一次</button>
          <RouterLink to="/bank" class="btn btn-ghost">回題庫檢視</RouterLink>
        </div>
      </div>
    </section>

    <section v-if="wrongItems.length" class="review-section">
      <div class="section-head">
        <h2>錯題檢討（{{ wrongItems.length }}）</h2>
        <span>這些題目已提高加權，下一輪更容易出現</span>
      </div>

      <ul class="review-list">
        <li v-for="item in wrongItems" :key="item.answer.questionId" class="review-item card">
          <header class="review-head">
            <span class="subject-tag">{{ item.question.subjectName }}</span>
            <span class="review-no">第 {{ item.question.number }} 題</span>
            <span class="chip chip-danger">你選 {{ item.answer.selected }}</span>
            <span class="chip chip-success">正確 {{ item.question.answer }}</span>
          </header>

          <p class="review-question">{{ item.question.text }}</p>

          <ul class="review-options">
            <li
              v-for="(text, letter) in item.question.options"
              :key="letter"
              :class="{
                'is-correct': letter === item.question.answer,
                'is-selected': letter === item.answer.selected,
              }"
            >
              <span class="review-letter">{{ letter }}</span>
              <span class="review-body">
                <span class="review-text">{{ text }}</span>
                <span v-if="item.question.optionNotes?.[letter]" class="review-note">
                  {{ item.question.optionNotes[letter] }}
                </span>
              </span>
              <span v-if="letter === item.question.answer" class="chip chip-success">正確答案</span>
              <span v-else-if="letter === item.answer.selected" class="chip chip-danger"
                >你的答案</span
              >
            </li>
          </ul>

          <ExplanationBox :question="item.question" />
        </li>
      </ul>
    </section>

    <section v-else class="all-correct card">
      <span class="all-correct-icon" aria-hidden="true">🏆</span>
      <h2>全部答對，沒有錯題！</h2>
      <p>這一輪的題目都已下調加權，繼續保持。</p>
    </section>
  </div>
</template>

<style scoped>
.result-hero {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: clamp(1.5rem, 4vw, 3rem);
  padding: clamp(1.8rem, 4vw, 3rem);
  background:
    radial-gradient(110% 130% at 0% 0%, rgb(99 102 241 / 0.13), transparent 55%),
    radial-gradient(90% 110% at 100% 100%, rgb(20 184 166 / 0.12), transparent 55%), var(--surface);
}

.score-ring {
  position: relative;
  width: 180px;
  height: 180px;
  flex: none;
}

.ring-bg,
.ring-value {
  fill: none;
  stroke-width: 13;
}

.ring-bg {
  stroke: var(--surface-3);
}

.ring-value {
  stroke: url(#scoreGrad);
  stroke-linecap: round;
  transform: rotate(-90deg);
  transform-origin: 90px 90px;
  transition: stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.score-center {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  text-align: center;
  gap: 0.1rem;
}

.score-value {
  font-size: 2.6rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  background: linear-gradient(120deg, var(--primary), var(--accent));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.score-value small {
  font-size: 0.42em;
  font-weight: 800;
}

.score-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-faint);
  letter-spacing: 0.08em;
}

.result-copy {
  display: grid;
  gap: 0.55rem;
}

.result-copy h1 {
  font-size: clamp(1.5rem, 3.2vw, 2.2rem);
  font-weight: 900;
  letter-spacing: -0.02em;
}

.result-text {
  color: var(--text-soft);
  font-size: 0.95rem;
}

.result-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, auto));
  gap: 0.6rem 2rem;
  margin: 0.6rem 0 0.3rem;
  justify-content: start;
}

.result-stats div {
  display: grid;
  gap: 0.05rem;
}

.result-stats strong {
  font-size: 1.12rem;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}

.result-stats span {
  font-size: 0.72rem;
  color: var(--text-faint);
  font-weight: 600;
}

.result-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: 0.5rem;
}

.review-section {
  display: grid;
  gap: 0.9rem;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.section-head h2 {
  font-size: 1.15rem;
  font-weight: 800;
}

.section-head span {
  font-size: 0.76rem;
  color: var(--text-faint);
}

.review-list {
  display: grid;
  gap: 0.75rem;
}

.review-item {
  padding: 1.2rem 1.3rem;
  display: grid;
  gap: 0.7rem;
  border-radius: var(--radius-md);
}

.review-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.review-no {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-faint);
}

.review-question {
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.55;
}

.review-options {
  display: grid;
  gap: 0.35rem;
}

.review-options li {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.55rem 0.7rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-2);
  font-size: 0.85rem;
}

.review-options li.is-correct {
  border-color: color-mix(in srgb, var(--success) 45%, transparent);
  background: var(--success-soft);
}

.review-options li.is-selected:not(.is-correct) {
  border-color: color-mix(in srgb, var(--danger) 45%, transparent);
  background: var(--danger-soft);
}

.review-letter {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 7px;
  background: var(--surface-3);
  color: var(--text-soft);
  font-size: 0.7rem;
  font-weight: 800;
  flex: none;
  margin-top: 0.06rem;
}

.review-options li.is-correct .review-letter {
  background: var(--success);
  color: #fff;
}

.review-options li.is-selected:not(.is-correct) .review-letter {
  background: var(--danger);
  color: #fff;
}

.review-body {
  flex: 1;
  display: grid;
  gap: 0.15rem;
}

.review-text {
  flex: 1;
}

.review-note {
  font-size: 0.76rem;
  line-height: 1.5;
  color: var(--text-soft);
}

.review-options li.is-correct .review-note {
  color: color-mix(in srgb, var(--success) 70%, var(--text-soft));
}

.all-correct {
  padding: 3rem 1.5rem;
  text-align: center;
  display: grid;
  gap: 0.4rem;
  place-items: center;
}

.all-correct-icon {
  font-size: 2.4rem;
}

.all-correct h2 {
  font-size: 1.15rem;
  font-weight: 800;
}

.all-correct p {
  font-size: 0.85rem;
  color: var(--text-soft);
}

@media (max-width: 760px) {
  .result-hero {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  }

  .result-copy {
    justify-items: center;
  }

  .result-stats {
    justify-content: center;
  }

  .result-actions {
    justify-content: center;
  }

  .section-head {
    flex-direction: column;
    gap: 0.15rem;
  }
}

@media (max-width: 480px) {
  .result-hero {
    padding: 1.6rem 1.1rem;
  }

  .result-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    max-width: 270px;
    gap: 0.8rem 1rem;
  }

  .result-stats div {
    justify-items: center;
  }
}
</style>
