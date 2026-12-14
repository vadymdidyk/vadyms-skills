# Project files

`<repo>.md` holds what the skill needs to know about one repo and cannot find by looking: a
convention nobody wrote down, or an answer that took several commands or a question to the
user.

Project files are saved in the plugin's data directory, at the `projects/` path SKILL.md
gives, not in this folder. This folder holds only these rules.

Write a line only for what a run confirmed, from the sources or from the user's answer.
Leave out a heading the run learned nothing about; a later run adds it.

| Heading | What goes there |
|---|---|
| Issues | The repo that holds issues, and the repo that holds PRs, when they differ |
| Output directory | Where pages go, when the repo has a convention for scratch files |
| Shells | Where saved shells go (`shells.md`), when not the default |
| Merged or released | The branch PRs merge into, the branch that is released, and the command that tells them apart |
| Real screenshots | Where screenshots of the running app are kept |
| Commit for the page footer | How to name the commit, when the code sits in submodules or several repos |
| Screen sources | A table, one row per app: where screens live, shared pieces, colours and type, the UI library and where its version is pinned |
| Mock defaults | What the user decided about how mocks are drawn (phone look, viewport) |
| Asked | Anything else the run had to ask the user, with the answer |

Paths and names only. Secrets, account names and real records stay out.
