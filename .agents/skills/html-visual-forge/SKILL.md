---
name: html-visual-forge
description: >-
  設計図（plan.md）と元記事メモ（source.md）、およびデザイン規約（docs/DESIGN.md）をもとに、
  記事内容に適した図解・UIを備えた1ファイル完結の解説HTML（index.html）を生成するスキル。
---

# HTML Visual Forge Skill

`plan.md` の設計に従い、ブラウザで直接開くだけで読みやすく動作する **単一ファイル完結の解説HTML** を実装する。`plan.md` で採用していない図解やアニメーションを独断で追加しない。

## 事前読み込み（必須）
1. `docs/DESIGN.md`
2. `docs/LEARNER_PROFILE.md`
3. `docs/templates/head-meta.html`（`<head>` 内に埋め込む `<meta>`・JSON-LD 構造化メタデータの基準リファレンス）
4. `docs/templates/theme-tokens.css`（選定テーマのカラートークン・和文組版・印刷CSSの基準リファレンス）
5. `docs/templates/tooltip-ui.html`（`plan.md` でツールチップを採用する場合のみ参照）
6. `docs/WRITING_NARRATIVE.md`（`plan.md` で展開スタイル `narrative` を選定した場合のみ参照）
7. `articles/YYYY-MM-DD_<slug>/source.md`
8. `articles/YYYY-MM-DD_<slug>/plan.md`

> [!NOTE]
> `docs/templates/` の内容は必ず生成先の単一 `index.html` 内にインライン展開して使うこと（外部ファイル参照にしない）。

## 出力先
`articles/YYYY-MM-DD_<slug>/index.html`

## 実装ルール

### 1. 単一ファイル完結・オフライン動作・構造化メタデータ
- HTML / CSS（`<style>`） / JavaScript（`<script>`）をすべて1つの `index.html` に収める。
- 外部JS/CSSフレームワークには依存しない。日本語の美しさを高める Google Fonts（`Shippori Mincho` / `Noto Sans JP` / `JetBrains Mono`、`display=swap`）はプログレッシブに読み込み、オフライン時も OS 標準の上質フォント（`BIZ UDPMincho` / `BIZ UDPGothic` / `Cascadia Mono` 等）へ崩れなくフォールバックさせること。
- **構造化メタデータの埋め込み**：`docs/templates/head-meta.html` に従い、`<head>` 内に `<meta name="description">`, `<meta name="keywords">`, `<meta name="learnforge:*">`（`theme` / `profile` / `density` / `category` / `source-type` / `date`）および Schema.org 準拠の JSON-LD（`<script type="application/ld+json">`）を必ず出力する（ローカルパス等の機密情報は含めない）。
- **情報密度モード・展開スタイルの遵守**：`plan.md` で選ばれた密度モード（`digest` / `standard` / `deep`）および展開スタイル（`structured` / `narrative`）に従う。特に `digest` では要点3〜5個と最大1枚の表/静止図解に絞り、冗長な背景説明や不要なアニメーションを入れない。`narrative` では `docs/WRITING_NARRATIVE.md` に従い、冒頭フック・4つの認知モードの循環・未回収の緊張・メタ進行文の排除・散文主役の組版（本文幅 `680px` 前後・ゆったりした行間）を徹底する。

### 2. テーマ規約と日本語組版の忠実な適用
- `plan.md` で選ばれたテーマ（`editorial` / `explorable` / `blueprint`）のカラー変数、背景パターン、タイポグラフィ、ボーダー質感を `docs/DESIGN.md` に沿って実装する。
- ダークテーマは使わず、ライト基調の高い視認性を保つ（`blueprint` のログ/コードインスペクタ枠のみ局所的な暗色を使用可）。
- 日本語記事としての自然な組版を守るため、見出しには `word-break: auto-phrase;` と `font-feature-settings: "palt" 1;` を適用し、`h1` や副題は `<span class="keep-phrase">` + `<wbr>` で文節の切れ目でのみ改行させる（`text-wrap: balance;` は使わない）。本文には `text-autospace: normal;` と `line-break: strict;` を指定する。

### 3. SVG図解・アニメーションの品質基準（`plan.md` で採用した場合）
- 図解を採用する場合は、すべてインライン `<svg viewBox="...">` で記述する。
- **文字のはみ出し・重なり厳禁**（静止図解・アニメーション共通）：
  - `<text>` のフォントサイズは最小 `12px` 以上。
  - 日本語テキストの幅を余裕を持って見積もり、矩形（`<rect>`）の幅・高さを十分に確保する（長い語は2行に分ける）。
  - 矢印や破線フローがノードの文字を横切らないように座標を設計する。
- **静止図解の場合**：
  - 不要なアニメーションや再生ボタンを付けず、一目で構造が把握できる静的な図解として仕上げる。
- **ステップ再生付きアニメーションを採用した場合の操作性**：
  - 破線フロー（`stroke-dasharray` + CSS `@keyframes`）やノード強調とともに、「戻る」「自動再生 / 停止」「次へ」ボタンとノード直接クリックによるステップ切替を実装する。
  - 現在のステップに連動して、該当ノードの強調と直下の解説テキスト（必要に応じて出力リストやJSON状態）が切り替わるようにする。

### 4. インタラクティブ部品とアクセシビリティ
- **専門用語・固有名詞ツールチップ（採用時）**：
  - マウスオーバーだけでなくキーボードフォーカス（`tabindex="0"`）やタップでも開くようにし、画面端で見切れない配置にする。用語辞書オブジェクト（`TERM_DICT` 等）で一元管理すると本文・表・SVG図解の全体へ漏れなく適用しやすい。
  - **ページ上部（ヘッダー）に「用語ツールチップ：ON / OFF」トグル（`aria-pressed` 付き、初期値 ON）を配置する**。OFF 時は `body.tooltips-off` クラス等でポップアップの発火を止めると同時に、破線下線・`?` バッジ・`cursor: help` などの視覚ノイズも一括で非表示にする（`@media print` ではトグル自体を非表示にする）。
- **アコーディオン（採用時）**：標準の `<details>` / `<summary>` を使い、JSエラー時でも開閉できるようにする。
- **レスポンシブ**：PC幅（1280px）とモバイル幅（375px）の両方で崩れないこと。横幅の広いSVGやテーブルは `overflow-x: auto` のラッパーで包む。
- **出典と印刷対応**：ヘッダーまたはフッターに元記事の出典リンクを必ず明記する（`topic-research` による複数出典リサーチの場合は、調査基準日と出典一覧リンクを明記する）。`@media print` で操作ボタン等がある場合は非表示にして印刷しやすくする。

## 完了条件
`index.html` を書き終えたら、そのまま完了とせず、必ず次の **`html-verify`** スキルへ進み実機検証を行うこと。
