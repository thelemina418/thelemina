# thelemina.dev

A simple page for Thelemina's projects. Astro, deployed on Vercel. Domain language lives in [GLOSSARY.md](GLOSSARY.md); decisions in [docs/adr](docs/adr).

```sh
npm install
npm run dev      # http://127.0.0.1:4321
npm run check    # types
npm run build
```

Everything on the page is in `src/pages/index.astro`. To add a project, add it to `projects` and put its screenshot in `src/assets/`.

The earlier garden version (Works, States, Log, Activity) is kept in the `garden-2026-12` tag. Its old URLs redirect home in `vercel.json`.
