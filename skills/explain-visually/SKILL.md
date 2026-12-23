---
name: explain-visually
description: Visual explanation of one subject (a bug, a change, a system, a planned feature, a decision) as a self-contained local HTML page.
argument-hint: "<issue or PR number or URL, a file path, or a one-line description of the subject>"
disable-model-invocation: true
---

Explain one subject as a single HTML page that a reader with no context can follow: the
picture first, plain language beside it, and the code in blocks the reader can hide.

Arguments: $ARGUMENTS

Files named below sit in this skill's directory,
`${CLAUDE_SKILL_DIR}/`.

Project files sit in the projects directory, `${CLAUDE_PLUGIN_DATA}/projects/`. It lives
outside this skill's directory, so plugin updates keep it. When that path is not absolute,
the skill was not loaded as a plugin: the projects directory is then
`~/.claude/explain/projects/`.

## 1. Gather

Read every source before drawing anything.

- Read the project file `<projects directory>/<repo>.md` when it exists, where `<repo>` is
  the basename of `git rev-parse --show-toplevel` (inside a submodule, of
  `git rev-parse --show-superproject-working-tree`). It says where issues, screen sources
  and output go.
- When the argument is a description with no link, find its sources first: the issue, the
  PRs, the code. Ask when the search finds none.
- Pick the subject's kind and read its section of `kinds.md`. Kinds: bug, change (a PR or a
  diff), system (how something is built or works), feature (planned or in progress),
  decision (a choice between options), other. A PR that adds something new is a feature; a
  PR that alters something that exists is a change.
- Gather what the kind's section lists. When it spans two or more independent sources, send
  one read-only subagent to each, in parallel: the issue with its PRs is one source, each
  repo or app is another. Read a single source yourself.
  - Give each subagent the subject, its source, the commit to read at, and the Gather lines
    and brief fields it must answer, copied from `kinds.md`.
  - Each returns its fields as short facts, with the `file:line` or comment link behind each
    one, what it could not find, and its questions for the user.
  - Open every cited line or comment before its fact goes into the brief.
- Look in the output directory (step 4 says where) for a page on this subject. When one
  exists, or the argument names a page, `update.md` takes the place of steps 2 to 4. Their
  rules still hold for every step, frame and mock state the update adds.

Done when every field of the kind's brief is filled or marked "unknown". Ask the user before
guessing a field the sources leave open. A field still open reads "unknown" on the page.

## 2. Layout

Pick by the main thing the reader must see.

| The reader must see | Layout |
|---|---|
| A sequence: things happen in order | `walkthrough` |
| A contrast: two to four things side by side | `comparison` |
| A structure: parts and how they connect | `map` |
| Two or more of these, each needing several steps | `composite` |

A subject with a second shape that needs one or two steps shows it inside the main layout: a
comparison or a map takes extra steps after its columns or parts, and any step can hold any
frame. When two or more shapes each need several steps (how a project is built, a system with
its flows and its options), pick `composite`.

### Composite pages

A composite page is one long page of chapters, with a sidebar that lists them and marks the
one being read. A chapter holds a walkthrough, a comparison, a map, or a single frame, with
prose around it.

- The page's kind sets the chip, the lede and the Overview. The page has one Overview;
  chapters have none.
- One chapter per shape the reader must see, in the order the reader needs them: usually
  the parts first, then the flows, then the options.
- A chapter opens with two or three sentences: what it shows and why the reader needs it.
  Prose after the chapter's body is optional.
- Headings inside a chapter come from the kind that owns the chapter's shape in `kinds.md`,
  whatever the page's kind is. Each chapter keeps that kind's code heading.

  | The chapter shows | Headings from `kinds.md` |
  |---|---|
  | Parts and how they connect | System, map: the Whole map and the part panels |
  | A flow between parts, in order | System, walkthrough: What happens, State |
  | A user's flow across screens | Feature: Do, You see, What is new, State |
  | How to reach a bug | Bug: You see, Do, State; Actual, Expected on the `bad` step |
  | Before and after | Change: You see in each column; the What differs table |
  | Options | Decision: What it is, Cost, Risk in each column; the How they compare table |
  | One frame | What happens, or You see for a screen |

