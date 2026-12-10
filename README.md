# 題庫練習系統

「AI 智慧製造與物聯網應用班（青年專班）」的題庫練習工具。收錄 100 道參考樣題，兩個科目各 50 題：物聯網基礎架構概論、物聯網系統與應用。

題目來源是 `src/assets` 的兩份 PDF 樣題，已整理成 `src/assets/questions.json`，前端直接載入，沒有後端。

## 功能

- 題庫查詢：可用關鍵字搜尋題目與選項、切換科目，並依學習狀態（尚未練習、有錯題、已熟練）篩選。練習過的題目會顯示正確率與加權。
- 練習模式：可選 10 到 50 題（10 的倍數），隨機抽題且不重複；未練習題目優先，練過後才依錯誤加權抽題。
- 即時糾錯：選錯的當下就標出正確答案，不用等整份寫完。
- 學習 Tips：作答後解釋正確答案的原因，並逐一說明每個選項的重點。
- 結果與檢討：練習結束顯示分數、答對與答錯題數，並列出錯題檢討，可再練一次。
- 錯題加權複習：答錯 +1，答對 -0.5；上限 10，最低 0。加權越高，下一輪越容易被抽中。
- 深色模式：可切換，偏好會記住。
- 學習紀錄：作答次數、正確率與加權存在瀏覽器 localStorage（key：`qb-progress-v1`），不會跨裝置同步。

## 技術

Vue 3 + Pinia + Vue Router + VueUse + Vite，純 JavaScript，套件管理用 pnpm。

Router 使用 hash history。GitHub Pages 沒有 SPA fallback，這樣重新整理頁面才不會 404。

Node.js 需求為 `^22.18.0` 或 `>=24.12.0`。

## 本機開發

```sh
pnpm install      # 安裝套件
pnpm dev          # 啟動開發伺服器
pnpm test:unit    # 執行單元測試（watch 模式）
pnpm build        # 打包到 dist/
pnpm lint         # 跑 oxlint 與 ESLint，含自動修正
```

測試使用 Vitest，涵蓋題庫資料完整性、抽題、計分、加權與完整練習流程。

## 部署

push 到 `main` 會觸發 GitHub Actions（`.github/workflows/deploy.yml`）：

1. 安裝套件，執行 `pnpm test:unit --run`
2. 執行 `pnpm build`
3. 上傳 `dist/` 並部署到 GitHub Pages

也能在 Actions 頁面手動觸發 `workflow_dispatch`。

`vite.config.js` 會讀取 `GITHUB_REPOSITORY`，在 Actions 環境把 base 自動設成 `/<repo-name>/`，本機維持 `/`。repo 的 Pages 來源需設為 GitHub Actions。

## 專案結構

程式入口是 `src/main.js`，路由設定在 `src/router/index.js`。

- `src/assets`：兩份來源 PDF、整理好的 `questions.json`、題目解析 `explanations.json`、全域樣式。
- `src/utils`：題庫載入（`bank.js`）與抽題、加權、計分等純函式（`practice.js`）。
- `src/stores`：Pinia store。`practice` 管本次練習，`progress` 管累積學習紀錄。
- `src/views`：四個頁面。Home 首頁、Bank 題庫查詢、Practice 練習、Result 結果。
- `src/components`：共用元件。`AppHeader` 導覽與深色模式切換、`QuestionCard` 題目卡片、`ConfettiBurst` 答對動畫。
- `src/__tests__`：Vitest 測試，包含單元測試與完整練習流程。

`utils` 不依賴 Vue，方便直接測試；`stores` 把這些邏輯接到畫面狀態與 localStorage。
