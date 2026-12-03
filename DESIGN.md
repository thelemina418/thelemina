---
name: Thelemina
description: The garden of Thelemina, kept by torchlight at the crossroads.
colors:
  night: "#0e0b12"
  night-dark-moon: "#08060b"
  night-full-moon: "#15131b"
  bone: "#ece5e3"
  ash: "#a39aa6"
  smoke: "#857c8a"
  hairline: "#2a2330"
  torch-amber: "#e3a95c"
  spark: "#ffd59a"
  dark-moon-violet: "#a497e0"
  frost: "#93b4c6"
  glow: "rgba(227, 169, 92, 0.1)"
  flame: "rgba(227, 169, 92, 0.6)"
  paper: "#f3ece0"
  paper-dark-moon: "#ebe3d4"
  paper-full-moon: "#f9f5ec"
  iron-gall: "#2a2027"
  paper-ash: "#5e5560"
  paper-smoke: "#695f6a"
  paper-hairline: "#dcd1c0"
  candle-amber: "#8a4f0c"
  candle-spark: "#b8700f"
  paper-violet: "#5b4aa8"
  paper-frost: "#3a6175"
  candle-glow: "rgba(255, 250, 238, 0.85)"
typography:
  display-threshold:
    fontFamily: "'Instrument Serif', 'Iowan Old Style', Georgia, serif"
    fontSize: "clamp(3.5rem, 13vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.01em"
  display:
    fontFamily: "'Instrument Serif', 'Iowan Old Style', Georgia, serif"
    fontSize: "clamp(2.75rem, 7vw, 4rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0"
  road:
    fontFamily: "'Instrument Serif', 'Iowan Old Style', Georgia, serif"
    fontSize: "2.125rem"
    fontWeight: 400
    lineHeight: 1
  headline:
    fontFamily: "'Instrument Serif', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.1
  title:
    fontFamily: "'Instrument Serif', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.1
  nav:
    fontFamily: "'Instrument Serif', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1
  lede:
    fontFamily: "'Newsreader', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "'Newsreader', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
    fontFeature: "'onum'"
  data:
    fontFamily: "'IBM Plex Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.02em"
rounded:
  none: "0"
  focus: "2px"
spacing:
  hair: "0.25rem"
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  gutter: "1.25rem"
  lg: "1.5rem"
  xl: "2.5rem"
  section: "4rem"
  threshold: "5rem"
  measure: "40rem"
components:
  site-nav-link:
    textColor: "{colors.ash}"
    typography: "{typography.nav}"
  site-nav-link-hover:
    textColor: "{colors.torch-amber}"
  site-nav-link-current:
    textColor: "{colors.bone}"
  road-link:
    textColor: "{colors.bone}"
    typography: "{typography.road}"
  road-link-hover:
    textColor: "{colors.torch-amber}"
  work-row:
    textColor: "{colors.bone}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "1rem 0"
  state-tended:
    textColor: "{colors.torch-amber}"
    typography: "{typography.data}"
  state-on-ice:
    textColor: "{colors.frost}"
    typography: "{typography.data}"
  state-fallow:
    textColor: "{colors.ash}"
    typography: "{typography.data}"
  state-finished:
    textColor: "{colors.dark-moon-violet}"
    typography: "{typography.data}"
  log-entry:
    textColor: "{colors.bone}"
    typography: "{typography.body}"
    padding: "0.75rem 0"
  onward-link:
    textColor: "{colors.torch-amber}"
  lunar-line:
    textColor: "{colors.ash}"
    typography: "{typography.data}"
---

# Design System: Thelemina

## Overview

**Creative North Star: "The Crossroads at the Dark Moon"**

A warm violet-black night, lit by one torch. Everything that is alive in the Garden holds a little of that light; everything set down holds less. The page is a column of words on darkness, not a set of boxes: hairline rules divide, nothing is carded, nothing floats. Light falls off from the centre top of the page the way torchlight falls off across stone, and the brightest things on any screen are the sigil, a tended Work's State, and the link you are about to take.

