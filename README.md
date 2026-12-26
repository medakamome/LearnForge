# LearnForge

インターネット上の記事（URL・本文テキスト・スクリーンショット画像、言語問わず）を、**1ファイル完結のインタラクティブ解説HTML**（SVGアニメーション図解・専門用語ツールチップ・比較表・アコーディオン付き）に変換するためのエージェントスキル集です。

## 特徴

- **4段階の標準パイプライン**で「情報抽出 → 構成・テーマ設計 → 単一HTML実装 → ブラウザ実機検証」までを一貫実行
- **ライト基調の3テーマ**（`editorial` / `explorable` / `blueprint`）を記事の性質に応じて自動選定
- **ビルド不要・完全オフライン動作**：CSS / JS / SVG をすべて1つの `index.html` に内包し、ブラウザで開くだけで閲覧・操作可能
- **日本語組版への配慮**：和文の文節改行、Windows/macOS フォールバックフォント、原語併記ツールチップなどを規約化

## ディレクトリ構成

```text
LearnForge/
├── AGENTS.md                          # エージェント運用ルール・4段階パイプライン定義
├── docs/
│   ├── DESIGN.md                      # 3テーマのデザイン規約・タイポグラフィ・UI基準
│   └── LEARNER_PROFILE.md             # 読解・解説の粒度、構成、多言語翻訳ルール
└── .agents/
    └── skills/
        ├── article-ingest/SKILL.md    # 1. 記事の取得・構造化メモ抽出 (source.md)
        ├── concept-architect/SKILL.md # 2. テーマ選定・図解配置設計 (plan.md)
        ├── html-visual-forge/SKILL.md # 3. 単一ファイル完結HTMLの生成 (index.html)
        └── html-verify/SKILL.md       # 4. ブラウザ実機検証・自己修正ゲート
```

## パイプラインの流れ

1. **`article-ingest`**
   記事の URL・本文テキスト・画像から、出典・TL;DR・主張と根拠・比較情報・専門用語を `articles/YYYY-MM-DD_<slug>/source.md` に構造化抽出します。
2. **`concept-architect`**
   `docs/LEARNER_PROFILE.md` と `docs/DESIGN.md` を参照し、記事に最適なデザインテーマとインタラクティブ図解の配置設計を `plan.md` にまとめます。
3. **`html-visual-forge`**
   `plan.md` と `source.md` に基づき、ステップ再生付き SVG アニメーションやツールチップを備えた単一 `index.html` を生成します。
4. **`html-verify`**
   生成した `index.html` を実際のブラウザでレンダリングし、PC/モバイル表示・SVG文字重なり・JSエラー・UI操作を検証して自己修正します。

## デザインテーマ

| テーマID | 名称 | 向いている記事タイプ |
| :--- | :--- | :--- |
| `editorial` | エディトリアル・紙面風 | AI活用ノウハウ、ワークフロー運用、考察・比較レビュー |
| `explorable` | クリーン・インタラクティブ図鑑風 | 新概念の入門、思考プロセス解説、段階的理解が必要な記事 |
| `blueprint` | テクニカル・設計図風 | アーキテクチャ設計、API/プロトコル仕様、論文・ベンチマーク |

## 使い方

このリポジトリをワークスペースとして開き、エージェントに記事の URL、本文テキスト、または解説画像を渡して HTML 化を依頼します。

```text
例: 「この記事をLearnForgeで解説HTMLにしてください: <URL>」
```

生成物（`source.md`, `plan.md`, `index.html`）は `articles/YYYY-MM-DD_<slug>/` 配下に出力されます（`articles/` はデフォルトで `.gitignore` 対象です）。

## カスタマイズ

- **解説のトーン・前提レベルを変えたい場合**：`docs/LEARNER_PROFILE.md` を編集してください。
- **配色・フォント・UIルールを変えたい場合**：`docs/DESIGN.md` を編集してください。
