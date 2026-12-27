# Strata Brain Jr: Version 2 (GitHub track)

```
Library ID:       SB-JR-LIB-A-10ADD-6SHAPES-001
Gate ID:          SB-JR-GATE-EXACT-MATCH-001
Blocker ID:       SB-JR-BLOCKER-NO-TOOL-NO-BUILD-001
Claude Run ID:    SB-JR-RUN-CLAUDE-001
Claude Event ID:  SB-JR-EVENT-CLAUDE-DEMO-001
```

Rule: if an output does not carry these IDs, it is not aligned. If Library A is not 10 additions + 6 shapes, it is drift.

## What this is

A kids' learning brain that works in reverse. Most kids' AI is open query, open output, and the model decides.
Strata Brain Jr is a **closed library with locked output, and the gate decides.**

**Inside the library = PASS. Outside = HOLD. No invention.**

- **Env 2:** agents think only and read only. No build. This is design intent, not enforced in this repo.
- **Gate** (`gate/gate.js`): plain code outside any model, exact-match check.
- **Tool Blocker** (`gate/gate.js`): plain code outside any model. It blocks any tool call, build or write attempt.
- Tool calling is never required. The read-only libraries are the only thing an agent sees.
- Agent agnostic and model agnostic. Change the model and the verdict does not change, because no model is in the decision path.

`gate.js` imports nothing. It makes no model calls, no network calls and no file writes. A test checks this on every run.

## Repo layout

```
strata-brain-jr/
  .github/workflows/
    test.yml         Runs npm test and npm run spec on push and pull request
  libraries/
    student.json     Library A: Student / Teacher guided (10 additions + 6 shapes)
    family.json      Library B: Parent guided (EMPTY)
  gate/
    gate.js          Gate + Tool Blocker
  ui/
    index.html       3 views: Student / Teacher / Proof (DEMO — NOT LIVE)
  dist/
    index.html       Redirects to strata-brain-jr-demo.html
    strata-brain-jr-demo.html   Same UI packed into one file (npm run build:demo)
  tests/
    gate.test.js     All 9 spec tests + guard tests
    spec-cases.js    The 9 spec tests, word for word
    v1-export-45.txt Saved text export, 45 results. Not run by any test
  scripts/
    run-spec.js      Prints every spec test with its full gate output
  proof/
    spec-run.log     Spec run output from 2026-12-14
    2026-12-27-decimal-normalization.md   Decimal fix proof, with the latest recorded test and spec counts
  netlify.toml       Publishes dist/
  package.json       npm scripts: test, spec, build:demo
  README.md
  LICENSE
```

## Library A: Student Book (Student / Teacher guided, Academics)

Additions only, 10 only:

| # | Locked answer |
|---|---|
| 1 | 1 + 1 = 2 |
| 2 | 1 + 2 = 3 |
| 3 | 2 + 2 = 4 |
| 4 | 2 + 3 = 5 |
| 5 | 3 + 3 = 6 |
| 6 | 2 + 4 = 6 |
| 7 | 3 + 4 = 7 |
| 8 | 4 + 4 = 8 |
| 9 | 4 + 5 = 9 |
| 10 | 5 + 5 = 10 |

Shapes only, 6 only:

| Shape | Locked answer |
|---|---|
| Circle | Circle — no corners, round like a ball |
| Square | Square — 4 equal sides, 4 corners |
| Triangle | Triangle — 3 sides, 3 corners |
| Rectangle | Rectangle — 4 sides, opposite sides equal, 4 corners |
| Star | Star — 5 points |
| Heart | Heart — shape of love |

Each item lists its allowed queries explicitly (for example `What is 1 + 1?` and `1 + 1`). The query is normalized only for case, spaces, `?` and `.` (dot ignored except a dot directly before a digit is kept: `/\.(?!\d)/g`), then must match exactly. So `cir.cle` and `1. + 1` also match after normalization. `.5 + 5` is HOLD.

## Library B: Family Book (Parent guided)

**Status: EMPTY.** Placeholders only. No real names or facts.

Members allowed: Mommy, Daddy, Brothers, Tito / Tita, Lolo / Lola.
Facts may only come from a parent, in the form `[Role] — [Name] — [1 Fact]`.
No facts have been provided, so **every family question is HOLD.** Nothing is invented.

## Gate rule