The type is a book, not an interface. Instrument Serif carries every name and heading at a single weight; Newsreader carries reading text with old-style figures; IBM Plex Mono appears only where the site is reporting a fact (a date, a State, a Medium, the moon). The home page is a threshold: the sigil, the name, and three roads out (Garden, Log, About) drawn as a forking path, refusing the hero-bio-card-grid portfolio template.

The site keeps lunar time visibly. The ground darkens at the dark moon and silvers at the full, set by the footer's lunar script on `<html data-moon>`. Dark is the primary world; light mode is a secondary, candlelit page on warm paper where the glow is lighter than the paper rather than coloured.

**Key Characteristics:**
- One lit colour (amber torchlight), meaning lit or tended.
- Hairline rules, square corners, no cards, no elevation shadows.
- Glow is emitted light (radial torch on the ground, drop-shadow on lit marks), never a lift.
- Serif for words, mono for data and small UI labels.
- The ground shifts with the moon: darker at the Deipnon, silvered at the full.

## Colors

A near-monochrome night of warm violet-greys, with one warm light source and two rare cool notes.

### Primary
- **Torch Amber** (`torch-amber`; light: `candle-amber`): the only lit colour. Links, the sigil stroke, tended States (Growing, Living, Seed), the lunar line's next event, focus rings, selection, caret, the active nav underline. It means lit or tended; it is never decoration.
- **Spark** (`spark`; light: `candle-spark`): the hottest point of the flame. Only the sigil's centre and the Seed dot. Graphical only, never text.

### Secondary
- **Dark-Moon Violet** (`dark-moon-violet`; light: `paper-violet`): rare. Only the Finished State and visited links.

### Tertiary
- **Frost** (`frost`; light: `paper-frost`): the On ice State and "waiting on" notes. Nothing else.

### Neutral
- **Night** (`night`; light: `paper`): the ground. Moon variants: `night-dark-moon` / `paper-dark-moon` at the Deipnon, `night-full-moon` / `paper-full-moon` at the full moon.
- **Bone** (`bone`; light: `iron-gall`): headings, names, Work titles, primary text.
- **Ash** (`ash`; light: `paper-ash`): summaries, ledes, nav at rest, road glosses, Fallow.
- **Smoke** (`smoke`; light: `paper-smoke`): dates, Media, footer links, "since" stamps. Held at 4.5:1 or better on every moon ground.
- **Hairline** (`hairline`; light: `paper-hairline`): every rule and divider, the scrollbar track.
- **Glow / Flame** (`glow`, `flame`; light: `candle-glow`): translucent light, not surfaces. Glow pools behind the page top and a targeted Log entry; flame is the halo on the sigil and State lights.

### Named Rules
**The One Torch Rule.** Amber is the only lit colour and means lit or tended. If a mark is amber, it is either a way forward or something alive. No second warm accent, no amber for ornament.

**The Rare Violet Rule.** Violet appears only on the Finished State and visited links. It is the colour of a road already walked.

**The Moon Ground Rule.** The ground is set by `data-moon` on `<html>`: `new` darkens it and dims the glow, `full` lifts it and silvers the glow. Components never hard-code the ground; they read `--bg` and `--glow`.

**The Candle Rule.** Light mode is secondary: a candlelit page of warm paper and iron-gall ink. The glow is lighter than the paper (`candle-glow`), never an amber tint over it, and the amber darkens to `candle-amber` to stay legible as ink.

## Typography

**Display Font:** Instrument Serif (with Iowan Old Style, Georgia, serif)
**Body Font:** Newsreader, variable 400 to 600 (with Iowan Old Style, Georgia, serif)
**Label/Mono Font:** IBM Plex Mono 400 and 500 (with ui-monospace, monospace)

All three are self-hosted woff2 under `/fonts/`, Latin and Latin Extended subsets, `font-display: swap`. No third-party font requests.

**Character:** A tall, narrow display serif at a single weight against a warm reading serif with old-style figures: a hand-kept book. The mono is the ledger in the margin.

