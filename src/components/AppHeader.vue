<script setup>
import { useDark, useToggle } from '@vueuse/core'

const isDark = useDark()
const toggleDark = useToggle(isDark)
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
            <path
              d="M12 3.2 19 7v10l-7 3.8L5 17V7l7-3.8Z"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linejoin="round"
            />
            <path
              d="M12 8.4v7.2M8.7 10.2v3.6M15.3 10.2v3.6"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
            />
          </svg>
        </span>
        <span class="brand-text">
          <strong>IoT 題庫</strong>
          <small>智慧製造與物聯網</small>
        </span>
      </RouterLink>

      <nav class="site-nav" aria-label="主要導覽">
        <RouterLink to="/">首頁</RouterLink>
        <RouterLink to="/bank">題庫查詢</RouterLink>
        <RouterLink to="/practice">開始練習</RouterLink>
      </nav>

      <button
        class="theme-toggle"
        type="button"
        :aria-label="isDark ? '切換為亮色模式' : '切換為暗色模式'"
        :title="isDark ? '切換為亮色模式' : '切換為暗色模式'"
        @click="toggleDark()"
      >
        <Transition name="theme-icon" mode="out-in">
          <svg v-if="isDark" key="sun" viewBox="0 0 24 24" width="18" height="18" fill="none">
            <circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.7" />
            <path
              d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
            />
          </svg>
          <svg v-else key="moon" viewBox="0 0 24 24" width="18" height="18" fill="none">
            <path
              d="M20.2 13.6A8.2 8.2 0 0 1 10.4 3.8a8.2 8.2 0 1 0 9.8 9.8Z"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linejoin="round"
            />
          </svg>
        </Transition>
      </button>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 30;
  border-bottom: 1px solid var(--border);
  background: color-mix(in srgb, var(--bg) 78%, transparent);
  backdrop-filter: blur(18px);
}

.header-inner {
  display: flex;
  align-items: center;
  gap: 1rem;
  height: 66px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 13px;
  color: var(--primary-ink);
  background: linear-gradient(135deg, var(--primary), var(--accent));
  box-shadow: 0 10px 18px -10px rgb(91 91 214 / 0.8);
  flex: none;
}

.brand-text {
  display: grid;
  line-height: 1.15;
}

.brand-text strong {
  font-size: 1rem;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.brand-text small {
  font-size: 0.68rem;
  color: var(--text-faint);
  letter-spacing: 0.04em;
}

.site-nav {
  display: flex;
  gap: 0.25rem;
  margin-left: auto;
}

.site-nav a {
  padding: 0.48rem 0.95rem;
  border-radius: 999px;
  font-size: 0.88rem;
  font-weight: 700;
  white-space: nowrap;
  color: var(--text-soft);
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.site-nav a:hover {
  color: var(--text);
  background: var(--surface-3);
}

.site-nav a.router-link-exact-active {
  color: var(--primary);
  background: var(--primary-soft);
}

.theme-toggle {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--border);
  color: var(--text-soft);
  background: var(--surface-solid);
  transition:
    color 0.18s ease,
    border-color 0.18s ease,
    transform 0.18s ease;
  flex: none;
}

.theme-toggle:hover {
  color: var(--primary);
  border-color: var(--primary);
  transform: rotate(-8deg);
}

.theme-icon-enter-active,
.theme-icon-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}

.theme-icon-enter-from,
.theme-icon-leave-to {
  opacity: 0;
  transform: rotate(-40deg) scale(0.7);
}

@media (max-width: 720px) {
  .brand-text small {
    display: none;
  }

  .header-inner {
    gap: 0.5rem;
    height: 60px;
  }

  .site-nav {
    gap: 0.1rem;
  }

  .site-nav a {
    padding: 0.42rem 0.6rem;
    font-size: 0.8rem;
  }
}

@media (max-width: 480px) {
  .brand-text strong {
    font-size: 0.9rem;
  }

  .brand-mark {
    width: 34px;
    height: 34px;
  }
}

@media (max-width: 380px) {
  .brand-text {
    display: none;
  }

  .header-inner {
    gap: 0.4rem;
  }
}
</style>
