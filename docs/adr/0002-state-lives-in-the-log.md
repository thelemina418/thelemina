# A Work's State is derived from its Log entries

> **Dormant since 2026-12-30.** The site is a simple project page for now, with no Works, States or Log. The code is in the `garden-2026-12` tag, and this decision applies again if they come back.

A Work has no `state` field. Its State is whatever its most recent State-changing Log entry says (a Seed if there is none). Changing a Work's State is a public event, so the change is itself a Log entry: it appears in the log and the RSS feed, carries its own date and (for On ice) its Waiting on note, and the Work's history is exactly its Log. Storing State on the Work as well would allow the two to disagree.
