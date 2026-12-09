# Illustrator Portfolio — Phase 1 visual prototypes

```bash
npm install
npm run dev      # http://localhost:4321/
```

- `/` — chooser, `/preview/a/*` — Design A, `/preview/b/*` — Design B (HOME / works / illustration / about)
- Works data: `src/content/works/*.json` (one file = one work / carousel). Schema: `src/content.config.ts`
- Swap placeholders: put real files in `public/` and edit the `src` paths in the JSON. Placeholders: `npm run placeholders`
- Site name / profile / SNS: `src/lib/site.ts`
