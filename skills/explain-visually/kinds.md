# Subject kinds

A kind sets three things: what to gather, the fields of the brief, and the headings on the
page. Read only the section for the subject's kind.

Each kind's Layout line is for a subject of one main shape. A subject with two or more shapes
that each need several steps takes `composite` instead (SKILL.md, Layout). The kind then sets
the chip, the lede and the Overview, and each chapter takes its headings as SKILL.md,
Composite pages says.

## System

How something is built or how it works: the reader needs the parts, what each one does and
how they connect.

**Gather**

- The code that defines each part: its entry point (a route, a job, a schedule), what it
  calls, and what calls it.
- The infra definition when a part is deployed on its own (a schedule, a queue, a task).
- The PRs, issues and design docs that introduced it, with their comments.
- The settings that decide its behaviour: schedules, limits, flags. Names and values only;
  secrets stay out.

**Brief**

| Field | What goes there |
|---|---|
| Purpose | What the system is for, one sentence |
| Trigger | What starts it: a user action, a schedule, an event |
| Parts | Each part: what it does, what it depends on, what uses it, where it lives in the code |
| Main path | The parts in the order work flows through them |
| Outside | What it relies on that this page does not explain |
| Failure | What happens when a part fails, and how to stop the system |
| Status | Live, merged, or in progress |
| Decisions | What the issues, PR descriptions and design docs settled |

**Page**

- Layout: `map` when the point is the parts and their connections. `walkthrough` when the
  point is one flow in order: then one lanes template serves every step, with headings What
  happens, State.
- Chip: `system · live`, `system · merged` or `system · in progress`.
- Lede: the Purpose.
- Overview headings: What it is for, What starts it, What it relies on (the Outside), When it
  fails, Status, Already decided (delete a heading that has nothing to say).
- The map holds eight parts at most: fold small pieces into the part they serve. Order the
  panels along the Main path.
- Whole-map panel, titled "Whole map": The main path (an ordered list, each part's name a
  link to it), Outside this map.
- A part whose code lives in a PR or repo you did not read: read it when it is one command
  away; otherwise name where it lives and write "not read" under its code heading.
- Part panels: What it does, Depends on, Used by (delete one that has nothing to say, as
  for plain storage), and the code heading "Behind this part"
  (the file and line where the part lives, and its settings).
- Extra steps for what the map cannot show: Lanes when the order of calls matters, a
  Timeline for a schedule, Rows for the data it reads or writes. Headings: What happens, and
  the code heading "Behind this step".

## Change

A PR, a diff or a set of PRs: the reader needs to see what is different afterwards, and why.

**Gather**

- Each PR's description, state and diff: `gh pr view <n> --repo <repo> --json title,body,state,baseRefName,mergeCommit,closingIssuesReferences`
  and `gh pr diff <n> --repo <repo>`. A change often spans repos; follow the links in the
  PR body to the sibling PRs.
- The issue the change answers, with its comments.
- The code on both sides: before at the PR's base (`git show <merge sha>^:<path>`, or the
  base branch for an open PR), after at its head.

**Brief**

| Field | What goes there |
|---|---|
| Summary | What is different for the user afterwards, one sentence |
| Why | The problem or request behind it, from the issue |
| Where | App, screen, route, endpoint |
| Changes | Each visible, contract or data change, one line each |
| Unchanged | What deliberately stays as it was, when a reader would expect it to change |
| Risk | What could break: older clients, existing data, other callers |
| Status | Open, merged, or released, per PR |
| Decisions | What the issue comments and the PR descriptions settled |

**Page**

- Layout: `comparison`, with columns Before and After.
- Chip: `change · open`, `change · merged` or `change · released` (class `ok` once released).
  Merged means merged into the PR's own base branch; Status says which branch that is and
  how far it is from release.
- Lede: the Summary.
- Overview headings: What changes, Why, What stays the same, Risk, Status, Already decided
  (delete a heading that has nothing to say).
