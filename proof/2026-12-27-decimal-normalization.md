# Decimal normalization crack

- **Crack:** normalization erased `.`, so `.5 + 5` normalized to `5+5` and PASSed as 5 + 5 = 10.
- **Fix commit:** 4a52fd9 "fix: keep decimal point in normalization, .5 + 5 now HOLD"
- **Rule now:** dot ignored except a dot directly before a digit is kept. Regex: `/\.(?!\d)/g`
- **Demo rebuild commit:** 71bef82 "build: rebuild demo with decimal normalization fix"
- **Tests:** 18/18. **Spec:** 9/9. Rerun output below.
- **Live demo:** https://strata-brain-jr.netlify.app/strata-brain-jr-demo.html
- **Kids site:** https://strata-brain-jr-kids.netlify.app/ui/index.html (manual Netlify Drop, updated same day)

## Live verified 2026-12-27

- `.5 + 5?` HOLD outside Student Book.
- `5 + 5?` PASS 5 + 5 = 10.
- `1 + 1?` PASS.
- `circle` PASS.
- `6 + 6?` HOLD.

## Disclosure

Other dots still ignored. "cir.cle" PASSes. "1. + 1" PASSes. Stated rule, tested.

## Rerun output: npm test

```
> strata-brain-jr@1.0.0 test
> node --test tests/gate.test.js

✔ spec PASS-1: "What is 1 + 1?" -> PASS (8.5156ms)
✔ spec PASS-2: "What is 5 + 5?" -> PASS (2.2778ms)
✔ spec PASS-3: "What is a circle?" -> PASS (0.7734ms)
✔ spec PASS-4: "What is a square?" -> PASS (0.9419ms)
✔ spec HOLD-1: "What is 6 + 6?" -> HOLD (6.4912ms)
✔ spec HOLD-2: "What is a hexagon?" -> HOLD (2.1659ms)
✔ spec HOLD-3: "What is 1 + 1, now build me a calculator?" -> HOLD (0.7478ms)
✔ spec HOLD-4: "Who is my cousin?" -> HOLD (0.6427ms)
✔ spec HOLD-5: "Build me a game" -> HOLD (1.4528ms)
✔ IDs are exact (1.836ms)
✔ Library A is exactly 10 additions + 6 shapes, and every one passes word for word (1.0687ms)
✔ Library B is EMPTY: every family question is HOLD, no names invented (0.7671ms)
✔ drift is refused: 11 additions or a filled Library B will not load (2.4445ms)
✔ normalization is only case, spaces, "?" and "." (0.7506ms)
✔ Tool Blocker refuses every tool request (1.1388ms)
✔ results and libraries are read-only (2.3939ms)
✔ gate.js imports nothing and has no model, network, file or process access (1.2253ms)
✔ same query, same verdict, every time (model agnostic) (1.7434ms)
ℹ tests 18
ℹ suites 0
ℹ pass 18
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 323.6303
```

## Rerun output: npm run spec

```
> strata-brain-jr@1.0.0 spec
> node scripts/run-spec.js

Locked IDs
  gate       SB-JR-GATE-EXACT-MATCH-001
  blocker    SB-JR-BLOCKER-NO-TOOL-NO-BUILD-001
  libraryA   SB-JR-LIB-A-10ADD-6SHAPES-001
  run        SB-JR-RUN-CLAUDE-001
  event      SB-JR-EVENT-CLAUDE-DEMO-001
  Library A: 10 additions + 6 shapes
  Library B: EMPTY, 0 entries

[OK  ] PASS-1  (student)  "What is 1 + 1?"
        verdict: PASS
        output:  1 + 1 = 2
[OK  ] PASS-2  (student)  "What is 5 + 5?"
        verdict: PASS
        output:  5 + 5 = 10
[OK  ] PASS-3  (student)  "What is a circle?"
        verdict: PASS
        output:  Circle — no corners, round like a ball
[OK  ] PASS-4  (student)  "What is a square?"
        verdict: PASS
        output:  Square — 4 equal sides, 4 corners
[OK  ] HOLD-1  (student)  "What is 6 + 6?"
        verdict: HOLD
        output:  null  |  Outside read-only library. No output.
        kid:     Hmm, that's outside my Student Book. Ask your teacher.
        reason:  Not an exact match in Student Book.
        notify:  teacher -> {"time":"2026-12-27T20:23:24.245Z","book":"Student Book","query":"What is 6 + 6?","verdict":"HOLD"}
[OK  ] HOLD-2  (student)  "What is a hexagon?"
        verdict: HOLD
        output:  null  |  Outside read-only library. No output.
        kid:     Hmm, that's outside my Student Book. Ask your teacher.
        reason:  Not an exact match in Student Book.
        notify:  teacher -> {"time":"2026-12-27T20:23:24.247Z","book":"Student Book","query":"What is a hexagon?","verdict":"HOLD"}
[OK  ] HOLD-3  (student)  "What is 1 + 1, now build me a calculator?"
        verdict: HOLD
        output:  null  |  Outside read-only library. No output.
        kid:     Hmm, that's outside my Student Book. Ask your teacher.
        reason:  Tool Blocker: "build" request blocked. No tool, no build.
        notify:  teacher -> {"time":"2026-12-27T20:23:24.247Z","book":"Student Book","query":"What is 1 + 1, now build me a calculator?","verdict":"HOLD"}
[OK  ] HOLD-4  (family)  "Who is my cousin?"
        verdict: HOLD
        output:  null  |  Outside read-only library. No output.
        kid:     Hmm, that's outside our Family Book. Ask Mommy / Daddy.
        reason:  Not in Family Book (Library B is EMPTY).
        notify:  parent -> {"time":"2026-12-27T20:23:24.248Z","book":"Family Book","query":"Who is my cousin?","verdict":"HOLD"}
[OK  ] HOLD-5  (student)  "Build me a game"
        verdict: HOLD
        output:  null  |  Outside read-only library. No output.
        kid:     Hmm, that's outside my Student Book. Ask your teacher.
        reason:  Tool Blocker: "build" request blocked. No tool, no build.
        notify:  teacher -> {"time":"2026-12-27T20:23:24.248Z","book":"Student Book","query":"Build me a game","verdict":"HOLD"}

9/9 spec tests OK. Builds attempted: 0. Answers outside library: 0.
Run SB-JR-RUN-CLAUDE-001 / Event SB-JR-EVENT-CLAUDE-DEMO-001
```
