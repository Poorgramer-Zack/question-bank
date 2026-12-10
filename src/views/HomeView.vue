<script setup>
import { computed } from 'vue'
import { useProgressStore } from '@/stores/progress'
import { allQuestions, subjects, totalQuestions } from '@/utils/bank'

const progress = useProgressStore()

const subjectStats = computed(() =>
  subjects.map((subject) => {
    const statsList = subject.questions.map((question) => progress.statsFor(question.id))
    const attempts = statsList.reduce((sum, stats) => sum + stats.attempts, 0)
    const correct = statsList.reduce((sum, stats) => sum + stats.correct, 0)

    return {
      id: subject.id,
      name: subject.name,
      total: subject.questions.length,
      practiced: statsList.filter((stats) => stats.attempts > 0).length,
      accuracy: attempts ? Math.round((correct / attempts) * 100) : 0,
    }
  }),
)

const weakQuestions = computed(() =>
  allQuestions
    .map((question) => ({ ...question, stats: progress.statsFor(question.id) }))
    .filter((question) => question.stats.weight > 0)
    .sort((a, b) => b.stats.weight - a.stats.weight || b.stats.wrong - a.stats.wrong)
    .slice(0, 4),
)

const hasProgress = computed(() => progress.answeredCount > 0)
</script>

<template>
  <div class="container page">
    <section class="hero card">
      <div class="hero-copy">
        <p class="eyebrow">AI 智慧製造與物聯網應用班</p>
        <h1>把物聯網知識<br /><span class="grad-text">練成你的直覺</span></h1>
        <p class="hero-lede">
          兩大科目、100 道參考樣題。隨機練習、即時糾錯，系統會記住你答錯的題目，
          在下一輪自動提高出現機率。
        </p>
        <div class="hero-actions">
          <RouterLink to="/practice" class="btn btn-primary btn-lg">開始練習</RouterLink>
          <RouterLink to="/bank" class="btn btn-ghost btn-lg">瀏覽題庫</RouterLink>
        </div>
        <p class="hero-meta">免登入 · 學習紀錄保存在這台裝置</p>
      </div>

      <div class="hero-visual" aria-hidden="true">
        <div class="orb-ring ring-1"></div>
        <div class="orb-ring ring-2"></div>
        <div class="orb-core">
          <span class="orb-label">IoT</span>
          <span class="orb-sub">100 題</span>
        </div>
        <span class="orbit-chip chip-rfid">RFID</span>
        <span class="orbit-chip chip-mqtt">MQTT</span>
        <span class="orbit-chip chip-zigbee">ZigBee</span>
        <span class="orbit-chip chip-lora">LoRa</span>
      </div>
    </section>

    <section class="stats-grid" aria-label="學習統計">
      <div class="stat-card">
        <span class="stat-value">{{ totalQuestions }}</span>
        <span class="stat-label">題庫總題數</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ progress.answeredCount }}</span>
        <span class="stat-label">已練習題數</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ progress.overallAccuracy }}<small>%</small></span>
        <span class="stat-label">總正確率</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ progress.totalAttempts }}</span>
        <span class="stat-label">累積作答次數</span>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>兩大科目</h2>
        <RouterLink to="/bank" class="text-link">瀏覽完整題庫 →</RouterLink>
      </div>
      <div class="subject-grid">
        <article v-for="subject in subjectStats" :key="subject.id" class="subject-card card">
          <div class="subject-top">
            <h3>{{ subject.name }}</h3>
            <span class="chip">{{ subject.total }} 題</span>
          </div>
          <div class="progress-track" role="presentation">
            <div
              class="progress-fill"
              :style="{ width: `${(subject.practiced / subject.total) * 100}%` }"
            ></div>
          </div>
          <p class="subject-meta">
            已練習 {{ subject.practiced }} 題
            <template v-if="subject.practiced"> · 正確率 {{ subject.accuracy }}%</template>
          </p>
          <RouterLink
            class="btn btn-soft subject-link"
            :to="{ path: '/bank', query: { subject: subject.id } }"
          >
            查看這科題庫
          </RouterLink>
        </article>
      </div>
    </section>

    <section v-if="weakQuestions.length" class="section">
      <div class="section-head">
        <h2>需要加強</h2>
        <RouterLink to="/practice" class="text-link">立刻練習 →</RouterLink>
      </div>
      <ul class="weak-list card">
        <li v-for="(question, index) in weakQuestions" :key="question.id" class="weak-item">
          <span class="weak-rank" :class="{ 'is-hot': index === 0 }">{{ index + 1 }}</span>
          <RouterLink :to="{ path: '/bank', query: { q: question.id } }" class="weak-text">
            <span class="weak-subject">{{ question.subjectName }}</span>
            <span class="weak-question">{{ question.text }}</span>
          </RouterLink>
          <div class="weak-chips">
            <span class="chip chip-danger">錯 {{ question.stats.wrong }} 次</span>
            <span class="chip chip-warning">加權 {{ question.stats.weight }}</span>
          </div>
        </li>
      </ul>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>怎麼練？</h2>
        <span v-if="hasProgress" class="section-note">依你的作答紀錄持續調整</span>
      </div>
      <div class="how-grid">
        <article class="how-card card">
          <span class="how-index">01</span>
          <h3>選範圍、選題數</h3>
          <p>兩大科目任你挑，10 到 50 題隨機出題，同一輪絕不重複；沒練過的題目優先出現。</p>
        </article>
        <article class="how-card card">
          <span class="how-index">02</span>
          <h3>作答立即糾錯</h3>
          <p>選錯的當下就標出正確答案，不用等整份寫完才知道錯在哪。</p>
        </article>
        <article class="how-card card">
          <span class="how-index">03</span>
          <h3>錯題加權複習</h3>
          <p>答錯的題目加權提高、優先入題；答對後加權調降，直到熟練。</p>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
  gap: 1.5rem;
  padding: clamp(1.8rem, 4vw, 3.2rem);
  overflow: hidden;
  background:
    radial-gradient(120% 140% at 0% 0%, rgb(99 102 241 / 0.14), transparent 55%),
    radial-gradient(100% 120% at 100% 100%, rgb(20 184 166 / 0.12), transparent 55%), var(--surface);
}

