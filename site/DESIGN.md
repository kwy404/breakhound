# breakhound site: design note

## Direction: the courtroom sketch pad

Every bug is put on trial. The page is the pad of a courtroom sketch artist:
charcoal and pastel on toned paper, drawn fast, with the confident wobble of a
hand that has to finish before the witness leaves the stand. Sniff, the
bloodhound, is the expert witness. He sits in the witness box with his
magnifier while the library stands accused.

- The paste and see demo is a cross examination: two witnesses (the old and
  the new version) answer the same questions, and the court reporter writes
  down every answer that does not match.
- The recorded terminal run is the court reporter's transcript.
- The eight oracles are the eight counts of the indictment. Each real finding
  is entered as a numbered exhibit with a string tied evidence tag.
- The evidence board is the wall of precedents: merged pull requests that
  became the law the oracles apply.
- The CI section is the clerk's docket. The verdict is struck with a gavel.
- Dark mode is the same courtroom after hours: chalk on black pastel paper
  under one warm lamp.

## Type

- Display: Libre Caslon Display. A high contrast transitional face that
  reads like the title page of a law report. Used large, tight, never bold.
- Text: Public Sans. A plain, sturdy grotesk made for public institutions.
- Code and transcripts: Anonymous Pro, a mono with a typewriter memory.
- Sketch notes: Nanum Pen Script, for the artist's handwritten captions in
  the margins (short labels only, never body text).
- Japanese: Zen Old Mincho for headings and Sawarabi Gothic for text.

## Palette

| role | light (toned paper) | dark (after hours) |
| --- | --- | --- |
| paper | #e6e1d5 | #141419 |
| paper, raised | #efebe2 | #1c1c23 |
| charcoal ink | #24232a | #ede7da (chalk) |
| ink, soft | #57544f | #a9a398 |
| bench green leather | #2e5c4b | #7fbf9f |
| verdict crimson | #9b2f45 | #ec7d92 |
| pastel ochre | #d49a3a | #f0b85c (lamp) |
| chalk blue | #6c8fb5 | #93b4d8 |

The paper has a tooth: an SVG turbulence filter adds grain, and pastel fills
are hatched with diagonal strokes instead of gradients. Strokes go through a
displacement filter so lines look drawn, not plotted.

## Grid

A 12 column grid inside 78rem. Sections are framed like pages torn from the
pad: a hand drawn border, a docket number in the corner and a handwritten
caption. No bento, no cards in a row of three: the counts of the indictment
are a two column ledger of exhibit sheets, the procedure is the order of
proceedings read down a ruled docket.

## Hero

A tall courtroom sketch: the judge's bench at the back, Sniff in the witness
box with his magnifier raised, an evidence table with three exhibits on it
(a split emoji, a lost minus sign and a clock in two time zones). The H1
sits on the left like the caption of a news sketch: "The People v. your
library" as the docket line above it.

## Motion

- Sketch lines draw themselves in once (stroke dash offset) as a section
  enters the screen.
- The gavel strikes when the demo verdict changes.
- Sniff's magnifier follows the pointer in the hero sketch.
- Everything is off under prefers-reduced-motion.

## Three signature interactions

1. Cross examination: edit either witness and the transcript of differing
   answers is rewritten live, with a gavel strike on each new verdict.
2. The court reporter's transcript: type a command and the recorded run is
   replayed line by line on ruled stenograph paper.
3. The wall of precedents: hover a pull request and the red string lights the
   count of the indictment it became.

## Controls

No browser default controls. Buttons, segmented filters, tabs, a language
menu (disclosure with links) and a theme switch are custom and keyboard
operable. Text fields stay real inputs and textareas, fully restyled.
Scrollbars are thin charcoal strokes.
