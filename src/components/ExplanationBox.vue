<script setup>
defineProps({
  question: { type: Object, required: true },
})
</script>

<template>
  <aside v-if="question.explanation" class="explanation-box">
    <p class="explanation-title">
      <span class="explanation-icon" aria-hidden="true">💡</span>
      學習 Tips
    </p>
    <p class="explanation-text">{{ question.explanation }}</p>
  </aside>
</template>

<style scoped>
.explanation-box {
  display: grid;
  gap: 0.3rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  border: 1px solid color-mix(in srgb, var(--primary) 26%, transparent);
  background: color-mix(in srgb, var(--primary-soft) 72%, transparent);
  animation: fade-up 0.25s ease both;
}

.explanation-title {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--primary);
}

.explanation-icon {
  font-size: 1rem;
  line-height: 1;
}

.explanation-text {
  font-size: 0.86rem;
  line-height: 1.65;
  color: var(--text-soft);
}
</style>