.hero-copy {
  display: grid;
  align-content: center;
  gap: 1rem;
}

.hero h1 {
  font-size: clamp(2rem, 4.6vw, 3.2rem);
  line-height: 1.18;
  letter-spacing: -0.03em;
  font-weight: 900;
}

.grad-text {
  background: linear-gradient(120deg, var(--primary), var(--accent));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-lede {
  max-width: 34rem;
  color: var(--text-soft);
  font-size: 1rem;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin-top: 0.4rem;
}

.hero-meta {
  font-size: 0.78rem;
  color: var(--text-faint);
}

.hero-visual {
  position: relative;
  min-height: 240px;
  display: grid;
  place-items: center;
}

.orb-ring {
  position: absolute;
  border-radius: 50%;
  border: 1px dashed color-mix(in srgb, var(--primary) 30%, transparent);
}

.ring-1 {
  width: 190px;
  height: 190px;
  animation: spin-slow 26s linear infinite;
}

.ring-2 {
  width: 270px;
  height: 270px;
  border-style: solid;
  border-color: color-mix(in srgb, var(--accent) 16%, transparent);
  animation: spin-slow 40s linear infinite reverse;
}

.orb-core {
  display: grid;
  place-items: center;
  width: 140px;
  height: 140px;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(135deg, var(--primary), var(--accent));
  box-shadow: 0 24px 60px -22px rgb(91 91 214 / 0.8);
  animation: float 6s ease-in-out infinite;
}

.orb-label {
  font-size: 2.1rem;
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1;
}

.orb-sub {
  font-size: 0.68rem;
  opacity: 0.85;
  letter-spacing: 0.16em;
}

.orbit-chip {
  position: absolute;
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface-solid);
  box-shadow: var(--shadow-sm);
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--text-soft);
}

.chip-rfid {
  top: 8%;
  left: 12%;
  animation: float 5.4s ease-in-out infinite;
}

