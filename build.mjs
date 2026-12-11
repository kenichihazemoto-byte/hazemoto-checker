// 図面チェッカーのビルド: src/index.src.html（JSXのまま編集する元ファイル）→ index.html（公開用）
// ブラウザでBabelを動かさずに済むよう、<script type="text/babel"> をここで事前にJSへ変換する。
// 使い方: npm install（初回のみ） → npm run build    ／ 生成物が元ファイルと一致するか確認: npm run check
import fs from "fs";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const Babel = require("@babel/standalone");

const SRC = new URL("./src/index.src.html", import.meta.url);
const OUT = new URL("./index.html", import.meta.url);
const BABEL_CDN = /<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/babel-standalone\/[^"]+"><\/script>\n?/;
const BABEL_BLOCK = /<script type="text\/babel">([\s\S]*?)<\/script>/;

export function build(src) {
  if (!BABEL_CDN.test(src)) throw new Error("Babel CDN の script タグが見つかりません");
  const m = src.match(BABEL_BLOCK);
  if (!m) throw new Error('<script type="text/babel"> が見つかりません');
  if (src.match(new RegExp(BABEL_BLOCK.source, "g")).length !== 1) throw new Error("text/babel のブロックは1つだけにしてください");
  // 以前はブラウザ内Babel（presets: react + env）で変換していた。env の出力は "use strict" 付きだったので、
  // 同じ strict モードで動くよう先頭に付ける。構文はそのまま（現行ブラウザはES2020を直接実行できる）。
  const js = Babel.transform(m[1], { presets: [["react", { runtime: "classic" }]], sourceType: "script", comments: true, retainLines: true }).code;
  const banner = "<!-- 自動生成ファイル（編集しないでください）。元ファイル: src/index.src.html → npm run build で生成 -->";
  let out = src.replace(BABEL_CDN, "");
  out = out.replace(BABEL_BLOCK, () => "<script>\n\"use strict\";\n" + js.replace(/<\/script/gi, "<\\/script") + "\n</script>");
  if (!out.startsWith("<!DOCTYPE html>")) throw new Error("先頭が <!DOCTYPE html> ではありません");
  // DOCTYPEより前にコメントを置くと互換モードになるため、DOCTYPEの直後に入れる
  return out.replace("<!DOCTYPE html>", "<!DOCTYPE html>" + banner);
}

const html = build(fs.readFileSync(SRC, "utf8"));
if (process.argv.includes("--check")) {
  const cur = fs.readFileSync(OUT, "utf8");
  if (cur !== html) { console.error("index.html が src/index.src.html から生成した内容と一致しません。npm run build を実行してください"); process.exit(1); }
  console.log("OK: index.html は最新のビルドです");
} else {
  fs.writeFileSync(OUT, html);
  console.log("index.html を生成しました（" + Buffer.byteLength(html) + " バイト）");
}
