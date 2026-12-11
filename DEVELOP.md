# 図面チェッカーの編集とビルド

- 編集するのは **src/index.src.html**（JSXのまま書かれた元ファイル）です。
- 公開される **index.html** は自動生成ファイルです。直接編集しないでください。
- 生成手順:
  1. `npm install`（初回のみ。@babel/standalone 7.26.9 が入ります）
  2. `npm run build` → index.html を生成
  3. `npm run check` → index.html が元ファイルから生成した内容と一致するか確認
- 元ファイルと index.html は必ず同じコミットで更新してください。

以前は index.html の中の `<script type="text/babel">` を開くたびにブラウザで変換していたため、
起動に数秒かかっていました（Babel本体 約3MB の読込＋約23万字の変換）。今はこの変換を事前に済ませています。