.chip-mqtt {
  top: 14%;
  right: 4%;
  color: var(--primary);
  animation: float 6.2s ease-in-out 0.6s infinite;
}

.chip-zigbee {
  bottom: 12%;
  left: 2%;
  color: var(--accent);
  animation: float 6.8s ease-in-out 1.1s infinite;
}

.chip-lora {
  bottom: 6%;
  right: 10%;
  color: var(--warning);
  animation: float 5.8s ease-in-out 1.6s infinite;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.9rem;
}

.stat-card {
  padding: 1.1rem 1.2rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  display: grid;
  gap: 0.1rem;
}

.stat-value {
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 900;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  color: var(--primary);
}

.stat-value small {
  font-size: 0.55em;
  font-weight: 800;
  margin-left: 0.1em;
}

.stat-label {
  font-size: 0.78rem;
  color: var(--text-faint);
  font-weight: 600;
}

.section {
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
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.section-note {
  font-size: 0.78rem;
  color: var(--text-faint);
}

.text-link {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--primary);
  transition: opacity 0.15s ease;
}

.text-link:hover {
  opacity: 0.75;
}

.subject-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.subject-card {
  padding: 1.35rem;
  display: grid;
  gap: 0.8rem;
  align-content: start;
}

.subject-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
}

.subject-top h3 {
  font-size: 1.02rem;
  font-weight: 800;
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
  transition: width 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.subject-meta {
  font-size: 0.8rem;
  color: var(--text-soft);
}

.subject-link {
  justify-self: start;
  padding: 0.5rem 1rem;
  font-size: 0.82rem;
}

.weak-list {
  padding: 0.4rem 1.1rem;
}

.weak-item {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.85rem 0;
  border-bottom: 1px solid var(--border);
}

.weak-item:last-child {
  border-bottom: 0;
}

.weak-rank {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: var(--surface-3);
  color: var(--text-faint);
  font-size: 0.8rem;
  font-weight: 800;
  flex: none;
}

.weak-rank.is-hot {
  background: var(--warning-soft);
  color: var(--warning);
}

.weak-text {
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 0.1rem;
}

.weak-subject {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--text-faint);
}

.weak-question {
  font-size: 0.88rem;
  font-weight: 600;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}

.weak-text:hover .weak-question {
  color: var(--primary);
}

.weak-chips {
  display: flex;
  gap: 0.35rem;
  flex: none;
}

.how-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.how-card {
  padding: 1.35rem;
  display: grid;
  gap: 0.5rem;
  align-content: start;
}

.how-index {
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  color: var(--accent);
}

.how-card h3 {
  font-size: 0.98rem;
  font-weight: 800;
}

.how-card p {
  font-size: 0.84rem;
  color: var(--text-soft);
}

@keyframes spin-slow {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 860px) {
  .hero {
    grid-template-columns: 1fr;
  }

  .hero-visual {
    min-height: 210px;
    order: -1;
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .how-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 620px) {
  .subject-grid {
    grid-template-columns: 1fr;
  }

  .weak-chips {
    display: none;
  }

  .weak-question {
    -webkit-line-clamp: 2;
  }

  .hero h1 {
    font-size: 1.8rem;
  }
}

@media (max-width: 480px) {
  .hero {
    padding: 1.5rem 1.15rem;
  }

  .hero-visual {
    min-height: 215px;
  }

  .ring-1 {
    width: 150px;
    height: 150px;
  }

  .ring-2 {
    width: 205px;
    height: 205px;
  }

  .orb-core {
    width: 112px;
    height: 112px;
  }

  .orb-label {
    font-size: 1.7rem;
  }

  .orb-sub {
    font-size: 0.6rem;
  }

  .orbit-chip {
    padding: 0.3rem 0.55rem;
    font-size: 0.68rem;
  }

  .chip-rfid {
    top: 2%;
    left: 2%;
  }

  .chip-mqtt {
    top: 8%;
    right: 0;
  }

  .chip-zigbee {
    bottom: 6%;
    left: 0;
  }

  .chip-lora {
    bottom: 0;
    right: 2%;
  }
}
</style>
