# CI runs on GitHub's runners by default, and long private jobs on Ubicloud

This decision covers every repo under `thelemina418`. Public repos run CI on GitHub-hosted `ubuntu-latest`, which is free for them, and never use paid runners. Private repos also use `ubuntu-latest` for jobs that take under about ten minutes. Their longer or CPU-heavy jobs run on Ubicloud runners (`ubicloud-standard-2` or `-4`).

Each Ubicloud job gets its runner label from a repo variable with the Ubicloud label as the default, for example `runs-on: ${{ vars.PACE_RUNNER || 'ubicloud-standard-4' }}`. If Ubicloud is down, setting the variable to `ubuntu-latest` moves the job back to GitHub without a commit.

Total CI spend is capped at $20 a month. GitHub's own Actions spending limit stays at $0, so going over the included minutes fails visibly instead of billing.

Agents don't add billed CI fan-out. Without the owner's sign-off in the ticket, an agent may not add or widen a workflow, matrix or trigger that runs on a paid runner. Sweeps and scans run on free runners (a public repo's `ubuntu-latest`) or by hand. Ubicloud's spending limit is the hard stop behind this rule; the rule itself is the first line.

We chose this after mindhive used up the free private minutes in a month. About 60% of that use was its deploy re-running the full test suite on every push to master. The fix was to remove that waste first, then move the jobs that were still long.

## Considered options

- **Blacksmith or Depot.** Their speed and free tiers are attractive, but both only support GitHub organizations. Moving every repo into an organization would mean re-registering lem-reader's self-hosted runners, reconnecting Vercel and rechecking branch protection, all for a few dollars a month. Revisit this if an organization becomes worthwhile for other reasons.
- **Namespace.** It explicitly supports personal accounts and is priced about the same as Ubicloud. It's the fallback if Ubicloud stops accepting a personal account.
- **Self-hosting on the shared Linux dev machine.** It would cost nothing. But that machine also runs agent sessions and lem-reader's reference CI. lem-reader's measurements are invalidated when host load goes above 6, and its migration plan depends on a narrow runner security boundary. Private-repo CI stays off it.
- **Paying GitHub overage.** At $0.006/min it costs more per minute than Ubicloud, and it would also mean lifting the $0 spending limit.

## Consequences

- In the first week, an agent added a pace-grid workflow to mindhive that ran one 1–3 hour job per variant and seed on Ubicloud, again on every config push. It used about 6,000 runner minutes in two days and hit the Ubicloud spending limit. A low per-minute price makes a fan-out look harmless; the fan-out rule above exists because of it.

- GitHub Pro ($4/mo) is part of the budget. It is what allows rulesets on private repos. Without rulesets, a private repo's PR checks are advisory, and the deploy job ends up being the only real gate.
- lem-reader's reference CI (the Mac `lem-reference` runner and the Lemcentre migration) is governed by its own spec and is outside this decision.
