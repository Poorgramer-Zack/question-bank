<script setup>
import { computed } from 'vue'
import ExplanationBox from '@/components/ExplanationBox.vue'

const props = defineProps({
  question: { type: Object, required: true },
  subjectName: { type: String, default: '' },
  selected: { type: String, default: null },
  answered: { type: Boolean, default: false },
  stats: { type: Object, default: () => ({ attempts: 0, correct: 0, wrong: 0, weight: 0 }) },
})

defineEmits(['select'])

const isCorrect = computed(() => props.selected === props.question.answer)

const accuracy = computed(() => {
  if (!props.stats.attempts) return 0
  return Math.round((props.stats.correct / props.stats.attempts) * 100)
})

function optionClass(letter) {
  if (!props.answered) return ''
  if (letter === props.question.answer) return 'is-correct'
  if (letter === props.selected) return 'is-wrong'
  return 'is-dim'
}

function optionMark(letter) {
  if (!props.answered) return ''
  if (letter === props.question.answer) return '✓'
  if (letter === props.selected) return '✕'
  return ''
}
</script>

<template>
  <article
    class="question-card card"
    :class="{ 'anim-pop': answered && isCorrect, 'anim-shake': answered && !isCorrect }"
  >
    <header class="q-head">
      <span class="subject-tag">{{ subjectName }}</span>
      <span class="q-number">第 {{ question.number }} 題</span>
      <span v-if="stats.attempts" class="chip">歷史正確率 {{ accuracy }}%</span>
      <span v-if="stats.weight > 0" class="chip chip-warning">加權 {{ stats.weight }}</span>
    </header>

    <h2 class="q-text">{{ question.text }}</h2>

    <div class="options">
      <button
        v-for="(text, letter) in question.options"
        :key="letter"
        type="button"
        class="option"
        :class="optionClass(letter)"
        :disabled="answered"
        :aria-label="`選項 ${letter}：${text}`"
        @click="$emit('select', letter)"
      >
        <span class="option-letter">{{ letter }}</span>
        <span class="option-body">
          <span class="option-text">{{ text }}</span>
          <span v-if="answered && question.optionNotes?.[letter]" class="option-note">
            {{ question.optionNotes[letter] }}
          </span>
        </span>
        <span class="option-mark" aria-hidden="true">{{ optionMark(letter) }}</span>
      </button>
    </div>

    <Transition name="feedback">
      <div
        v-if="answered"
        class="feedback"
        :class="isCorrect ? 'feedback-correct' : 'feedback-wrong'"
        role="status"
      >
        <template v-if="isCorrect">
          <span class="feedback-icon" aria-hidden="true">🎉</span>
          <div>
            <strong>答對了！</strong>
            <p v-if="stats.weight > 0">熟練度提升，這題的加權已調降。</p>
            <p v-else>保持這個節奏，繼續下一題。</p>
          </div>
        </template>
        <template v-else>
          <span class="feedback-icon" aria-hidden="true">💡</span>
          <div>
            <strong>答錯了，正確答案是 {{ question.answer }}。</strong>
            <p>{{ question.options[question.answer] }}</p>
            <p class="feedback-note">這題的加權已提高，下一輪練習會更常出現。</p>
          </div>
        </template>
      </div>
    </Transition>

    <ExplanationBox v-if="answered" :question="question" />

    <p class="keyboard-hint">鍵盤：A–D 或 1–4 作答 · Enter 下一題</p>
  </article>
</template>

<style scoped>
.question-card {
  padding: clamp(1.4rem, 3vw, 2.2rem);
  display: grid;
  gap: 1.2rem;
}

.q-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.q-number {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-faint);
}

.q-text {
  font-size: clamp(1.12rem, 2.2vw, 1.38rem);
  font-weight: 800;
  line-height: 1.55;
  letter-spacing: -0.01em;
}

.options {
  display: grid;
  gap: 0.65rem;
}

.option {
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
  width: 100%;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--border);
  background: var(--surface-solid);
  text-align: left;
  font-size: 0.96rem;
  line-height: 1.55;
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease,
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.option:not(:disabled):hover {
  border-color: var(--primary);
  background: var(--primary-soft);
  transform: translateX(3px);
}

.option:disabled {
  cursor: default;
}

.option-letter {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: var(--surface-3);
  color: var(--text-soft);
  font-size: 0.85rem;
  font-weight: 800;
  flex: none;
  transition:
    background-color 0.16s ease,
    color 0.16s ease;
}

.option-body {
  flex: 1;
  display: grid;
  gap: 0.15rem;
  padding-top: 0.1rem;
}

.option-text {
  line-height: 1.55;
}

.option-note {
  font-size: 0.76rem;
  line-height: 1.5;
  color: var(--text-soft);
}

.option.is-dim .option-note {
  color: var(--text-soft);
}

.option-mark {
  font-size: 1.05rem;
  font-weight: 800;
  line-height: 30px;
  flex: none;
}

.option.is-correct {
  border-color: var(--success);
  background: var(--success-soft);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--success) 18%, transparent);
  animation: pop 0.42s ease;
}

.option.is-correct .option-letter {
  background: var(--success);
  color: #fff;
}

.option.is-correct .option-mark {
  color: var(--success);
}

.option.is-wrong {
  border-color: var(--danger);
  background: var(--danger-soft);
  animation: shake 0.5s ease;
}

.option.is-wrong .option-letter {
  background: var(--danger);
  color: #fff;
}

.option.is-wrong .option-mark {
  color: var(--danger);
}

.option.is-dim {
  opacity: 0.8;
}

.feedback {
  display: flex;
  gap: 0.8rem;
  padding: 1rem 1.1rem;
  border-radius: var(--radius-md);
  border: 1px solid transparent;
}

.feedback strong {
  display: block;
  font-size: 0.98rem;
}

.feedback p {
  margin-top: 0.15rem;
  font-size: 0.88rem;
  color: var(--text-soft);
}

.feedback-note {
  font-size: 0.8rem !important;
  color: var(--warning) !important;
}

.feedback-icon {
  font-size: 1.4rem;
  line-height: 1.3;
}

.feedback-correct {
  background: var(--success-soft);
  border-color: color-mix(in srgb, var(--success) 35%, transparent);
}

.feedback-correct strong {
  color: var(--success);
}

.feedback-wrong {
  background: var(--danger-soft);
  border-color: color-mix(in srgb, var(--danger) 35%, transparent);
}

.feedback-wrong strong {
  color: var(--danger);
}

.keyboard-hint {
  font-size: 0.74rem;
  color: var(--text-faint);
  text-align: right;
}

.feedback-enter-active,
.feedback-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.feedback-enter-from,
.feedback-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 560px) {
  .option {
    padding: 0.75rem 0.8rem;
    font-size: 0.92rem;
    gap: 0.65rem;
  }

  .keyboard-hint {
    display: none;
  }
}
</style>