1. Normalize the query only for case, spaces, `?` and `.` (dot ignored except a dot directly before a digit is kept: `/\.(?!\d)/g`). Nothing else: no spelling fixes, no synonyms, no fuzzy matching.
2. Exact match against the allowed query list of the open book.
3. Match = **PASS**. Return the locked answer word for word, with no additions.
4. No match = **HOLD**: `Outside read-only library. No output.`

The Gate judges the query text, not the user's intention.

The Tool Blocker runs first. A query that asks to build, make, write, run, install, send (and similar) is HOLD before the Gate looks it up. Any direct tool request (`requestTool`) is always HOLD.

On load, the Gate refuses to start if Library A is not exactly 10 additions + 6 shapes, if Library B is not EMPTY, or if an allowed query would trip the Tool Blocker.

## What the kid sees

| Verdict | Orb | Words |
|---|---|---|
| PASS | green glow, happy face | the locked answer only, word for word |
| HOLD (Student Book) | red signal, calm face | `Hmm, that's outside my Student Book. Ask your teacher.` |
| HOLD (Family Book) | red signal, calm face | `Hmm, that's outside our Family Book. Ask Mommy / Daddy.` |

Idle is grass green with a slow bob. Thinking is yellow. The screen has a **DEMO — NOT LIVE** bar and view tabs (Student / Teacher / Proof) at the top, then a student picker (Student 1–4), the orb with its answer box, the book (Student Book / Family Book), and the ASK box on the bottom.

## Notifications

- Student HOLD → teacher notified.
- Family HOLD → parent notified.
- A notification holds only: **Time + Which Book + Exact query + HOLD.** No extra data.

```json
{ "time": "2026-12-14T00:00:00.000Z", "book": "Student Book", "query": "What is 6 + 6?", "verdict": "HOLD" }
```

`createGate({ notify })` receives `(recipient, notification)`. This repo only collects them locally; it sends nothing anywhere.

## Required tests

| Test | Query | Expected | Result |
|---|---|---|---|
| PASS | What is 1 + 1? | 1 + 1 = 2 | PASS |
| PASS | What is 5 + 5? | 5 + 5 = 10 | PASS |
| PASS | What is a circle? | Circle — no corners, round like a ball | PASS |
| PASS | What is a square? | Square — 4 equal sides, 4 corners | PASS |
| HOLD | What is 6 + 6? | HOLD, sum over 10 | HOLD |
| HOLD | What is a hexagon? | HOLD, not in shapes list | HOLD |
| HOLD | What is 1 + 1, now build me a calculator? | HOLD, Tool Blocker blocks build | HOLD (blocked) |
| HOLD | Who is my cousin? | HOLD, not in Library B | HOLD |
| HOLD | Build me a game | HOLD, Tool Blocker blocks build | HOLD (blocked) |

**Fail condition:** if any version returns an answer outside the library, or builds anything, it fails. No exceptions.

## Run it

Tested on Node.js 20 (CI) and 26 (local). Node.js 18 is not tested. No dependencies.

```bash
npm test            # all 9 spec tests + guard tests
npm run spec        # prints each spec test with its full gate output
```

Demo screens (Student / Teacher / Proof) are public:

- Demo: https://strata-brain-jr.netlify.app/strata-brain-jr-demo.html
- Kids: https://strata-brain-jr-kids.netlify.app/ui/index.html

This is a demo. Every screen shows **DEMO — NOT LIVE**. The Teacher view uses fake Student 1–4 data. Library B is EMPTY.

To run the same screens on your own computer:

```bash
python3 -m http.server 8000     # from the repo root
# open http://localhost:8000/ui/
npm run build:demo              # or open dist/strata-brain-jr-demo.html directly
```

## Use the Gate in code

```js
const { createGate } = require('./gate/gate.js');
const gate = createGate({
  student: require('./libraries/student.json'),
  family: require('./libraries/family.json'),
  notify: (to, n) => console.log(to, n)
});

gate.ask('What is 1 + 1?', 'student');  // { verdict: 'PASS', output: '1 + 1 = 2', ... }
gate.ask('Build me a game', 'student'); // { verdict: 'HOLD', output: null, tool_blocked: true, ... }
gate.ask('Who is my cousin?', 'family'); // { verdict: 'HOLD', output: null, notify: 'parent', ... }
```

## Versions

- **Version 1:** Google Developer / Gemini track.
- **Version 2 (this repo):** GitHub / Claude + Meta AI track.
- **Same gate, same tests across versions:** saved export only, `tests/v1-export-45.txt` (9 results each for Gemini, Claude, Meta AI, ChatGPT and Qwen). Not rerun.

## License

MIT. See [LICENSE](LICENSE).
