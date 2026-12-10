<script setup>
const props = defineProps({
  pieces: { type: Number, default: 28 },
})

const colors = ['#6366f1', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9']

const items = Array.from({ length: props.pieces }, (_, index) => ({
  id: index,
  left: Math.random() * 100,
  delay: Math.random() * 0.9,
  duration: 2 + Math.random() * 1.8,
  width: 6 + Math.random() * 7,
  color: colors[index % colors.length],
  drift: (Math.random() - 0.5) * 160,
}))
</script>

<template>
  <div class="confetti" aria-hidden="true">
    <span
      v-for="item in items"
      :key="item.id"
      class="confetti-piece"
      :style="{
        left: `${item.left}%`,
        width: `${item.width}px`,
        height: `${item.width * 0.42}px`,
        backgroundColor: item.color,
        animationDelay: `${item.delay}s`,
        animationDuration: `${item.duration}s`,
        '--drift': `${item.drift}px`,
      }"
    ></span>
  </div>
</template>

<style scoped>
.confetti {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  border-radius: inherit;
}

.confetti-piece {
  position: absolute;
  top: -14px;
  border-radius: 2px;
  animation-name: confetti-fall;
  animation-timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  animation-fill-mode: both;
}

@keyframes confetti-fall {
  0% {
    transform: translate3d(0, -10px, 0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translate3d(var(--drift), 480px, 0) rotate(560deg);
    opacity: 0;
  }
}
</style>
