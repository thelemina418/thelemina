# thelemina.dev

The garden of Thelemina. Astro + MDX, deployed on Vercel. Domain language lives in [GLOSSARY.md](GLOSSARY.md); decisions in [docs/adr](docs/adr).

```sh
npm install
npm run dev      # http://127.0.0.1:4321
npm test         # Garden rules (node:test)
npm run check    # types + content schemas
npm run log -- flowsynth "grid pulses now"
npm run log -- flowsynth --state on-ice --waiting "a free weekend"
npm run states   # next Deipnon, and each Work's current State
```

The evening log and the Deipnon run through the `/evening-log` skill (`.claude/skills/evening-log/`), which publishes an approved batch with `npm run evening -- <evening.json>`.

- **Works**: `src/content/works/<id>.md`. The body is the Work's page.
- **Log entries**: `src/content/log/*.md`. A `state:` in an entry changes its Work's State (ADR 0002).
- **Activity**: `src/content/activity/*.json`, written by the daily `Activity` workflow for each Work that lists `repos:` (public `owner/name` repos). Counts and links only, never a Log entry, never a State (ADR 0004). Backfill a day by running the workflow by hand with a date, or locally with `GITHUB_TOKEN=... npm run activity -- --date 2026-12-06`. Its wording lives in `src/lib/activity-wording.ts`.
