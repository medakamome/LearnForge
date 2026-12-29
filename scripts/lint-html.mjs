#!/usr/bin/env node
/**
 * LearnForge HTML Static Linter
 *
 * Usage:
 *   node scripts/lint-html.mjs articles/2026-12-29_history-of-philosophy
 *   node scripts/lint-html.mjs articles/2026-12-29_history-of-philosophy/index.html
 *   node scripts/lint-html.mjs --all
 *   node scripts/lint-html.mjs --all --strict
 *   node scripts/lint-html.mjs --all --json
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ALLOWED_EXTERNAL_STYLE_HOSTS = new Set([
  "fonts.googleapis.com",
  "fonts.gstatic.com"
]);

const ALLOWED_THEMES = new Set(["editorial", "explorable", "blueprint"]);
const ALLOWED_PROFILES = new Set(["tech", "humanities-social", "business", "science", "practical"]);
const ALLOWED_DENSITIES = new Set(["digest", "standard", "deep"]);
const ALLOWED_SOURCE_TYPES = new Set(["article", "topic-research"]);
const ISO_DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const AI_SMELL_PATTERNS = [
  { label: "空疎な結び（「いかがでしたでしょうか」）", regex: /いかがでしたでしょうか/g },
  { label: "空疎な進行予告（「本記事では〜をご紹介します」）", regex: /本記事では[^。\n]{0,40}をご紹介します/g },
  { label: "空疎な導入（「近年、〜発展は目覚ましく」）", regex: /近年、[^。\n]{0,30}発展は目覚ましく/g },
  { label: "比喩動詞（「静かに壊れる」）", regex: /静かに壊れ/g },
  { label: "比喩動詞（「地味に効く」）", regex: /地味に効[くきい]/g },
  { label: "比喩動詞（「時間を溶かす」）", regex: /時間を溶か[すし]/g },
  { label: "比喩動詞（「黙ってスキップ」）", regex: /黙ってスキップ/g }
];

function parseArgs(argv) {
  const opts = { all: false, strict: false, json: false, targets: [] };
  for (const arg of argv) {
    if (arg === "--all") opts.all = true;
    else if (arg === "--strict") opts.strict = true;
    else if (arg === "--json") opts.json = true;
    else if (arg === "-h" || arg === "--help") {
      printUsage();
      process.exit(0);
    } else if (!arg.startsWith("-")) {
      opts.targets.push(arg);
    } else {
      console.error(`Unknown option: ${arg}`);
      printUsage();
      process.exit(2);
    }
  }
  return opts;
}

function printUsage() {
  console.log(`LearnForge HTML Static Linter

Usage:
  node scripts/lint-html.mjs <article-dir-or-index.html> [...]
  node scripts/lint-html.mjs --all [--strict] [--json]

Options:
  --all     Lint all articles/*/index.html in the LearnForge repository
  --strict  Exit with code 1 on warnings as well as errors
  --json    Output machine-readable JSON summary`);
}

function resolveTargets(opts) {
  const files = [];
  if (opts.all) {
    const articlesDir = path.resolve(process.cwd(), "articles");
    if (!fs.existsSync(articlesDir)) {
      return files;
    }
    for (const entry of fs.readdirSync(articlesDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const htmlPath = path.join(articlesDir, entry.name, "index.html");
      if (fs.existsSync(htmlPath)) {
        files.push(htmlPath);
      }
    }
  }

  for (const rawTarget of opts.targets) {
    const resolved = path.resolve(process.cwd(), rawTarget);
    if (!fs.existsSync(resolved)) {
      console.error(`Target not found: ${rawTarget}`);
      process.exit(2);
    }
    const stat = fs.statSync(resolved);
    if (stat.isDirectory()) {
      const htmlPath = path.join(resolved, "index.html");
      if (!fs.existsSync(htmlPath)) {
        console.error(`index.html not found in directory: ${rawTarget}`);
        process.exit(2);
      }
      files.push(htmlPath);
    } else {
      files.push(resolved);
    }
  }

  return [...new Set(files)].sort();
}

function extractBlocks(html, tagName) {
  const regex = new RegExp(`<${tagName}\\b([^>]*)>([\\s\\S]*?)<\\/${tagName}>`, "gi");
  const blocks = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    blocks.push({ attrs: match[1] || "", content: match[2] || "", raw: match[0] });
  }
  return blocks;
}

function stripNonVisibleText(html) {
  return html
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ");
}

function extractAttr(attrs, name) {
  const regex = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = attrs.match(regex);
  if (!m) return null;
  return m[1] ?? m[2] ?? m[3] ?? null;
}

function lintHtmlFile(htmlPath) {
  const html = fs.readFileSync(htmlPath, "utf8");
  const dir = path.dirname(htmlPath);
  const sourcePath = path.join(dir, "source.md");
  const issues = [];

  const addError = (rule, message) => issues.push({ level: "error", rule, message });
  const addWarn = (rule, message) => issues.push({ level: "warn", rule, message });

  // 1. Basic HTML structure
  if (!/<!DOCTYPE\s+html>/i.test(html)) {
    addError("html-doctype", "<!DOCTYPE html> 宣言が見つかりません。");
  }
  if (!/<html\b[^>]*\blang\s*=\s*["']ja["']/i.test(html)) {
    addError("html-lang", '<html lang="ja"> が設定されていません。');
  }
  if (!/<meta\b[^>]*\bcharset\s*=\s*["']?utf-8["']?/i.test(html)) {
    addError("meta-charset", '<meta charset="UTF-8"> が見つかりません。');
  }
  if (!/<meta\b[^>]*\bname\s*=\s*["']viewport["']/i.test(html)) {
    addError("meta-viewport", '<meta name="viewport"> が見つかりません。');
  }
  if (!/<title\b[^>]*>[\s\S]*?\S[\s\S]*?<\/title>/i.test(html)) {
    addError("html-title", "<title> が空または未設定です。");
  }

  // 1b. Structured metadata (<meta> and JSON-LD)
  const metaMap = new Map();
  const metaTagRegex = /<meta\b([^>]*)>/gi;
  let metaMatch;
  while ((metaMatch = metaTagRegex.exec(html)) !== null) {
    const attrs = metaMatch[1];
    const name = (extractAttr(attrs, "name") || "").toLowerCase();
    const content = (extractAttr(attrs, "content") || "").trim();
    if (name) {
      metaMap.set(name, content);
    }
  }

  if (!metaMap.get("description")) {
    addWarn("meta-description-missing", '<meta name="description"> が設定されていません。');
  }
  if (metaMap.has("learnforge:theme") && !ALLOWED_THEMES.has(metaMap.get("learnforge:theme"))) {
    addError("meta-theme-invalid", `learnforge:theme の値が不正です: "${metaMap.get("learnforge:theme")}"（editorial / explorable / blueprint）。`);
  }
  if (metaMap.has("learnforge:profile") && !ALLOWED_PROFILES.has(metaMap.get("learnforge:profile"))) {
    addError("meta-profile-invalid", `learnforge:profile の値が不正です: "${metaMap.get("learnforge:profile")}"（tech / humanities-social / business / science / practical）。`);
  }
  if (metaMap.has("learnforge:density") && !ALLOWED_DENSITIES.has(metaMap.get("learnforge:density"))) {
    addError("meta-density-invalid", `learnforge:density の値が不正です: "${metaMap.get("learnforge:density")}"（digest / standard / deep）。`);
  }
  if (metaMap.has("learnforge:source-type") && !ALLOWED_SOURCE_TYPES.has(metaMap.get("learnforge:source-type"))) {
    addError("meta-source-type-invalid", `learnforge:source-type の値が不正です: "${metaMap.get("learnforge:source-type")}"（article / topic-research）。`);
  }
  if (metaMap.has("learnforge:date") && !ISO_DATE_ONLY.test(metaMap.get("learnforge:date"))) {
    addError("meta-date-invalid", `learnforge:date は YYYY-MM-DD 形式で指定してください: "${metaMap.get("learnforge:date")}"。`);
  }

  // 2. Single-file self-containment (no external JS/CSS dependencies except Google Fonts)
  const scriptBlocks = extractBlocks(html, "script");
  const jsonLdBlocks = [];
  for (const block of scriptBlocks) {
    const src = extractAttr(block.attrs, "src");
    if (src) {
      addError("no-external-script", `外部スクリプト参照は禁止です: ${src}`);
      continue;
    }
    const type = (extractAttr(block.attrs, "type") || "").toLowerCase();
    if (type === "application/ld+json") {
      jsonLdBlocks.push(block.content.trim());
      continue;
    }
    if (type && type !== "text/javascript" && type !== "module") {
      continue;
    }
    const code = block.content.trim();
    if (code) {
      try {
        // Parse-only syntax validation without executing
        new Function(code);
      } catch (err) {
        addError("js-syntax", `インライン <script> に構文エラーがあります: ${err.message}`);
      }
    }
  }

  if (jsonLdBlocks.length === 0) {
    addWarn("meta-jsonld-missing", '構造化メタデータ（<script type="application/ld+json">）が未設定です（docs/templates/head-meta.html 参照）。');
  } else {
    for (const rawJson of jsonLdBlocks) {
      try {
        const data = JSON.parse(rawJson);
        if (!data || typeof data !== "object" || Array.isArray(data)) {
          addError("meta-jsonld-schema", "JSON-LD のルートはオブジェクトである必要があります。");
          continue;
        }
        if (typeof data["@context"] !== "string" || !data["@context"].includes("schema.org")) {
          addError("meta-jsonld-schema", 'JSON-LD の "@context" に "https://schema.org" を指定してください。');
        }
        if (typeof data["@type"] !== "string" || !data["@type"].trim()) {
          addError("meta-jsonld-schema", 'JSON-LD の "@type" が未設定です。');
        }
        if (typeof data.headline !== "string" || !data.headline.trim()) {
          addError("meta-jsonld-schema", 'JSON-LD の "headline" が未設定です。');
        }
        if (typeof data.description !== "string" || !data.description.trim()) {
          addError("meta-jsonld-schema", 'JSON-LD の "description" が未設定です。');
        }
        if (typeof data.datePublished !== "string" || !ISO_DATE_ONLY.test(data.datePublished)) {
          addError("meta-jsonld-schema", 'JSON-LD の "datePublished" は YYYY-MM-DD 形式で指定してください。');
        }
        if (typeof data.articleSection !== "string" || !data.articleSection.trim()) {
          addError("meta-jsonld-schema", 'JSON-LD の "articleSection"（カテゴリ）が未設定です。');
        }
        const validKeywords =
          (Array.isArray(data.keywords) && data.keywords.length > 0 && data.keywords.every((k) => typeof k === "string" && k.trim())) ||
          (typeof data.keywords === "string" && data.keywords.trim().length > 0);
        if (!validKeywords) {
          addError("meta-jsonld-schema", 'JSON-LD の "keywords" に1件以上のタグを指定してください。');
        }
      } catch (err) {
        addError("meta-jsonld-syntax", `JSON-LD の構文エラー: ${err.message}`);
      }
    }
  }

  const linkTagRegex = /<link\b([^>]*)>/gi;
  let linkMatch;
  while ((linkMatch = linkTagRegex.exec(html)) !== null) {
    const attrs = linkMatch[1];
    const rel = (extractAttr(attrs, "rel") || "").toLowerCase();
    const href = extractAttr(attrs, "href") || "";
    if (rel.includes("stylesheet") && /^https?:\/\//i.test(href)) {
      try {
        const host = new URL(href).hostname;
        if (!ALLOWED_EXTERNAL_STYLE_HOSTS.has(host)) {
          addError("no-external-css", `Google Fonts 以外の外部CSS依存は禁止です: ${href}`);
        }
      } catch {
        addError("invalid-link-href", `不正な stylesheet URL です: ${href}`);
      }
    }
  }

  // 3. CSS Typography & Design System checks
  const styleBlocks = extractBlocks(html, "style");
  const allCss = styleBlocks.map((b) => b.content).join("\n");

  if (/text-wrap\s*:\s*balance\b/i.test(allCss)) {
    addError("no-text-wrap-balance", "日本語見出しの単語分断を招く text-wrap: balance は使用禁止です（word-break: auto-phrase を使用）。");
  }

  // Detect standalone "Yu Gothic" without "Medium" or "UI"
  const yuGothicMatches = allCss.match(/["']Yu Gothic["']/gi);
  if (yuGothicMatches && yuGothicMatches.length > 0) {
    addWarn("font-yu-gothic", 'ゴシック体フォールバックに素の "Yu Gothic" が使われています。"BIZ UDPGothic" や "Yu Gothic Medium" を優先してください。');
  }

  if (!/word-break\s*:\s*auto-phrase\b/i.test(allCss)) {
    addWarn("css-auto-phrase", "見出し用の word-break: auto-phrase が指定されていません。");
  }
  if (!/line-break\s*:\s*strict\b/i.test(allCss)) {
    addWarn("css-line-break-strict", "本文用の line-break: strict が指定されていません。");
  }
  if (!/@media\s+print\b/i.test(allCss)) {
    addWarn("css-print", "印刷対応の @media print ルールが見つかりません。");
  }
  if (!/class\s*=\s*["'][^"']*\bkeep-phrase\b/i.test(html)) {
    addWarn("html-keep-phrase", "タイトル等の文節改行用 .keep-phrase が未使用です。");
  }

  // 4. SVG quality checks
  const svgBlocks = extractBlocks(html, "svg");
  let smallSvgTextCount = 0;
  let missingViewBoxCount = 0;

  for (const svg of svgBlocks) {
    const viewBox = extractAttr(svg.attrs, "viewBox");
    const widthVal = parseFloat(extractAttr(svg.attrs, "width") || "");
    const isTinyIcon = !Number.isNaN(widthVal) && widthVal <= 32;

    if (!viewBox && !isTinyIcon) {
      missingViewBoxCount++;
    }

    const textTagRegex = /<text\b([^>]*)>/gi;
    let tMatch;
    while ((tMatch = textTagRegex.exec(svg.content)) !== null) {
      const tAttrs = tMatch[1];
      let fontSize = null;
      const fsAttr = extractAttr(tAttrs, "font-size");
      if (fsAttr) {
        const parsed = parseFloat(fsAttr);
        if (!Number.isNaN(parsed)) fontSize = parsed;
      }
      const styleAttr = extractAttr(tAttrs, "style");
      if (styleAttr) {
        const styleFs = styleAttr.match(/font-size\s*:\s*([0-9.]+)\s*(?:px)?/i);
        if (styleFs) {
          const parsed = parseFloat(styleFs[1]);
          if (!Number.isNaN(parsed)) fontSize = parsed;
        }
      }
      if (fontSize !== null && fontSize < 12) {
        smallSvgTextCount++;
      }
    }
  }

  if (missingViewBoxCount > 0) {
    addError("svg-viewbox", `viewBox 属性が欠けている図解 <svg> が ${missingViewBoxCount} 件あります。`);
  }
  if (smallSvgTextCount > 0) {
    addError("svg-font-size", `SVG 内に font-size が 12px 未満の <text> が ${smallSvgTextCount} 件あります（最小 12px 以上）。`);
  }

  // 5. Tooltip & ON/OFF Toggle consistency
  const termTagRegex = /<([a-z0-9]+)\b([^>]*\bdata-term\s*=\s*(?:"([^"]+)"|'([^']+)')[^>]*)>/gi;
  const usedTerms = new Set();
  let termsWithoutTabindex = 0;
  let termMatch;
  while ((termMatch = termTagRegex.exec(html)) !== null) {
    const attrs = termMatch[2];
    const termKey = termMatch[3] ?? termMatch[4];
    if (termKey) usedTerms.add(termKey);
    if (!/\btabindex\s*=/i.test(attrs)) {
      termsWithoutTabindex++;
    }
  }

  if (usedTerms.size > 0) {
    if (!/tooltips-off/.test(html)) {
      addError("tooltip-toggle-class", "data-term ツールチップを使用していますが、OFF 時の body.tooltips-off 制御が見つかりません。");
    }
    if (!/\baria-pressed\s*=\s*["'](?:true|false)["']/i.test(html)) {
      addError("tooltip-toggle-aria", "data-term ツールチップを使用していますが、aria-pressed 付きの ON/OFF トグルボタンが見つかりません。");
    }
    if (termsWithoutTabindex > 0) {
      addWarn("tooltip-tabindex", `キーボード操作用の tabindex="0" が無い data-term 要素が ${termsWithoutTabindex} 件あります。`);
    }

    // Check TERM_DICT key coverage if TERM_DICT object is present
    const allJs = scriptBlocks.map((b) => b.content).join("\n");
    const dictMatch = allJs.match(/(?:const|let|var)\s+TERM_DICT\s*=\s*\{([\s\S]*?)\n\s*\};/);
    if (dictMatch) {
      const dictBody = dictMatch[1];
      const missingKeys = [];
      for (const key of usedTerms) {
        const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const keyPattern = new RegExp(`(?:["']${escaped}["']|\\b${escaped})\\s*:`);
        if (!keyPattern.test(dictBody)) {
          missingKeys.push(key);
        }
      }
      if (missingKeys.length > 0) {
        addError("tooltip-dict-missing", `HTML の data-term に存在するが TERM_DICT に未定義の用語があります: ${missingKeys.join(", ")}`);
      }
    }
  }

  // 6. Japanese prose quality (AI-smell quick scan)
  const visibleText = stripNonVisibleText(html);
  for (const pattern of AI_SMELL_PATTERNS) {
    const matches = visibleText.match(pattern.regex);
    if (matches && matches.length > 0) {
      addWarn("prose-ai-smell", `${pattern.label} が ${matches.length} 件検出されました。`);
    }
  }

  // 7. Cross-check with source.md (if present in same directory)
  if (fs.existsSync(sourcePath)) {
    const sourceMd = fs.readFileSync(sourcePath, "utf8");

    // Check research base date presence
    const dateMatch = sourceMd.match(/調査基準日\s*[:：]\s*(\d{4}-\d{2}-\d{2})/);
    if (dateMatch) {
      const isoDate = dateMatch[1];
      const [y, m, d] = isoDate.split("-").map((n) => parseInt(n, 10));
      const jpDate = `${y}年${m}月${d}日`;
      const slashDate = `${y}/${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}`;
      if (!visibleText.includes(isoDate) && !visibleText.includes(jpDate) && !visibleText.includes(slashDate)) {
        addWarn("source-date-missing", `source.md の調査基準日（${isoDate}）が HTML 本文中に見当たりません。`);
      }
    }

    // Check external source links
    const sourceUrls = sourceMd.match(/https?:\/\/[^\s)>\]"']+/g) || [];
    const htmlLinks = html.match(/<a\b[^>]*\bhref\s*=\s*["']https?:\/\/[^"']+["']/gi) || [];
    if (sourceUrls.length > 0 && htmlLinks.length === 0) {
      addWarn("source-link-missing", "source.md に出典 URL がありますが、HTML 内に外部出典リンク（<a href=\"http...\">）がありません。");
    }

    // Check [S1], [S2] citation ID consistency
    const sourceDefIds = new Set(
      [...sourceMd.matchAll(/`?\[(S\d+)\]`?/g)].map((m) => m[1])
    );
    const htmlCitationIds = new Set(
      [...visibleText.matchAll(/\[(S\d+)\]/g)].map((m) => m[1])
    );
    if (sourceDefIds.size > 0 && htmlCitationIds.size > 0) {
      const unknownIds = [...htmlCitationIds].filter((id) => !sourceDefIds.has(id));
      if (unknownIds.length > 0) {
        addWarn("citation-id-unknown", `source.md に存在しない出典IDが HTML で参照されています: ${unknownIds.join(", ")}`);
      }
    }
  }

  return {
    file: path.relative(process.cwd(), htmlPath).replace(/\\/g, "/"),
    errors: issues.filter((i) => i.level === "error"),
    warnings: issues.filter((i) => i.level === "warn")
  };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.all && opts.targets.length === 0) {
    printUsage();
    process.exit(2);
  }

  const targets = resolveTargets(opts);
  if (targets.length === 0) {
    console.log("No target index.html files found.");
    process.exit(0);
  }

  const results = targets.map(lintHtmlFile);
  const totalErrors = results.reduce((sum, r) => sum + r.errors.length, 0);
  const totalWarnings = results.reduce((sum, r) => sum + r.warnings.length, 0);

  if (opts.json) {
    console.log(JSON.stringify({ totalFiles: results.length, totalErrors, totalWarnings, results }, null, 2));
  } else {
    for (const r of results) {
      const status = r.errors.length > 0 ? "FAIL" : r.warnings.length > 0 ? "WARN" : "PASS";
      console.log(`[${status}] ${r.file} (errors: ${r.errors.length}, warnings: ${r.warnings.length})`);
      for (const e of r.errors) {
        console.log(`  ERROR [${e.rule}] ${e.message}`);
      }
      for (const w of r.warnings) {
        console.log(`  WARN  [${w.rule}] ${w.message}`);
      }
    }
    console.log(`\nSummary: ${results.length} file(s), ${totalErrors} error(s), ${totalWarnings} warning(s)`);
  }

  if (totalErrors > 0 || (opts.strict && totalWarnings > 0)) {
    process.exit(1);
  }
}

main();
