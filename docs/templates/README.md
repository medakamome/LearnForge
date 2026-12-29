# LearnForge HTML 基準リファレンス（`docs/templates/`）

`html-visual-forge` で単一ファイル完結の `index.html` を実装する際、毎回ゼロから書き起こすことによるトークン名の揺れ・日本語組版ルールの抜け・ツールチップアクセシビリティ漏れを防ぐための基準リファレンスです。

## 利用ルール
- **必ず単一 HTML 内にインライン展開する**：これらのファイルを `<link>` や `<script src>` で外部参照してはならない（オフライン・1ファイル完結原則）。
- **必要な部品だけ取り込む**：`plan.md` でツールチップを採用しない記事に `tooltip-ui.html` のコードを含めない。
- **トークン名を統一する**：選定したテーマ（`editorial` / `explorable` / `blueprint`）のブロックを `theme-tokens.css` からそのままコピーし、記事固有のレイアウト CSS をその下に書き足す。

## ファイル一覧
- `head-meta.html`：`<head>` 内に標準埋め込みする `<meta>` タグ（`description` / `keywords` / `learnforge:*`）と Schema.org 準拠 JSON-LD（`application/ld+json`）の基準リファレンス
- `theme-tokens.css`：3テーマの公式カラートークン、Google Fonts 読み込みタグ例、日本語組版ベース、レスポンシブ表／SVGラッパー、`<details>` アコーディオン、`@media print` ルール
- `tooltip-ui.html`：専門用語・固有名詞ホバーツールチップ＋ページ上部「用語ツールチップ ON / OFF」トグル（`aria-pressed`、`body.tooltips-off`、キーボードフォーカス・タップ・Escape・画面端はみ出し防止・印刷非表示）の基準実装