- Prose that points to another chapter, or to one step or part in it, is a link
  (`data-goto`), never "see above".
- Every chapter ends with "What to remember": two or three facts, one sentence each, that
  the reader should keep from the chapter.

## 3. Frames

A frame is the picture of one step. Pick by what the step shows.

| The step shows | Frame |
|---|---|
| A screen of a web or mobile app | Screen mock |
| A request passing through layers, or two actors racing | Lanes |
| Table data being added, changed or removed | Rows |
| A status moving through its lifecycle | States |
| Parts of a system and how they connect | Topology |
| A change to a contract, a schema or a config | Code diff |
| Time or server state moving while the screen stays the same | Timeline |

`frames.html` is a working demo of every frame. Copy the frame's markup from it; the panel
beside each frame explains its attributes. `data-type` on a node, an actor or a `<pre>` adds
an icon, and the last step of `frames.html` lists the set.

A drawing that appears on several steps is written once as a `<template>` and reused
(`data-use`), moving only what is lit (`data-now`, `data-lit`, `data-bad`, `data-ok`). The
reader then watches one picture change, and the page animates what moved between two steps
that share a template. A drawing used once is written in place.

### Screen mocks

Every screen on the page is a high-fidelity mock, rebuilt from the app's source. The reader
should take it for the real screen at a glance.

Before reading any source, look for the app's saved shell and check it as `shells.md` says.
A current shell stands in for the shared layout, the root layout, the tokens and their
library defaults in rule 1, and for the header and navigation in rule 2.

Draw each distinct screen in its own subagent, in parallel. First prepare the part the
screens share, so they match: the checked shell or, without one, the `mock-shared` template,
the header and the navigation, built by the rules below.

- Give each subagent the screen and what each of its variants (`data-state`) must show, the
  app's repo and the commit to read at, the template's `id`, the invented records that
  appear on more than one screen, and a file in a temporary directory to write to. Give it
  the paths of the shared part, `frames.html` and this file, and tell it to follow the
  numbered rules below.
- Each writes one finished `<template>` to its file. It returns the source files it read,
  the selectors callouts can target, every part taken from a library default or assumed,
  every shared part it found missing, and its questions for the user.
- Add a missing shared part to the shared CSS or markup yourself, so there is one copy.
- Check each template against the page component it was drawn from: every variant is there,
  and the labels match. Step 4 puts the templates into the page.

1. Read first: the page component, its children, the shared layout around it (header,
   sidebar, tab bar), the root layout (the classes and `lang` on `<html>` and `<body>`, font
   smoothing; in Flutter, the `ThemeData` in `main.dart`), and the colour and type tokens.
   The UI library is source too: where a component sets no size, colour or spacing, read the
   library's default (`node_modules` on the web; the Flutter SDK for Flutter), at the
   version pinned at the commit you read, which can differ from the working tree's.
   When the project file names a place for real screenshots and some exist for this screen,
   look at them too; where the source and a screenshot disagree, draw what the screenshot
   shows. When a source file cannot be found, ask.
2. Draw the whole screen with its real header and navigation, real labels in their original
   language, real colours, type sizes and spacing. Draw the page at its full height, so
   nothing hides behind a scroll, and at the width its layout needs (`data-vw`: 1280 unless
   the screen is wider). Put the app's language on the template (`<template lang="ja">`).
   A phone mock is 390 wide, has no url bar, and keeps its fixed bars (app header, tab bar)
   at the top and bottom of the drawn page.
3. Copy the tokens you read into the mock's CSS as variables on `.screen`, and set
   `background`, `color` and `font` there, so the mock looks the same in light and dark mode.
4. Icons: copy the SVG path from the app's icon package in `node_modules`. Flutter's
   Material icons are a font: take the same icon's path from a Material icon package on the
   machine. When neither gives one, draw a plain shape of the same size.
