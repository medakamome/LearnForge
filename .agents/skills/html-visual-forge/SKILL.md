---
name: html-visual-forge
description: >-
  設計図（plan.md）と元記事メモ（source.md）、およびデザイン規約（docs/DESIGN.md）をもとに、
  図解・アニメーション・インタラクティブUIを備えた1ファイル完結の解説HTML（index.html）を生成するスキル。
---

# HTML Visual Forge Skill

`plan.md` の設計に従い、ブラウザで直接開くだけで美しく動作する **単一ファイル完結のインタラクティブ解説HTML** を実装する。

## 事前読み込み（必須）
1. `docs/DESIGN.md`
2. `docs/LEARNER_PROFILE.md`
3. `articles/YYYY-MM-DD_<slug>/source.md`
4. `articles/YYYY-MM-DD_<slug>/plan.md`

## 出力先
`articles/YYYY-MM-DD_<slug>/index.html`

## 実装ルール

### 1. 単一ファイル完結・オフライン動作
- HTML / CSS（`<style>`） / JavaScript（`<script>`）をすべて1つの `index.html` に収める。
- 外部JS/CSSフレームワークには依存しない。日本語の美しさを高める Google Fonts（`Shippori Mincho` / `Noto Sans JP` / `JetBrains Mono`、`display=swap`）はプログレッシブに読み込み、オフライン時も OS 標準の上質フォント（`BIZ UDPMincho` / `BIZ UDPGothic` / `Cascadia Mono` 等）へ崩れなくフォールバックさせること。

### 2. テーマ規約と日本語組版の忠実な適用
- `plan.md` で選ばれたテーマ（`editorial` / `explorable` / `blueprint`）のカラー変数、背景パターン、タイポグラフィ、ボーダー質感を `docs/DESIGN.md` に沿って実装する。
- ダークテーマは使わず、ライト基調の高い視認性を保つ（`blueprint` のログ/コードインスペクタ枠のみ局所的な暗色を使用可）。
- 日本語記事としての自然な組版を守るため、見出しには `word-break: auto-phrase;` と `font-feature-settings: "palt" 1;` を適用し、`h1` や副題は `<span class="keep-phrase">` + `<wbr>` で文節の切れ目でのみ改行させる（`text-wrap: balance;` は使わない）。本文には `text-autospace: normal;` と `line-break: strict;` を指定する。

### 3. SVGアニメーションと図解の品質基準
- 図解はすべてインライン `<svg viewBox="...">` で記述する。
- **文字のはみ出し・重なり厳禁**：
  - `<text>` のフォントサイズは最小 `12px` 以上。
  - 日本語テキストの幅を余裕を持って見積もり、矩形（`<rect>`）の幅・高さを十分に確保する（長い語は2行に分ける）。
  - 矢印や破線フロー（`stroke-dasharray` + CSS `@keyframes`）がノードの文字を横切らないように座標を設計する。
- **操作性の実装**：
  - ステップ図解には「戻る」「自動再生 / 停止」「次へ」ボタンと、ノード直接クリックによるステップ切替を実装する。
  - 現在のステップに連動して、該当ノードの強調と直下の解説テキスト（必要に応じて出力リストやJSON状態）が切り替わるようにする。

### 4. インタラクティブ部品とアクセシビリティ
- **専門用語ツールチップ**：ホバーだけでなくキーボードフォーカス（`tabindex="0"`）でも開くようにし、画面端で見切れない配置にする。
- **アコーディオン**：標準の `<details>` / `<summary>` を使い、JSエラー時でも開閉できるようにする。
- **レスポンシブ**：PC幅（1280px）とモバイル幅（375px）の両方で崩れないこと。横幅の広いSVGやテーブルは `overflow-x: auto` のラッパーで包む。
- **出典と印刷対応**：ヘッダーまたはフッターに元記事の出典リンクを必ず明記し、`@media print` で操作ボタンを非表示にして印刷しやすくする。

## 完了条件
`index.html` を書き終えたら、そのまま完了とせず、必ず次の **`html-verify`** スキルへ進み実機検証を行うこと。
