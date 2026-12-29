# LearnForge

インターネット上の記事（URL・本文テキスト・画像、言語問わず）や、指定したテーマ・最新動向のリサーチ結果を、**1ファイル完結の解説HTML**に変換するためのエージェントスキル集です。技術・AI分野から一般教養・哲学・政治経済・世界情勢まで幅広く対応し、内容に応じて比較表・静止SVG図解・ステップ再生アニメーション・専門用語ツールチップなどを適切に組み合わせて生成します。

## 特徴

- **2つの入口から始まる4段階パイプライン**：特定の記事の読み込み（`article-ingest`）と、記事を指定しないテーマ・最新動向調査（`topic-research`）のどちらからでも、「情報収集・構造化 → 構成・テーマ設計 → 単一HTML実装 → ブラウザ実機検証」までを一貫実行
- **ライト基調の3テーマと必要最小限の表現設計**：`editorial` / `explorable` / `blueprint` の3テーマと、表・図解・アニメーション等の採否を記事の性質に応じて自動選定
- **ビルド不要・完全オフライン動作**：CSS / JS / SVG をすべて1つの `index.html` に内包し、ブラウザで開くだけで閲覧・操作可能
- **日本語組版と品質への配慮**：自然な日本語表現、和文の文節改行、Windows/macOS フォールバックフォント、原語併記ツールチップ、出典のトレーサビリティを規約化

## ディレクトリ構成

```text
LearnForge/
├── AGENTS.md                          # エージェント運用ルール・4段階パイプライン定義
├── docs/
│   ├── DESIGN.md                      # 3テーマのデザイン規約・タイポグラフィ・UI基準
│   ├── LEARNER_PROFILE.md             # 読解・解説の粒度、構成、多言語翻訳・文章品質ルール
│   └── templates/                     # 単一HTMLへインライン展開する基準リファレンス
│       ├── head-meta.html             # <head> 内 <meta>・JSON-LD 構造化メタデータ基準
│       ├── theme-tokens.css           # 3テーマの公式トークン・和文組版・印刷CSS
│       └── tooltip-ui.html            # 専門用語ツールチップ＋ON/OFFトグル基準実装
├── scripts/
│   └── lint-html.mjs                  # 生成HTMLの機械的静的チェックスクリプト（依存ゼロ）
└── .agents/
    └── skills/
        ├── article-ingest/SKILL.md    # 1a. 記事（URL/本文/画像）の取得・構造化メモ抽出 (source.md)
        ├── topic-research/SKILL.md    # 1b. テーマ・最新動向の複数出典リサーチ (source.md)
        ├── concept-architect/SKILL.md # 2. テーマ選定・表現手法と構成の設計 (plan.md)
        ├── html-visual-forge/SKILL.md # 3. 単一ファイル完結HTMLの生成 (index.html)
        ├── html-verify/SKILL.md       # 4. 静的チェック・出典整合性・ブラウザ実機検証ゲート
        └── article-revise/SKILL.md    # 既存記事の差分アップデート・部分改訂
```

## パイプラインの流れ

1. **情報収集・構造化（入力に応じてどちらか1つを実行）**
   - **`article-ingest`**（記事を指定する場合）
     記事の URL・本文テキスト・画像から、出典・TL;DR・主張と根拠・比較情報・専門用語を `articles/YYYY-MM-DD_<slug>/source.md` に構造化抽出します。
   - **`topic-research`**（テーマや最新動向を調べる場合）
     一次情報や複数出典を収集・突合し、調査基準日・出典ID（`[S1]`, `[S2]` 等）・事実と解釈の区別を備えた `articles/YYYY-MM-DD_<slug>/source.md` を作成します。
2. **`concept-architect`**
   `docs/LEARNER_PROFILE.md` と `docs/DESIGN.md` を参照し、ジャンルプロファイル（`tech` / `humanities-social` / `business` / `science` / `practical`）、情報密度モード（`digest` / `standard` / `deep`）、最適なデザインテーマ、図解・アニメーション・UI部品の採否を `plan.md` に設計します。
3. **`html-visual-forge`**
   `plan.md` と `source.md` に基づき、単一完結の `index.html` を生成します。
4. **`html-verify`**
   `node scripts/lint-html.mjs` による機械的な静的チェック、`source.md` との内容・出典整合性チェック、および実際のブラウザ描画による PC/モバイル表示・SVG文字重なり・JSエラー・UI操作検証を行い、問題があれば自己修正します。

## デザインテーマ