5. Images: embed the app's own logo as a data URI, scaled to its displayed size. Show the
   app's own placeholder in place of photos and thumbnails.
6. Invent realistic data: names, emails, titles, dates. Records from a database, a log or a
   screenshot stay out of the page.
7. For a screen that is not built yet, compose it from the app's existing components and
   tokens, and mark each new part with a `new` callout.
8. Write each distinct screen once, as a `<template>`. Steps reuse it and choose a variant
   with `data-state`; a text that differs between steps appears once per variant, shown by
   state. CSS that several screens share goes in `<template id="mock-shared">`.
9. A mock is static: one state per frame.

## 4. Render

```
node "${CLAUDE_SKILL_DIR}/new-page.mjs" <layout> <output directory>
```

The output directory comes from the project file. Without one it is
`<repo>/tmp/explain/<slug>` inside a repo and `~/.claude/explain/<slug>` outside, where
`<slug>` is the issue or PR number plus two to four words (`12-reminder-sent-twice`). The
script writes `index.html` there with the styles and script inlined, and prints its path.
Fill every `{{…}}`, delete the sample sections the page does not use, and add no `<style>`
or `<script>` outside the mock templates. An inline `style` is for what the frames ask for:
`--cols` on a diagram, `left` and `width` on a timeline range.

- Write the page in English unless the user asked for another language. Labels from the app
  keep their original language, with a gloss in brackets on first use.
- The first step is the Overview; on a composite page it is the `#overview` section. Headings
  on it and on every step come from the kind; write them exactly as the kind names them,
  because the script colours a heading by its text.
- One step per thing that happens. Each frame has a one-sentence caption.
- Callouts name their target with a CSS selector (`data-for`); the script places them.
  `click` marks the thing to act on, `look` a thing to notice, `new` a new part, `ok` a thing
  that is right again, and no class the thing that is wrong. Number them in the order the reader looks, three per frame
  at most. Panel text refers to a callout with the matching badge (`<i class="n click">1</i>`),
  one reference per `<li>` or `<p>`: hovering that element draws a line to the callout.
- The State list keeps the same keys on every step, in plain words. A value that changed
  since the previous step is `<ins>`, its old value `<del>`; `<ins class="bad">` when the
  change is the problem, `<ins class="ok">` when it is right again.
- Plain language is the page; code is the detail. Field names, requests, file paths and
  `file:line` causes go inside one `<div class="detail">`, the last element of the step's
  panel. It shows by default, and the "Hide code" button hides it, so the page must read
  complete without it. The route in the url bar stays visible. A technical term the page needs gets a
  short gloss on first use.
- `<pre>` blocks are plain text. In the panel a line longer than about 40 characters wraps,
  so break long lines yourself between words; keep a file path whole on its own line and let
  it wrap. The script colours file paths, HTTP methods, status codes,
  CONSTANTS and tree lines.
- Prose: full sentences, one idea each, 20 words at most.
- The footer names the source files the mocks and drawings were made from, by file name, and
  the short commit of each repo they were read at.

Done when `grep -c '{{' index.html` prints 0, and every callout's `data-for` selector
matches an element in the template or drawing of its own frame (`[data-msg="4"]` is the
fourth `.msg` of a lanes frame; the script adds that attribute). On a composite page, every
`data-goto` also names a chapter's `id`, and its part after the `/` names a map part's
`data-id` or a step's `id` in that chapter.

## 5. Hand over

1. A page with a screen mock: save or extend the app's shell (`shells.md`, Save a shell).
2. In a repo: when the run learned where things live and the project file does not say it,
   write `<projects directory>/<repo>.md` or add the line, as
   `projects/README.md` in this skill's directory describes.
3. Open the page: `open <path>` on macOS, `xdg-open <path>` on Linux, `start "" <path>` in
   cmd or `Start-Process <path>` in PowerShell on Windows.
4. Reply with the path and three lines: what the page explains, the main point, what is
   still unknown. Name every part of a mock that was derived from source defaults and could
   differ in the running app. Name each shell and project file written or changed, as
   unreviewed.

Posting anywhere is the user's action.
