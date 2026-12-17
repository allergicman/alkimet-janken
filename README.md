# アルキメットジャンケン

グー・チョキ・パーに自由な文章（必殺技・概念）を付け加え、AI審判が勝敗をジャッジするWebゲームです。

## 主な機能
- **AI対戦（1人用）**：ローカルAI審判（APIキー不要）または Gemini API 審判で対戦
- **友達とオンライン対戦**：PeerJS（WebRTC）を使ったルームID／招待URLでのP2P対戦
- **戦績・履歴・効果音**：ブラウザ（localStorage）への自動保存とWeb Audio API効果音

## ファイル構成
- `index.html`
- `style.css`
- `app.js`
- `.nojekyll`
- `.github/workflows/pages.yml`
