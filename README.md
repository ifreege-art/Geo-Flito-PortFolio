# Illustrator Portfolio — Phase 1 visual prototypes

```bash
npm install
npm run dev      # http://localhost:4321/
```

- `/` — chooser, `/preview/a/*` — Design A, `/preview/b/*` — Design B (HOME / works / illustration / about)
- Works data: `src/content/works/*.json` (one file = one work / carousel). Schema: `src/content.config.ts`
- Swap placeholders: put real files in `public/` and edit the `src` paths in the JSON. Placeholders: `npm run placeholders`
- Site name / profile / SNS: `src/lib/site.ts`

## Windows での起動手順（コマンドプロンプト）
1. 一度だけ: Node.js（22.23.4 以上）と Git をインストールする
2. エクスプローラーでこのフォルダ（`package.json` がある場所）を開き、アドレスバーに `cmd` と入力して Enter → そのフォルダでコマンドプロンプトが開く
3. 初回のみ `npm install`
4. `npm run dev` を実行し、ブラウザで http://localhost:4321/ を開く
5. 止めるときはコマンドプロンプトで Ctrl + C
6. 最新の変更を取り込むときは `git pull` → 必要なら `npm install` → `npm run dev`
