# vadyms-skills

Personal skills for [Claude Code](https://code.claude.com/docs), packaged as a plugin.

## Install

```sh
claude plugin marketplace add vadymdidyk/vadyms-skills
claude plugin install vadyms-skills@vadyms-skills
```

Inside a session, `/plugin marketplace add vadymdidyk/vadyms-skills` and
`/plugin install vadyms-skills@vadyms-skills` do the same.

## Skills

### explain-visually

Explains one subject (a bug, a change, a system, a planned feature, or a decision) as a
single self-contained HTML page: the picture first, plain language beside it, and the code
in blocks the reader can hide.

```
/vadyms-skills:explain-visually <issue or PR number or URL, a file path, or a one-line description>
```

The skill runs only when you call it; Claude does not start it on its own.

It reads the issue, the PRs and the code, then draws the subject with one of four layouts:

- **walkthrough**: things that happen in order
- **comparison**: two to four things side by side, such as before and after
- **map**: parts of a system and how they connect
- **composite**: one long page of chapters, each holding one of the layouts above or a single
  frame, with text around it and a sidebar that lists the chapters. For subjects with several
  shapes

Each step holds a frame: a screen mock rebuilt from the app's source, request lanes, table
rows, a status lifecycle, a topology, a code diff, or a timeline.
`skills/explain-visually/frames.html` is a working demo of every frame; open it in a
browser to see them.

Moving between steps animates what changed: a new message draws from sender to receiver,
newly lit or broken parts pulse, a status travels along its arrow, and changed rows and
values flash. Lanes frames have a Replay button that plays the messages in order. Pages need
no extra markup for this, and there is no motion when the reader's system asks for reduced
motion.

**Requirements**

- Node.js, to run the script that builds the page
- git
- The GitHub CLI (`gh`), to read issues and PRs

**Where files go**

- Pages: `<repo>/tmp/explain/<slug>/index.html` inside a git repo, and
  `~/.claude/explain/<slug>/index.html` outside one. Add `tmp/` to the repo's
  `.gitignore` if it is not there already.
- Saved app shells: `<repo>/tmp/explain/shells/`. A shell is the header, navigation and
  colours of an app, saved so later pages reuse them.
- Project files: notes the skill keeps about each repo (where issues live, where pages go).
  They are saved in the plugin's data directory, so plugin updates keep them. When the skill
  is not loaded as a plugin, they go to `~/.claude/explain/projects/`.

A project file can name other places for pages and shells.

## License

[MIT](LICENSE)
