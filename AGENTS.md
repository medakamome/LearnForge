# LearnForge エージェント運用ルール

## プロジェクトの目的
インターネット上の記事（言語問わず、AI・ソフトウェア開発、一般教養、哲学、政治経済・世界情勢など）を、ユーザーにとって最も理解しやすい **1ファイル完結の解説HTML** に変換して蓄積する。図解・アニメーション・インタラクティブUIはそれ自体を目的にせず、記事の内容に応じて理解を助ける場合にのみ採用する。

## 標準ワークフロー（4段階パイプライン）
ユーザーからの入力に応じて入口スキルを選び、以下の4段階を順に実行する。

1. **情報収集・構造化（入力に応じてどちらか1つを実行）**
   - 記事のURL、本文テキスト、または参考画像が渡された場合：**`article-ingest`**（`.agents/skills/article-ingest/SKILL.md`）
     - 記事本文・出典・主張・根拠・数値・重要用語を構造化メモ（`articles/YYYY-MM-DD_<slug>/source.md`）に抽出する。
   - テーマや最新動向の調査を依頼された場合：**`topic-research`**（`.agents/skills/topic-research/SKILL.md`）
     - Web検索等で一次情報・複数出典を収集・突合し、調査基準日と出典対応を備えた構造化メモ（`articles/YYYY-MM-DD_<slug>/source.md`）を作成する。
2. **`concept-architect`**（`.agents/skills/concept-architect/SKILL.md`）
   - `docs/LEARNER_PROFILE.md` と `docs/DESIGN.md` を参照し、記事内容に最適なデザインテーマ（`editorial` / `explorable` / `blueprint`）を選定し、ページ構成と表現手法（表・カード・静止図解・アニメーション等の採否を含む）の設計図（`articles/YYYY-MM-DD_<slug>/plan.md`）を作る。
3. **`html-visual-forge`**（`.agents/skills/html-visual-forge/SKILL.md`）
   - 設計図と `docs/DESIGN.md` に基づき、ビルド不要・オフライン動作する単一HTML（`articles/YYYY-MM-DD_<slug>/index.html`）を生成する。
4. **`html-verify`**（`.agents/skills/html-verify/SKILL.md`）
   - 静的リンター（`node scripts/lint-html.mjs`）による機械チェック、`source.md` との内容・出典整合性チェック、およびブラウザ実機でのレイアウト・JSエラー・UI動作確認を行い、問題があれば自己修正してから完了報告する。

## 既存記事の差分改訂（部分アップデート）
すでに生成済みの `articles/YYYY-MM-DD_<slug>/` に対して、最新動向の追記・テーマや密度モードの変更・図解追加・文章やUIの微調整を行う場合は、**`article-revise`**（`.agents/skills/article-revise/SKILL.md`）を使用する。変更範囲に応じて最小限のステップだけを再実行し、最後は必ず `html-verify` を通す。

## 基本原則
- **原則ドキュメントを正とする**：解説の粒度・トーンは `docs/LEARNER_PROFILE.md`、デザイン・UI規約は `docs/DESIGN.md` に厳密に従う。
- **表現手段は必要最小限で選ぶ**：図解やアニメーションを載せることを目的にしない。記事の性質に応じて、文章・比較表・静止図解・アニメーションのうち最も理解しやすい表現だけを選ぶ。
- **推測や捏造をしない**：元記事に書かれていない数値や事実を創作しない。補足知識を入れる場合は「補足」「背景解説」として元記事の主張と明確に区別する。
- **単一HTML完結**：外部のビルドツールやランタイム依存を要求しない。1つの `index.html` をブラウザで直接開けばそのまま閲覧・操作できること。
- **出力先**：`articles/YYYY-MM-DD_<slug>/` 配下に `source.md`・`plan.md`・`index.html` を保存する。
