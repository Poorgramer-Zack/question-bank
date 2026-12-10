<script setup>
import AppHeader from '@/components/AppHeader.vue'
</script>

<template>
  <div class="app-shell">
    <div class="app-glow app-glow-left" aria-hidden="true"></div>
    <div class="app-glow app-glow-right" aria-hidden="true"></div>

    <AppHeader />

    <main class="app-main">
      <router-view v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </router-view>
    </main>

    <footer class="app-footer">
      <div class="container">
        <p>社團法人台灣創造活動發展協會 · AI 智慧製造與物聯網應用班</p>
        <p class="footer-note">題庫共 100 題 · 資料來源：課程參考樣題</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  overflow-x: clip;
}

.app-glow {
  position: fixed;
  width: 48vmax;
  height: 48vmax;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.5;
  pointer-events: none;
  z-index: -1;
}

.app-glow-left {
  top: -22vmax;
  left: -18vmax;
  background: radial-gradient(circle, rgb(99 102 241 / 0.28), transparent 65%);
}

.app-glow-right {
  top: 10vmax;
  right: -26vmax;
  background: radial-gradient(circle, rgb(20 184 166 / 0.2), transparent 65%);
}

html.dark .app-glow {
  opacity: 0.36;
}

.app-main {
  flex: 1;
}

.app-footer {
  border-top: 1px solid var(--border);
  padding: 1.6rem 0 2rem;
  color: var(--text-faint);
  font-size: 0.8rem;
  text-align: center;
  display: grid;
  gap: 0.2rem;
}

.app-footer p {
  margin: 0;
}

.footer-note {
  opacity: 0.75;
}
</style>