### Hierarchy
- **Threshold name** (400, `clamp(3.5rem, 13vw, 6rem)`, 0.9, -0.01em): "Thelemina" under the sigil on the home page only.
- **Display** (400, `clamp(2.75rem, 7vw, 4rem)`, 1.1): page titles (Garden, a Work's name).
- **Road** (400, 2.125rem, 1): the three crossroads links on home.
- **Headline** (400, 1.75rem, 1.1): section heads ("In the garden", "Recently", State groups).
- **Title** (400, 1.5rem, 1.1): Work names in Work rows.
- **Nav** (400, 1.25rem to 1.375rem, 1): header name and site nav.
- **Lede** (Newsreader 400, 1.25rem, 1.5): a Work's summary on its page, in Ash.
- **Body** (Newsreader 400, 1.0625rem, 1.65, old-style numerals): all reading text, within a 40rem measure. `text-wrap: pretty`.
- **Data** (Plex Mono 400, 0.75rem, 1.5, 0.02em; 500 for the lunar line's next event): dates, States, Media, lunar time. States are lowercase with 0.06em tracking.

Headings use `text-wrap: balance` and never go bold.

### Named Rules
**The Mono Is Data Rule.** IBM Plex Mono is for data and small UI labels: dates, States, Media, lunar time, the road glosses, onward links and footer links (it replaces the system sans). Anything a visitor reads as language (names, headings, Work titles, summaries, prose) is serif.

**The One Weight Rule.** Instrument Serif is used at 400 only. Hierarchy comes from size and colour, never weight.

## Layout

A single centred reading column (`measure`, 40rem) with a 1.25rem side gutter. Content stacks vertically; there is no multi-column page grid. The one exception is the home threshold, where the trivium and the three roads spread past the column to `min(640px, 100vw - 2.5rem)`, because roads leave the path.

Rhythm: sections open 4rem below the previous one (5rem for the first section after the threshold); headings sit 0.5rem above their content; list rows breathe 0.75rem (Log) to 1rem (Works) top and bottom. Work rows are a two-column grid (title and summary left, State and Medium right-aligned); Log entries a 8.5rem date column plus text. Both collapse to one column below 30rem. The home roads collapse to a single stack and the trivium drawing is removed below 34rem.

The header is a flex row: sigil and name left, nav right, wrapping on narrow screens. On the home page the header steps aside entirely, because the crossroads is the navigation. The footer is a hairline-topped mono row: lunar line left, RSS and Source right.

## Elevation & Depth

Flat. No surface is raised, cast, or layered; there are no box-shadows anywhere. Depth is light, not elevation: a radial pool of `glow` (60% by 26rem ellipse at 50% 7rem) sits on the page ground behind the top of every page, and lit marks (the sigil, State lights) carry a small `drop-shadow` halo in `flame` as emitted light. A targeted Log entry is lit by a horizontal glow gradient fading right.

### Shadow Vocabulary
- **Torch pool** (`radial-gradient(ellipse 60% 26rem at 50% 7rem, var(--glow), transparent 70%)` on `body`): the light source of every page.
- **Flame halo** (`filter: drop-shadow(0 0 3px var(--flame))`; 4px on the spark): sigil stroke and spark.
- **State light** (`filter: drop-shadow(0 0 3px color-mix(in srgb, var(--c) 70%, transparent))`): State dots. Fallow carries none and drops to 0.6 opacity: embers.

### Named Rules
**The Light Not Lift Rule.** Glow is something a lit thing gives off, never a shadow that lifts a box. If a halo would be read as elevation, remove it.

## Shapes

Square and open. No radius on anything except the 2px softening of the focus outline. Division is a 1px hairline rule (`hairline`), above each row and below the last. Underlines are 1px with a 0.22em offset. The sigil is a single round-capped, round-joined stroke (the invoking hexagram of Sol, traced from the centre); the trivium is three hairline curves forking from one point, stroked in a gradient from amber to hairline as the roads leave the torch.

## Components

### Navigation
- **Header:** the small sigil (26px, open) beside "Thelemina" in Instrument Serif 1.375rem in Bone, hover Amber. Nav links in Instrument Serif 1.25rem, Ash at rest, Amber on hover; the current page is Bone with a 1px Amber underline 2px below.
- **Crossroads (home only):** three road links in Instrument Serif 2.125rem, Bone, each with a one-line gloss beneath in Ash in mono. Hover turns the link Amber and draws a 1px Amber underline, easing over 0.3s.

### Work row
A list row, not a card. Title in Instrument Serif 1.5rem (Bone, hover Amber), summary in Ash below, State badge and Medium right-aligned in the second column. Hairline above each row, and below the last. Fallow Works dim their title to Ash: set down, not gone, still fully legible.

### State badge (signature)
A State reads by how much light it holds: an 8px dot plus a lowercase mono label in the State's colour.
- **Seed:** a small filled dot in Spark.
- **Growing:** a lit ring in Amber.
- **Living:** a steady filled flame in Amber.
- **On ice:** a ring in Frost.
- **Fallow:** a filled dot in Ash, no halo, 0.6 opacity.
- **Finished:** a filled dot in Violet.
Optional "since" date in Smoke; "waiting on" notes in Frost on their own line.

### Log entry
A hairline-topped row: mono date (Smoke, links to its own anchor, hover Amber) in an 8.5rem column, then the Work name in Bone, the State change as "→ state" in mono Amber, and the entry text in body serif. The `:target` entry is lit by a glow gradient.

### Onward link
A quiet link at the end of a list ("every Work", "the whole log"): Amber, no underline, a 1px Amber border-bottom at 40% opacity, full on hover in Bone. Stays Amber when visited. Set in mono, like the footer's RSS and Source links and a Work's "Open it" and "Source" links.

### Sigil (signature)
Thelemina's mark, the invoking hexagram of Sol drawn as one stroke from the centre. Open (the last line stops short of the centre, leaving room for the Spark) in the header and on home (112px); closed with no spark at favicon size, on a Night tile with a 24/128 corner. The stroke weight scales up at small sizes so the gap and spark stay legible.

### Lunar line
The footer's data line: current phase in Ash, then the next event (the Deipnon, the full moon) in mono 500 Amber. Brought up to the visitor's own night by script.

### Motion (not yet built: a Seed Work)
Motion lives only at the home threshold. Under `prefers-reduced-motion` it is one still frame. Sound is opt-in and never autoplays, and it reacts to Thelemina's own music, never a visitor's microphone. Elsewhere, motion is limited to 0.3s colour and underline transitions on `cubic-bezier(0.16, 1, 0.3, 1)`, all zeroed under reduced motion.

## Do's and Don'ts

### Do:
- **Do** use Amber only for what is lit or tended: links, the sigil, live States, the next lunar event, focus.
- **Do** keep Violet for the Finished State and visited links only.
- **Do** set Plex Mono only on data: dates, States, Media, lunar time.
- **Do** divide with 1px hairline rules and leave everything else open on the ground.
- **Do** read `--bg` and `--glow` so every component follows the moon nights.
- **Do** show the sigil open in the header and large on home, closed at favicon size.
- **Do** give every Medium the same single Work page.
- **Do** keep light mode a candlelit page: warm paper, iron-gall ink, a glow lighter than the paper.
- **Do** keep any threshold motion to one still frame under `prefers-reduced-motion`, with sound opt-in.

### Don't:
- **Don't** add a second lit colour or use Amber as ornament.
- **Don't** use the sigil as a background, watermark, or pattern. It appears only in the favicon, the header, and large on home.
- **Don't** use moon icons (or any glyph icons) for States. States are lights.
- **Don't** build per-Medium Work page templates.
- **Don't** use cards, rounded containers, or box-shadows.
- **Don't** bold Instrument Serif or set prose, names or headings in mono.
- **Don't** autoplay sound, or listen to a visitor's microphone.
- **Don't** put motion anywhere but the home threshold.
- **Don't** build the portfolio template: a hero, a bio and a project-card grid.