- Columns: the same screen template in two states, with the same callout number on the same
  spot in both: `look` in Before, `new` in After. A part that is gone keeps its number in
  After on the neighbour that took its place, as `look`. Column headings: You see, and the
  code heading "Behind this screen".
- A change on several screens: the columns show the screen where it is most visible. Every
  other screen gets a row in the criteria table.
- Criteria table, titled "What differs": one row per entry of Changes, then one or two rows
  from Unchanged.
- Extra steps, one per change that is not on a screen: a Code diff for a contract or schema
  change, Rows for a data change, Lanes for a changed flow. Headings: What changes, Risk
  (when it has one), and the code heading "Behind this step".
- A change with no screen at all: the columns hold the drawn frame of each side (two lanes
  templates, or one topology with different parts lit).

## Bug

Something behaves wrongly and the reader needs to see where, how to reach it and why.

**Gather**

- The issue with its comments and linked PRs:
  `gh issue view <n> --repo <issue repo> --json title,body,state,comments,closedByPullRequestsReferences`.
  (`gh issue view --comments` prints nothing when the issue has no comments.)
- Each linked PR's description and diff, and any design doc the issue points at.
- The code: the component, route or endpoint the issue names, in every app that renders it.
  "Affects" comes from here.
- Read the code as it was while the bug existed. When the fix is already merged, read the
  screen and the cause at the commit before the fix landed (`git show <fix sha>^:<path>`; `^`
  is the first parent, which is the right one for a merge commit too), and give
  that commit in the footer.

**Brief**

| Field | What goes there |
|---|---|
| Symptom | What the user sees, one sentence |
| Where | App, screen, route |
| Path | Clicks from the app's top page to that screen, with the real menu and section labels |
| Setup | What must be true before step 1: the data, the account, the earlier actions |
| Steps | Numbered reproduction steps; each becomes one step of the page |
| Expected vs actual | One line each, at the step where they diverge |
| Affects | Every screen or flow that shares the broken piece, as a tree |
| Cause | In one plain sentence, plus `file:line` when known; else "suspected" or "unknown" |
| Fix state | No fix yet; or the PR and whether it is open, merged, or released |
| State | The facts the reader must track across steps (progress, statuses, what is on screen), same keys every step |
| Decisions | What the issue comments and the PR descriptions already settled |

**Page**

- Chip: `bug · open` with class `bad` until a fix is merged; `bug · fix merged` with no
  class while the fix is merged and not released; `bug · fixed` with class `ok` once
  released. The project file says how to tell released from merged; without one, ask.
- Lede: the Symptom.
- Overview headings: What goes wrong, Where, How to get there, Before you start (the Setup),
  Why it happens, Fix, Already decided (delete it when nothing was settled). "How to get
  there" is the Path as a breadcrumb:
  `<p class="path"><b>Top</b><span>›</span>Menu<span>›</span><b>Screen</b></p>`.
- A step's frame shows the screen as the reader finds it, before the step's action, with a
  `click` callout on the thing to act on. Its headings: You see, Do, State.
- The last reproduction step carries `data-mark="bad"`. Its frame shows the result of the
  previous action: the wrong thing, with a default callout. Its headings: Actual
  (`class="actual"`), Expected (`class="expected"`), State.
- When a fix is merged, add one more step with `data-mark="ok"`, titled "After the fix": the
  same screen as the `bad` step, in the state the fixed code produces. Headings: You see, State.
- A bug with no screen (an API, a job, data): draw one lanes or topology template and reuse
  it on the reproduction steps. Each step moves `data-now` or `data-lit` forward, with a
  `look` callout on the part it is about; the `bad` step marks the wrong message or part with
  `data-bad`. A step whose whole point is data may show a Rows frame instead.
  - Headings: What happens, State on ordinary steps and on "After the fix"; Actual, Expected,
    State on the `bad` step. The code heading is "Behind this step".
  - "After the fix" gets its own template when the fixed flow has different messages; mark
    what is right again with `data-ok` and an `ok` callout.
  - "How to get there" names the request or the job that triggers the bug, written out like
    a route in a url bar.
