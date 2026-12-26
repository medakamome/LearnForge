# Design System & Theme Guidelines（デザイン・図解規約）

LearnForgeでは **ライト基調の3つのデザインテーマ** を用意し、記事の内容・性質に応じて最適なテーマを選択する（ダークテーマは原則使用しない）。

---

## 1. テーマ選定マトリクス

`concept-architect` は記事の性質を分析し、以下の基準で1つのテーマを選ぶ（ユーザーが明示指定した場合はそれを優先する）。

| テーマID | 名称 | 最適な記事タイプ | 特徴 |
| :--- | :--- | :--- | :--- |
| **`editorial`** | エディトリアル・紙面風（Field Notes） | AI活用ノウハウ、ワークフロー運用、思想・考察、比較レビュー、長文の読み物 | 温かみのある紙色背景、明朝見出し＋サンセリフ本文。長文でも疲れにくく、比較表と要点コールアウトが映える。 |
| **`explorable`** | クリーン・インタラクティブ図鑑風 | 新概念・仕組みの入門、思考プロセスの解説、段階的理解が必要な記事 | 純白背景＋広めの余白。タブ切替、ホバーツールチップ、開閉アコーディオンなど「触って理解する」UIが主役。 |
| **`blueprint`** | テクニカル・設計図風（Schematic） | アーキテクチャ設計、プロトコル/API仕様（MCP等）、パイプライン、論文・ベンチマーク詳細 | 淡い方眼グリッド＋精密な線画構造。番号付きピン解説、仕様表、JSON/ログ構造インスペクタに強い。 |

---

## 2. 各テーマのカラートークンとタイポグラフィ

### A. `editorial`（エディトリアル・紙面風）
- **背景**：`#FAF8F5`（紙面）、カード背景 `#FFFFFF`、強調面 `#F3EDE2`
- **文字**：本文 `#1F1D1A`、補助 `#57534E`、ミュート `#78716C`
- **ボーダー**：`#E5DFD5` / `#D6CFC2`
- **アクセント**：主アクセント `#C85A32`（テラコッタ）、副アクセント `#2E6F40`（セージグリーン）
- **フォント**：
  - 見出し：`"Shippori Mincho", "BIZ UDPMincho", "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif`（`font-feature-settings: "palt" 1;` + `word-break: auto-phrase;`）
  - 本文：`"Noto Sans JP", "BIZ UDPGothic", "Hiragino Kaku Gothic ProN", "Yu Gothic Medium", "Meiryo", system-ui, sans-serif`
  - コード：`"JetBrains Mono", "Cascadia Mono", Consolas, "BIZ UDGothic", ui-monospace, monospace`

### B. `explorable`（クリーン・インタラクティブ図鑑風）
- **背景**：`#FFFFFF`（純白）、カード面 `#F7F7F8`、枠線 `#E4E4E7`
- **文字**：本文 `#18181B`、補助 `#52525B`、ミュート `#71717A`
- **アクセント**：主アクセント `#4F46E5`（インディゴ）、ハイライト `#EEF2FF`、成功/チェック `#10B981`、注意 `#F59E0B`
- **フォント**：見出し・本文ともクリーンなサンセリフ（`"Noto Sans JP", "BIZ UDPGothic", "Hiragino Kaku Gothic ProN", "Yu Gothic Medium", "Meiryo", system-ui, sans-serif`）

### C. `blueprint`（テクニカル・設計図風）
- **背景**：`#F3F6FA` ＋ 24px間隔の淡い方眼グリッド（`rgba(37, 99, 235, 0.07)`）、カード面 `#FFFFFF`
- **文字**：本文 `#0F172A`（ダークネイビー）、補助 `#334155`、ミュート `#475569`
- **ボーダー**：`#94A3B8`（主枠線）、`#E2E8F0`（内部区切り）
- **アクセント**：主アクセント `#2563EB`（コバルトブルー）、番号ピン・注目 `#EA580C`（シグナルオレンジ）
- **コード/ログ枠**：暗色インスペクタ `#0F172A`（文字 `#E2E8F0`）を部分的に使用可
- **フォント**：見出し・本文は端正なサンセリフ（`"Noto Sans JP", "BIZ UDPGothic", ...`）、仕様番号・ラベル・表キーには等幅（`"JetBrains Mono", "Cascadia Mono", Consolas, "BIZ UDGothic", monospace`）を積極活用

