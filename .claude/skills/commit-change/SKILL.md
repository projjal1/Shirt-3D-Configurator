---
name: commit-change
description: The commit workflow for this repo - typecheck, strip debug hooks, sync the docs, stage explicit paths, and write a reasoning-first commit message via `git commit -F`. Use this whenever you have finished implementing a meaningful change (a feature, a fix, a refactor, a data or docs update) and are about to commit, and any time the user says "commit", "commit this", "commit with a proper message", or asks to save/check in work. Prefer it over a bare `git commit` even for one-file changes - the pre-commit checks are where the real value is, and skipping them is how a broken typecheck or a leftover `window.__debug` hook gets committed.
---

# Committing a change in this repo

The point of this workflow is that a commit here is the last checkpoint before a
change is locked in, and this repo has no test suite to catch anything you miss.
Everything below exists because skipping it has cost real time at least once.

Work through the four steps in order. They're quick — most of the effort is in
the message.

## 1. Clean up after yourself

Verifying 3D behaviour in this repo means adding temporary `window.__debug*`
assignments inside `$effect` blocks (see CLAUDE.md). They're invisible in normal
use, so nothing will ever remind you they're there.

Before staging, search the files you touched for debug hooks, `console.log`
calls you added, and values you forced to a constant to test a branch — the last
one is the dangerous one, because the app still works and the bug is silent.

## 2. Typecheck

```bash
npm run check
```

This is `svelte-check`, and it is the **only** automated check in the repo.
There are no tests. It's the thing that catches the category and type mismatches
that otherwise show up as a mesh that silently fails to render, so a clean run
is genuinely load-bearing rather than a formality.

If it reports errors, fix them before committing rather than committing and
following up — a commit that doesn't typecheck is worse than no commit.

## 3. Sync the docs in the same commit

`README.md` and `CLAUDE.md` are both written against the code and both name
specific files, fields and behaviours. If your change invalidates something they
state, update it now, in this commit. The README previously drifted across
several features, and rediscovering that cost more than keeping it current ever
would have.

Ask specifically: did this change rename or delete a file either doc mentions,
change what a selection or data field means, add a category or drawer, or
introduce a new trap worth warning the next person about?

## 4. Stage explicit paths

```bash
git add src/lib/components/CameraControls.svelte src/lib/components/ProductViewer.svelte
```

Use explicit paths, not `git add -A`. The working tree here routinely carries
unrelated edits — a modified `.blend` file, a half-finished tweak — and `-A`
sweeps them into your commit silently. That has already happened once, putting
an unrelated Footer edit inside a camera commit.

Run `git status --short` first and look at what's actually modified. If
something unrelated is dirty, leave it alone and say so afterwards.

## 5. Write the message to a file, commit with `-F`

Write the message to the session scratchpad directory, then:

```bash
git commit -F <scratchpad>/msg.txt
```

**Do not use `git commit -m` with a PowerShell here-string.** An apostrophe or
a pair of quotes anywhere in the body breaks argument parsing, and the failure
is confusing — git reports a `pathspec` error naming a fragment of your prose.
The file route sidesteps quoting entirely.

## What the message should say

Explain the reasoning, not the diff. The diff is already in the commit; what
can't be recovered later is why the change looks the way it does — what was
wrong before, what you considered, and which constraint decided it.

Structure: an imperative subject line under ~72 characters, a blank line, then
short paragraphs. No bullet lists, no trailing attribution or generated-by
footer.

Lead with the problem when there was one. If a decision could reasonably have
gone the other way, say why it went this way — that sentence is the most
valuable line in the message.

**A good example from this repo:**

```
Fix the placket focus, which barely zoomed and sometimes zoomed out

Two problems, both from measuring the whole mesh.

The placket runs nearly the full length of the shirt, so framing all of it
put the camera almost exactly where it already was - opening the drawer did
nothing visible. A focus now frames at most a capped slice of the garment,
taken from the top of the part, which is where a placket style reads. Parts
shorter than the cap are unaffected, so collar and buttons are unchanged.

The default is the no-placket option, so there was nothing visible to
measure and the view fell through to the whole-garment case and zoomed out -
the opposite of what opening the drawer should do. A drawer that has a
subject but nothing on the garment to show now leaves the view alone;
choosing a placket re-runs the focus and frames it.
```

Notice what it does: names the symptom in the subject, separates the two causes,
and explains the rule behind the fix rather than describing the code. Someone
hitting this area in six months learns something from it.

**What to avoid:**

```
Update ProductViewer.svelte

Changed measureFocusMesh to return top instead of y and added
MAX_FOCUS_HEIGHT_RATIO. Also updated the effect.
```

This restates the diff and answers nothing.

## Afterwards

Tell the user the commit hash and what changed, in plain terms. Be straight
about what you verified and what you couldn't — the browser pane runs with
`document.hidden === true`, so anything in the three.js frame loop is genuinely
unobservable, and claiming otherwise is worse than admitting the gap.

If you left unrelated dirty files in the working tree, mention them, so they
don't get swept into someone else's commit later.
