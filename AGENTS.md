# LearnForge エージェント運用ルール

## プロジェクトの目的
インターネット上の記事（言語問わず、主にAI・ソフトウェア開発・最新AI活用分野）を、ユーザーにとって最も理解しやすい **1ファイル完結のインタラクティブ解説HTML**（図解・アニメーション付き）に変換して蓄積する。

## 標準ワークフロー（4段階パイプライン）
ユーザーから記事のURL、本文テキスト、または参考画像が渡されたら、以下の4つのスキルを順に実行する。

1. **`article-ingest`**（`.agents/skills/article-ingest/SKILL.md`）
   - 記事本文・出典・主張・根拠・数値・重要用語を構造化メモ（`articles/YYYY-MM-DD_<slug>/source.md`）に抽出する。
2. **`concept-architect`**（`.agents/skills/concept-architect/SKILL.md`）
   - `docs/LEARNER_PROFILE.md` と `docs/DESIGN.md` を参照し、記事内容に最適なデザインテーマ（`editorial` / `explorable` / `blueprint`）を選定し、図解・アニメーションの配置設計（`articles/YYYY-MM-DD_<slug>/plan.md`）を作る。
3. **`html-visual-forge`**（`.agents/skills/html-visual-forge/SKILL.md`）
   - 設計図と `docs/DESIGN.md` に基づき、ビルド不要・オフライン動作する単一HTML（`articles/YYYY-MM-DD_<slug>/index.html`）を生成する。
4. **`html-verify`**（`.agents/skills/html-verify/SKILL.md`）
   - 生成したHTMLをブラウザで実際に開き、レイアウト崩れ・SVG文字重なり・JSエラー・アニメーション／操作UIの動作を検証し、問題があれば自己修正してから完了報告する。

## 基本原則
- **原則ドキュメントを正とする**：解説の粒度・トーンは `docs/LEARNER_PROFILE.md`、デザイン・UI規約は `docs/DESIGN.md` に厳密に従う。
- **推測や捏造をしない**：元記事に書かれていない数値や事実を創作しない。補足知識を入れる場合は「補足」「背景解説」として元記事の主張と明確に区別する。
- **単一HTML完結**：外部のビルドツールやランタイム依存を要求しない。1つの `index.html` をブラウザで直接開けばそのまま閲覧・操作できること。
- **出力先**：`articles/YYYY-MM-DD_<slug>/` 配下に `source.md`・`plan.md`・`index.html` を保存する。
