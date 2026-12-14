# Saved shells

A shell is what the app's shared layout draws around every screen: the colour and type
tokens, the header, the navigation, and the icons they use. It is saved once per app, so a
later page copies it instead of reading it from source again.

A shell is a copy of the source. Trust it only after the check below.

**Where**: the directory the project file names; without one, `<repo>/tmp/explain/shells/`.
One file per app, `<app>.html`.

## Use a shell

1. Check it. Its first comment names the app's repo, the commit and the source files. Run
   `git -C <app repo> diff --stat <shell commit> <commit you read the screen at> -- <source files>`.
   - No output: the shell is current.
   - Output: re-read the files it lists and correct what changed, in the page's copy. For
     the lock file, look only at the UI library's version; when it moved, re-read the
     library defaults the shell's "Not exact" lines name.
2. Copy the `mock-shared` template into the page. Start each screen template from the
   variant its layout uses (`shell-main`, `shell-sub`), and put the screen in the element
   marked `<!-- screen content -->`. Keep the shell's class names. Mark the screen's own
   place in the navigation with the class the shell's CSS gives for it.
   - A page that shows two apps has no `mock-shared`: each screen template carries its own
     app's shared CSS.
3. Read from source only what the shell lacks: the page component, its children, and the
   library defaults of components the shell does not draw.
4. The page's footer names the shell's source files and commit beside the screen's own. The
   shell's "Not exact" lines go into the hand-over reply.

## Save a shell

After the page is done, write the app's shell from the page's templates when none is saved.
Save it at the commit you read, whatever branch that is; the Branch line says which.

When one is saved, extend or correct it only in these cases:

- The page drew a shared part it lacks (a variant, an icon): add the part.
- Step 1 found a change, and your commit is on the branch PRs merge into: correct the file
  and move its commit forward. A change found at any other commit (a bug read before its
  fix, an open PR that changes the header) stays in the page.

```html
<!-- Shell of <app> (<repo>), read at <short commit> on <date>.
     Branch: <"on <the branch PRs merge into>", or what the commit is: "head of PR #n, not merged">
     Sources: <every file the shell was read from, one repo-relative path per line: layout
              files, token files, the logo, and the lock file that resolves the UI library's
              version (for Flutter, .tool-versions)>
     Library: <name and resolved version>
     Not exact: <each part taken from a library default, approximated or assumed; "nothing"
                when the whole shell was checked against a real screenshot> -->
<template id="mock-shared">
  <style>/* tokens on .screen, then the CSS of the parts below */</style>
</template>

<!-- <which screens use this variant> -->
<template id="shell-main" lang="<app language>">
  <header>…</header>
  <main><!-- screen content --></main>
  <nav>…</nav>
</template>

<!-- Every icon the shell draws and every icon a page drew for this app, for screens to copy. -->
<template id="icons">
  <svg data-icon="<package>/<name in the package>" width="24" height="24" viewBox="0 0 24 24"><path d="…"/></svg>
</template>
```

- Screen content stays out of a shell, and so does a piece only some screens use (a
  breadcrumb, a form layout).
- Navigation is drawn with nothing selected and nothing expanded. The CSS holds a class for
  each such state (`.selected`, `.open`), which a screen template adds.
- Data in a shell is invented, as in every mock: the account name, the avatar, the counts.
- When the user corrects a shared part of a mock, correct the saved shell too.
