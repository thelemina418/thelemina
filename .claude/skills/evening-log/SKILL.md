---
name: evening-log
description: Turn what Thelemina shares at the end of the day into Log entries, or walk the Works at the Deipnon. Publishes only what she approves.
disable-model-invocation: true
---

# Evening log

Thelemina pastes or dictates what she wants to share. You sort it into Log entries, show her the drafts, and publish only what she approves. Read `GLOSSARY.md` first and use its words (Work, State, Log entry, Seed, On ice, Waiting on, Deipnon).

Run in **Deipnon mode** when she says "Deipnon" or asks for the monthly review; otherwise run the evening.

## Her words, only hers

Every entry's text is her text. You may **split** it by Work, **tidy** it (typos, spacing, a dangling "and" or "also" at a split point, a name spelled to match its Work), and **move** a sentence to the Work it's about. Rewording, summarising, joining sentences into new ones, or adding a sentence of your own is ghostwriting, and is out of bounds. When a split would need a new sentence to stand on its own, keep her sentences as they are and ask her.

Work only from what she gives you in this session. Never read any vault.

## Evening

1. **Read the Garden.** Run `npm run states` to get each Work's id and current State. A Work's title is in `src/content/works/<id>.md`.
2. **Take her text.** If she hasn't given it yet, ask for it.
3. **Sort it.** Each passage goes to the Work it's about, or becomes a note with no Work. Keep one entry per Work, in the order she wrote it, unless she clearly separates two things.
4. **Spot State moves.** Look for language that moves a Work: "shelving X until…", "X is out", "calling X done", "letting X go". Propose the new State. For On ice, propose a Waiting on note lifted from her words ("until the audio engine settles" → `the audio engine settles`). Ask her about **every** proposed move separately. A State changes only on her yes; "not sure" means no move.
5. **Spot new Works.** For something she makes that isn't a Work yet, keep the text as a note with no Work, mark it *not a Work yet* in the drafts, and ask whether to plant a Seed. On a yes, the title, one-line summary and Medium (`code`, `music`, `writing`, `video`, `art`) all come from her. You propose only the id slug. The note then moves to the new Work.
6. **Show the drafts.** Write them out exactly as they'll be published, one block per entry: Work (or "note"), State move if any, and text. Then any Seeds. Ask her to approve, edit or drop each one. Apply her edits verbatim and show the changed drafts again. This step is done when she has approved the whole set.
7. **Publish.** Write the approved set to the scratchpad as JSON:

   ```json
   {
     "kind": "evening",
     "plant": [{ "id": "moonbook", "title": "Moonbook", "summary": "…", "medium": ["code"] }],
     "drafts": [
       { "work": "flowsynth", "state": "on-ice", "waitingOn": "the audio engine settles", "text": "…" },
       { "text": "A note that belongs to no Work." }
     ]
   }
   ```

   State ids are `seed`, `growing`, `living`, `on-ice`, `fallow`, `finished`. Run `npm run evening -- <file> --dry-run` and fix any problems it reports, asking her if a fix would change her words. Then run `npm run evening -- <file>`, which writes every entry, makes one commit and pushes. Report the commit message and the files written.

## Deipnon mode

The Deipnon is the monthly review at the dark moon. She walks every Work, moves States honestly, and publishes one Log entry about it.

1. Run `npm run states`.
2. Walk the Works one at a time, Growing first and then On ice (check that its Waiting on note is still true). Then Seeds, Living, Fallow and Finished. Name the Work, its State and how long it has been there, and ask whether that's still honest. Record each move she makes, and its Waiting on note, in her words. She may stop the walk early.
3. Ask what she wants to say about the month. Her answer becomes the Deipnon entry, one note with no Work, in her words. If she has nothing to add, publish only the moves. Each move has to be its own State-change entry, because State lives in the log (ADR 0002).
4. Show and approve the drafts as in Evening step 6: one State-change entry per moved Work (its text is whatever she said about it, or empty), then the Deipnon entry.
5. Publish as in Evening step 7 with `"kind": "deipnon"`.

`npm run log` is still the way to publish a single entry, and the GitHub mobile editor is the fallback on her phone.