---

## 3. 共通インタラクティブ部品とアニメーション規約

どのテーマを選んだ場合でも、理解を助けるために以下の部品を適切に組み込む。

1. **ステップ再生付きSVGアニメーション図解**
   - 処理フロー、ループ、データ移動、状態遷移はインラインSVGで描く。
   - 破線の移動（`stroke-dasharray` + `stroke-dashoffset`）やアクティブノードの強調で流れを視覚化する。
   - 「戻る / 自動再生（停止） / 次へ」またはノード直接クリックで、自分のペースで手順を追えるようにする。
2. **専門用語ホバーツールチップ**
   - 記事の鍵となる専門用語・英語概念には、ホバーまたはフォーカスで「原語＋簡潔な解説」が浮かぶツールチップを付ける。
3. **比較表・Before/After切替**
   - 従来手法との違いや複数オプションの比較は、文章ではなくテーブルまたは切替カードで整理する。
4. **詳細アコーディオン（`<details>`）**
   - 補足説明、エッジケース、実装の細かいコード例は折りたたんでおき、本文の見通しを良く保つ。

---

## 4. 日本語タイポグラフィ＆Webフォント規約
- **プログレッシブ Webフォント読み込み**：オンライン時は Google Fonts（`Shippori Mincho` 600/700、`Noto Sans JP` 400/500/600/700、`JetBrains Mono` 400/600/700、`display=swap`）を読み込み、オフライン時は即座に OS 標準の上質フォント（Windows: `BIZ UDPMincho` / `BIZ UDPGothic` / `Cascadia Mono`、macOS: `Hiragino` 系）へフォールバックさせる。
- **Windows の `Yu Gothic` 細字・`MS ゴシック` 滲み対策**：
  - ゴシック体のフォールバックに素の `"Yu Gothic"` 単独を使わず、`"BIZ UDPGothic"` や `"Yu Gothic Medium"` を優先する。
  - 日本語が混ざるラベルや見出しに等幅フォント（`--font-mono`）を当てない（英数字バッジのみ等幅にし、日本語部分は `--font-sans` にする）。
- **和文の文節改行と組版ルール**：
  - 見出し（`h1`〜`h3`）・副題・リード文には `word-break: auto-phrase;` と `overflow-wrap: break-word;` を適用し、単語の途中（「最｜新」など）で不自然に折り返さないようにする（日本語見出しで `text-wrap: balance;` は単語分断を招くため使用しない）。
  - 記事タイトル（`h1`）や副題など最重要の見出しは、意味の塊ごとに `<span class="keep-phrase">`（`display: inline-block;`）＋ `<wbr>` で区切り、全ブラウザ・全画面幅で文節の切れ目でのみ改行されるようにする。
  - 見出しには `font-feature-settings: "palt" 1;`（約物詰め）、本文には `text-autospace: normal;`（和欧間の自動アキ）・`line-height: 1.85` 前後・`line-break: strict;` を適用する。

## 5. 技術・品質制約
- **1ファイル完結**：CSSとJSはすべて単一の `index.html` 内にインライン記述する（外部CSS/JSフレームワークに依存せず、Webフォントが取得できないオフライン環境でもレイアウト・視認性が100%保たれること）。
- **レスポンシブ対応**：PC（1280px幅）とモバイル（375px幅）の両方で横スクロール崩れが起きないようにする。幅広のSVGや表は `overflow-x: auto` コンテナで包む。
- **SVGの可読性**：SVG内の `<text>` は最小 `12px` 以上とし、ノード枠と文字が重ならない十分な余白を確保する。
- **印刷配慮**：`@media print` で不要な再生ボタンを隠し、紙面としても読みやすく整える。