| テーマID | 名称 | 向いている記事・テーマタイプ |
| :--- | :--- | :--- |
| `editorial` | エディトリアル・紙面風 | AI活用ノウハウ、ワークフロー運用、考察・比較レビュー、哲学・政治経済の論考、世界情勢レビュー |
| `explorable` | クリーン・インタラクティブ図鑑風 | 新概念の入門、思考プロセス解説、哲学概念や社会制度の段階的理解が必要な内容 |
| `blueprint` | テクニカル・設計図風 | システムアーキテクチャ、API/プロトコル仕様、論文・ベンチマーク、複雑な経済・国際構造の分析 |

## 実行方法の例（Antigravity で使う場合）

1. **リポジトリを取得する**

   ```bash
   git clone <このリポジトリのURL>
   ```

2. **Antigravity のワークスペースとして開く**
   Antigravity で `LearnForge` フォルダをワークスペースとして開きます。リポジトリ直下の `AGENTS.md` と `.agents/skills/` が自動的に読み込まれ、エージェントが LearnForge のパイプラインを使える状態になります。

3. **チャットで記事やテーマを渡して依頼する**
   チャット欄から URL・本文・画像、または調べたいテーマを伝えます。エージェントが入力内容に応じて `article-ingest` または `topic-research` を選び、設計・HTML生成・ブラウザ検証までを自動で実行します。

4. **生成された HTML を開く**
   完了すると `articles/YYYY-MM-DD_<slug>/index.html` が出力されます。ファイルをそのままブラウザで開いて閲覧・操作できます。

> `AGENTS.md` と `.agents/skills/` に対応した他のエージェント環境でも、同様にリポジトリをワークスペースとして開くことで利用できます。

## 使い方のバリエーション

### 1. 特定の記事を指定して HTML 化する（`article-ingest`）

読みたい記事が手元にある場合は、以下のいずれかの形式で渡します（英語などの他言語記事にも対応）。

- **URL を渡す**

  ```text
  この記事をLearnForgeで解説HTMLにしてください: <URL>
  ```

- **本文テキストをそのまま貼り付ける**（ログイン壁・ペイウォールのある記事や手元のメモ等）

  ```text
  以下のテキストをLearnForgeで分かりやすく解説HTMLにしてください。

  <本文テキスト>
  ```

- **画像（スクリーンショット・解説シート・スライド）を渡す**

  ```text
  この画像の内容を読み取って、日本語で解説HTMLにまとめてください。
  ```

### 2. 記事を指定せず、テーマや最新動向を調べて HTML 化する（`topic-research`）

特定の記事 URL がなくても、知りたいテーマや最新トレンドをそのまま依頼できます。エージェントが Web 検索等で一次情報・複数出典を収集・突合し、調査基準日と出典一覧付きの解説 HTML を生成します。

- **最新動向のリサーチ**

  ```text
  AIコーディングエージェントの最新動向（直近半年）を調べて、解説HTMLにまとめてください。
  ```

- **技術・概念の仕組みや比較を整理する**

  ```text
  MCP（Model Context Protocol）の仕組みと導入時のトレードオフを調べて、入門向けの解説HTMLにしてください。
  ```

- **政治経済・世界情勢・一般教養を調べる**

  ```text
  EU AI Act の最新状況と主要プレイヤーの立場を調べて、解説HTMLにまとめてください。
  ```

- **テーマ・密度モード・切り口を指定したい場合**

  ```text
  〇〇のアーキテクチャについて調べて、blueprint テーマ・deep モードで構造図を中心に解説HTMLにしてください。
  ```

  ```text
  この記事を3分で把握できるように digest モードで解説HTMLにしてください: <URL>
  ```

### 3. 既存記事を差分アップデート・部分改訂する（`article-revise`）

生成済みの記事ディレクトリ（`articles/YYYY-MM-DD_<slug>/`）を指定して、ゼロから作り直さずに部分更新できます。

- **最新動向の追記・データ更新**

  ```text
  articles/2026-12-28_nyc-mayor-mamdani-policy-review に直近の動きを追記して更新してください。
  ```

- **テーマ・密度モード・図解の変更**

  ```text
  articles/2026-12-29_history-of-philosophy を digest モードにして、年表の静止図解を中心に再構成してください。
  ```

### 出力ファイル

生成物（`source.md`, `plan.md`, `index.html`）は `articles/YYYY-MM-DD_<slug>/` 配下に出力されます（`articles/` はデフォルトで `.gitignore` 対象です）。

## カスタマイズ

- **解説のトーン・前提レベルを変えたい場合**：`docs/LEARNER_PROFILE.md` を編集してください。
- **配色・フォント・UIルールを変えたい場合**：`docs/DESIGN.md` を編集してください。
