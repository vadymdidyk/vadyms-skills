# Updating a page

A page for this subject exists and the subject has moved: a fix was merged, a PR changed, a
question was answered. Change what moved and keep the rest, so a reader who knows the old
page finds the same page, brought up to date.

1. Refresh the page's styles and script. The page's content is untouched, and the script
   prints "already current" when there was nothing to swap:

   ```
   node "<skill directory>/new-page.mjs" --refresh <page>
   ```

   `<skill directory>` is the directory SKILL.md names for this skill's files.

   The header is content: when `layouts/<layout>.html` has a header element the page lacks
   (the "Hide code" button), copy it over.
2. Read the page: its chip, its Overview, and its footer. The footer names the source files
   and the commit each repo was read at. On a composite page, also read each chapter's title,
   its `id`, and its "What to remember".
3. Compare the page with what you gathered:
   - The brief: write down each field whose value differs from the page, and each Overview
     heading the kind lists that the page lacks.
   - The code: for each repo in the footer, run
     `git -C <repo> diff --stat <footer commit> <commit to read now> -- <files>`.
     - `<commit to read now>` is the commit the kind's Gather has you read in that repo (for
       a bug whose fix is merged, the commit before the fix). Where the kind names none, it
       is the tip of the branch PRs merge into.
     - `<files>` are the footer's file names, each as `':(glob)**/<name>'`, plus the file
       that pins the UI library's version.
     - No output means every mock and drawing made from those files still holds.
4. Change only this:
   - The chip, and the Overview fields and headings written down in step 3. New decisions
     are added to Already decided; none are removed.
   - Steps the kind asks for in the new state (a bug whose fix is merged gets "After the
     fix"; a decision that is made gets `data-mark="ok"` on the chosen column).
   - A mock or drawing whose source files the diff lists: re-read those files and redraw
     the part that changed. Every other mock and drawing stays as it is.
   - A statement the new sources contradict, and a `file:line` that moved.
   - On a composite page, the chapters:
     - A chapter whose content moved changes as above. Its "What to remember" changes when
       one of its facts moved.
     - A shape the subject now has and the page lacks gets a new chapter, in reading order
       (SKILL.md, Composite pages).
     - A chapter whose subject is gone is removed, with every `data-goto` that named it, and
       every `data-goto` that named one of its steps or parts.
     - A chapter keeps its `id`, even when its title changes, so links into it keep working.
   - The footer: the commits you read now, and the date as "Updated <date>" after the
     "Generated" date.

   A footer line that records a choice made at the reader's request stays, and the choice
   applies to every new part of the same sort.
5. When the subject no longer fits the page's kind or layout (a planned feature that is now
   a live system, or a one-layout page whose subject now has a second shape that needs
   several steps), leave the page and build a new one in another directory.

Done when the checks of SKILL.md step 4 pass, and every Overview field matches the brief
gathered now. Then hand over (SKILL.md step 5); the reply lists what changed on the page.
