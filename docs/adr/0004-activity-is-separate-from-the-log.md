# Activity is kept apart from the Log, and states facts without quoting

> **Dormant since 2026-12-30.** The site is a simple project page for now, with no Works, States or Log. The code is in the `garden-2026-12` tag, and this decision applies again if they come back.

The Garden shows **Activity**: an automated, daily record of what happened in the repos a Work names. Activity is never a Log entry. It is stored in its own collection, shown only on its Work's page in a section of its own, labelled "Automated" on every row, and kept out of `/log` and the RSS feed. It never changes a State (ADR 0002). Any State a Work's Activity might suggest is shown only to Thelemina, as input to the Evening log or the Deipnon, and never on the site.

Activity gives counts and links ("4 commits, 1 merged PR"), plus release version tags, and never quotes commit messages, PR titles or release notes. Most of that text is written by agents under Thelemina's name, so quoting it would publish words she didn't write.

A Work opts in by listing its repos explicitly. Only public repos are read. Commits that only touch `src/content/`, the Activity job's own commits, and bot commits don't count. A daily GitHub Action in this repo gathers Activity a little after midnight Central, writes at most one record per Work per day, and commits only when there is something new.

## Considered options

- **Activity as a kind of Log entry.** Rejected. Log entries are Thelemina's voice, and a Work's State is derived from them, so automated entries in the Log would blur both.
- **Fetching at build time instead of committing.** Rejected. GitHub's events API only goes back about 90 days, so older Activity would disappear and builds couldn't be reproduced.
- **A webhook.** Rejected. It needs a server, and same-minute freshness has no value here.
- **Private repos via opt-in, showing counts only.** Deferred. It would need a token that can read private repos stored in this public repo's Actions secrets. Revisit it as its own decision.
