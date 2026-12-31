---
name: article-revise
description: >-
  既存の LearnForge 生成記事（articles/YYYY-MM-DD_<slug>/）の source.md・plan.md・index.html を引き継ぎ、
  最新動向の追記、テーマや情報密度モードの変更、図解・セクションの追加、文章・UIの微調整などを
  差分実行して html-verify まで一貫完了させる改訂スキル。
---

# Article Revise Skill

既存の生成記事をゼロから作り直さず、変更範囲に応じて最小限のステップだけを再実行し、品質を保ったまま安全にアップデートする。

## 1. 事前読み込み（必須）
改訂を始める前に、対象記事ディレクトリ `articles/YYYY-MM-DD_<slug>/` の以下3ファイルを必ず読むこと：
1. `source.md`
2. `plan.md`
3. `index.html`

あわせて変更内容に関係する規約（`docs/DESIGN.md`、`docs/LEARNER_PROFILE.md`、`docs/templates/`）も参照する。
ユーザー指定から対象ディレクトリが一意に決まらない場合は `articles/` 配下を確認し、候補が複数あるときのみ確認する。

## 2. 保存方針（インプレース更新がデフォルト）
- **原則：同一ディレクトリを上書き更新する**（無駄な `-v2` フォルダを増やさない）。
- ユーザーが「別バージョンとして残したい」「比較用にコピーして作りたい」と明示した場合のみ、新しいディレクトリ（例：`articles/YYYY-MM-DD_<slug>-v2/`）へ3ファイルを複製してから改訂する。
- 改訂時は `plan.md` の末尾に `## 改訂履歴`（`YYYY-MM-DD`: 改訂内容の要約）を追記して変更経緯を残す。

## 3. 改訂スコープの判定と実行手順
ユーザーの依頼内容から該当するスコープを選び、必要な段階だけを実行する。

### パターン A：情報の追記・最新動向アップデート（`source` → `plan` → `html`）
- **例**：「その後の最新動向を追記して」「別の記事・反論視点も追加して」「数値を最新データに更新して」
- **手順**：
  1. `article-ingest` または `topic-research` の品質ルール（一次情報優先・事実と解釈の分離・出典ID付与）に従って追加情報を収集する。
  2. `source.md` を差分更新する（既存の出典IDを壊さず新しい出典ID `[S{N+1}]` 等を追記し、`調査基準日` や `最終更新日` を明記する）。
  3. 構成や図解の変更が必要なら `plan.md` を更新する。
  4. `index.html` の該当箇所・出典一覧・`<head>` 構造化メタデータ（`learnforge:date`、JSON-LD の `dateModified` / `isBasedOn` 等）を同期更新する。

### パターン B：テーマ・情報密度モード・展開スタイル・構成・表現手法の変更（`plan` → `html`）
- **例**：「テーマを `blueprint` に変更して」「`digest` モードに作り直して」「読み物スタイル（`narrative`）に書き直して」「第2章に静止SVG図解を追加して」「ツールチップを追加して」
- **手順**：
  1. `source.md` の事実は原則そのまま維持する。
  2. `plan.md` のジャンルプロファイル・情報密度モード・テーマID・展開スタイル（`structured` / `narrative`）・表現手法の採否・セクション設計を更新する（`narrative` へ変更する場合は `docs/WRITING_NARRATIVE.md` を参照する）。
  3. `docs/DESIGN.md` と `docs/templates/` に沿って `index.html` を再構成または部分更新し、`<head>` の構造化メタデータ（`learnforge:theme` / `profile` / `density` / JSON-LD）を同期する。

### パターン C：文章推敲・レイアウト／UIの局所調整（`html` のみ）
- **例**：「第3章をもっと噛み砕いて」「比較表を見やすく整えて」「誤字やSVG文字重なりを直して」
- **手順**：
  1. `source.md` の事実・数値・言い切り強度を逸脱しない範囲で `index.html` を局所編集する。
  2. 事実や用語の追加を伴う場合は `source.md` / `plan.md` も併せて同期する。

## 4. 構造化メタデータの同期ルール
改訂で以下が変わった場合は、`index.html` の `<head>`（`<meta>` および JSON-LD）を必ず更新する：
- テーマ / プロファイル / 密度モード / カテゴリ / タグ
- 出典の追加・変更（JSON-LD の `isBasedOn`）
- 情報更新があった場合：JSON-LD に `"dateModified": "YYYY-MM-DD"` を追加または更新し、`topic-research` の再調査なら `learnforge:date`・調査基準日表示も更新する。

## 5. 完了条件（必須ゲート）
どんな小さな改訂であっても、編集だけで完了とせず、必ず **`html-verify`** スキル（`node scripts/lint-html.mjs` による静的チェック → `source.md` との内容・出典整合性チェック → ブラウザ実機検証）を実行してクリアしてからユーザーへ報告する。