- Code details: "Behind this screen" on any step (the request and response, with field
  names). On the `bad` step also Cause (`file:line` and one line on why) and Also affects
  (the Affects tree).

## Feature

Something that is planned or still being built: the reader needs to see what the user will
get and how it fits what exists.

**Gather**

- The spec or issue with its comments, and any design doc or mockup it points at.
- PRs already open for it: description and diff, read at the PR head.
- The existing screens, endpoints and tables it touches, so the new parts sit in their real
  surroundings.

**Brief**

| Field | What goes there |
|---|---|
| Goal | What the user can do afterwards, one sentence |
| Who | The role that uses it |
| Flow | The user's steps, in order; each becomes one step of the page |
| Screens | Each screen in the flow: existing or new, and what is new on it |
| Behind it | New endpoints, fields, tables, jobs |
| Out of scope | What a reader would expect and will not get |
| Open questions | What the sources leave undecided |
| Status | Planned, in progress (with the PRs), or merged |
| Decisions | What the issue comments, PR descriptions and design docs settled |

**Page**

- Layout: `walkthrough` along the Flow. `comparison` (Before, After) when the feature
  changes one existing screen and adds no flow.
- Chip: `feature · planned`, `feature · in progress` or `feature · merged`.
- Lede: the Goal.
- Overview headings: What it is for, Who uses it, What is new, Out of scope, Open questions,
  Status, Already decided (delete a heading that has nothing to say).
- A step's frame is the screen as the user finds it, with a `click` callout on the thing to
  act on and a `new` callout on each part that does not exist today. An element that is
  both gets `click`, and What is new names it. Headings: Do (only on a step with an action),
  You see, What is new, State (only when something on the server changes), and the code
  heading "Behind this screen" (the planned request and fields).
- Draw what the sources state. Where they are silent on a detail the mock needs, follow the
  pattern of the closest existing screen and list the detail under Open questions as
  "drawn from <screen>, not specified".
- Extra steps for what no screen shows: Lanes for a new flow between parts, Rows for a new
  table, a Code diff for a contract addition. Headings: What happens, "Behind this step".

## Decision

A choice between options: the reader needs to see each option, what differs between them
and what is already settled.

**Gather**

- The issue, discussion or doc where the options are raised, with every comment.
- The code each option would touch, enough to say what it changes.
- The constraints the sources state: dates, compatibility, who is affected.

**Brief**

| Field | What goes there |
|---|---|
| Question | The choice to make, one sentence |
| Why now | What forces the decision |
| Options | Two to four; for each: what it is, what it changes, its cost, its risk |
| Criteria | What the options are judged on, taken from the sources |
| Settled | What is already decided, and where |
| Open | What nobody has answered yet |
| Who decides | The person or group, when the sources say |

**Page**

- Layout: `comparison`, one column per option, titled with the option's name.
- Chip: `decision · open`, or `decision · made` with class `ok`. Once made, the chosen
  column carries `data-mark="ok"`.
- Lede: the Question.
- Overview headings: The question, Why now, Already decided, Still open, Who decides (delete
  a heading that has nothing to say).
- A column's frame shows what the option looks like: a mock when the screens differ, a
  topology or lanes frame when the structure differs, a code diff when the contract differs.
  Column headings: What it is, Cost, Risk.
- Criteria table, titled "How they compare": one row per criterion. Tint a cell `good` or
  `bad` only where a source supports the judgement. The verdict line states Decided and Open.
- The page recommends nothing of its own. It shows a recommendation only when a source
  records one, with who made it.

## Other

A subject no kind above fits.

**Brief**

| Field | What goes there |
|---|---|
| Point | The one thing the reader must understand, one sentence |
| Why it matters | What depends on it |
| Remember | Three things at most to walk away with |
| Sources | Where each claim comes from |

**Page**

- Layout by the subject's shape (SKILL.md, Layout); frames by what each step shows.
- Chip: one word for the subject.
- Lede: the Point.
- Overview headings: The point, Why it matters, What to remember.
- Step headings: What happens, or You see for a screen; the code heading "Behind this step".
