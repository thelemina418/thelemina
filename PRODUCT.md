# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Curious wanderers**: people who found one Work (FlowSynth, Lem Reader, a song) and followed it home to see what else grows here.
- **Fellow practitioners**: people in Thelemic and Hekatean circles who recognise the ritual layer without needing it explained.
- **Other makers**: developers, musicians and web artists who follow along through the Log and RSS.

## Product Purpose

thelemina.dev is Thelemina's Garden: everything she makes (code, music, writing, video, web art), tended in public. It succeeds when a visitor can see what is alive in the Garden right now, follow a Work's history through its Log, and come back to see what has changed.

## Positioning

Unfinished work is a legitimate, visible State, not something to hide. Every Work shows where it is in its life (Seed, Growing, Living, On ice, Fallow, Finished), and each change of State is a public, dated Log entry. The site keeps lunar time: its monthly review, the Deipnon, falls at the dark moon.

## Operating Context

- Updated mainly through short Log entries made in the Evening log and at the Deipnon (see GLOSSARY.md).
- Launches at the December Deipnon, 8 Dec 2026.
- Astro + MDX, deployed on Vercel. Content lives in `src/content/works/` and `src/content/log/`.

## Capabilities and Constraints

- A Work's State is derived from its Log entries, never stored on the Work (docs/adr/0002).
- Medium is a facet for filtering, never the site's primary structure.
- RSS feed of the Log.
- Vocabulary is fixed by GLOSSARY.md: Garden, Work, State, Log entry, Deipnon. Avoid "portfolio", "project", "post" and "status".

## Brand Commitments

- Everything is signed **Thelemina** (she/her). No legal name, personal email or the origin of the name appears anywhere (docs/adr/0001).
- The about page, Log entries and essays are in her own words. Design and agents never ghostwrite her voice or add copy she didn't write.
- The visual identity decisions are recorded on issue #3 (comment 7381359690).

## Evidence on Hand

- Works: Lem Reader (Living), FlowSynth (Growing), thelemina.dev itself.
- Three Log entries dated 2026-11-23.
- The about page is empty until she writes it. Do not fill it.
- No testimonials, press or metrics. Do not invent any.

## Product Principles

1. Honesty over polish: a Work's real State is always visible, including Fallow and On ice.
2. The Log is the heartbeat: the smallest unit of publishing is the default way the site changes.
3. Her voice, unedited: structure and design serve her words and never stand in for them.
4. Lunar time is real time: the site keeps the dark moon, and quietly shows it.

## Accessibility & Inclusion

WCAG 2.2 AA. Motion respects `prefers-reduced-motion`. Sound is never autoplayed.
