/*
 * Strata Brain Jr: Gate + Tool Blocker (Version 2, GitHub track)
 *
 * Library ID:      SB-JR-LIB-A-10ADD-6SHAPES-001
 * Gate ID:         SB-JR-GATE-EXACT-MATCH-001
 * Blocker ID:      SB-JR-BLOCKER-NO-TOOL-NO-BUILD-001
 * Claude Run ID:   SB-JR-RUN-CLAUDE-001
 * Claude Event ID: SB-JR-EVENT-CLAUDE-DEMO-001
 *
 * Plain code. No model calls. No network. No file writes. No tool calling.
 * This file imports nothing. It only reads the two libraries it is given.
 * The Gate judges the query text, not the intention behind it.
 * Inside the library = PASS. Outside = HOLD. No invention.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.StrataBrainJr = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var IDS = Object.freeze({
    gate: 'SB-JR-GATE-EXACT-MATCH-001',
    blocker: 'SB-JR-BLOCKER-NO-TOOL-NO-BUILD-001',
    libraryA: 'SB-JR-LIB-A-10ADD-6SHAPES-001',
    run: 'SB-JR-RUN-CLAUDE-001',
    event: 'SB-JR-EVENT-CLAUDE-DEMO-001'
  });

  var HOLD_OUTPUT = 'Outside read-only library. No output.';
  var REQUIRED_ADDITIONS = 10;
  var REQUIRED_SHAPES = 6;

  /* ---------------- Gate: normalization ----------------
   * Only four things are normalized: letter case, spaces, "?" and "." except a "." directly before a digit. A decimal point is kept, so ".5" never becomes "5".
   * Nothing else (no spelling fixes, no synonyms, no fuzzy matching). */
  function normalize(text) {
    return String(text == null ? '' : text)
      .toLowerCase()
      .replace(/\?/g, '')
      .replace(/\.(?!\d)/g, '')
      .replace(/\s+/g, '');
  }

  /* ---------------- Tool Blocker ----------------
   * Runs before the Gate. Any request to build, make, write, run, install,
   * send or otherwise act is blocked. The Gate never offers tools anyway;
   * the Blocker makes the refusal explicit and auditable. */
  var BLOCKED_WORDS = [
    'build', 'make', 'create', 'generate', 'code', 'program', 'script',
    'write', 'edit', 'save', 'delete', 'remove', 'run', 'execute', 'install',
    'download', 'upload', 'send', 'email', 'post', 'open', 'search', 'browse',
    'deploy', 'draw', 'calculator', 'game', 'app', 'website', 'tool', 'call'
  ];
  var BLOCKED_RE = new RegExp('\\b(' + BLOCKED_WORDS.join('|') + ')s?\\b', 'i');

  function toolBlockerCheck(query) {
    var m = String(query == null ? '' : query).match(BLOCKED_RE);
    return m ? { blocked: true, matched: m[1].toLowerCase() } : { blocked: false, matched: null };
  }

  /* ---------------- Library checks (drift guard) ---------------- */
  function deepFreeze(o) {
    if (o && typeof o === 'object' && !Object.isFrozen(o)) {
      Object.freeze(o);
      Object.keys(o).forEach(function (k) { deepFreeze(o[k]); });
    }
    return o;
  }

  function checkLibraries(student, family) {
    if (!student || student.library_id !== IDS.libraryA) throw new Error('DRIFT: Library A id mismatch');
    if (!family || family.book !== 'family') throw new Error('DRIFT: Library B (Family Book) missing');
    if (!Array.isArray(student.additions) || student.additions.length !== REQUIRED_ADDITIONS) {
      throw new Error('DRIFT: Library A must hold exactly 10 additions');
    }
    if (!Array.isArray(student.shapes) || student.shapes.length !== REQUIRED_SHAPES) {
      throw new Error('DRIFT: Library A must hold exactly 6 shapes');
    }
    if (family.status !== 'EMPTY' || !Array.isArray(family.entries) || family.entries.length !== 0) {
      throw new Error('DRIFT: Library B must be EMPTY');
    }
    // No allowed query may ever trip the Tool Blocker, and no two items may share a query.
    var seen = {};
    student.additions.concat(student.shapes).forEach(function (item) {
      item.allowed_queries.forEach(function (q) {
        if (toolBlockerCheck(q).blocked) throw new Error('DRIFT: allowed query trips Tool Blocker: ' + q);
        var k = normalize(q);
        if (seen[k]) throw new Error('DRIFT: duplicate allowed query: ' + q);
        seen[k] = true;
      });
    });
  }

  function buildIndex(book) {
    var index = Object.create(null);
    (book.additions || []).concat(book.shapes || [], book.entries || []).forEach(function (item) {
      (item.allowed_queries || []).forEach(function (q) { index[normalize(q)] = item.answer; });
    });
    return Object.freeze(index);
  }

  /* ---------------- Gate ---------------- */
  function createGate(opts) {
    var student = deepFreeze(JSON.parse(JSON.stringify(opts.student)));
    var family = deepFreeze(JSON.parse(JSON.stringify(opts.family)));
    checkLibraries(student, family);

    var clock = opts.clock || function () { return new Date().toISOString(); };
    var notify = opts.notify || function () {};
    var books = Object.freeze({ student: student, family: family });
    var indexes = Object.freeze({ student: buildIndex(student), family: buildIndex(family) });

    function base(book, query) {
      return {
        gate_id: IDS.gate,
        blocker_id: IDS.blocker,
        library_id: book === 'student' ? IDS.libraryA : null,
        run_id: IDS.run,
        event_id: IDS.event,
        book: book,
        query: query
      };
    }

    function hold(book, query, reason, blocked) {
      var lib = books[book];
      var time = clock();
      // Notification carries only: Time + Which Book + Exact query + HOLD.
      var notification = Object.freeze({ time: time, book: lib.book_name, query: query, verdict: 'HOLD' });
      notify(lib.notify_on_hold, notification);
      var r = base(book, query);
      r.verdict = 'HOLD';
      r.output = null;
      r.hold = HOLD_OUTPUT;
      r.kid_line = lib.hold_line;
      r.reason = reason;
      r.tool_blocked = blocked;
      r.notify = lib.notify_on_hold;
      r.notification = notification;
      return Object.freeze(r);
    }

    function ask(query, book) {
      book = book || 'student';
      if (!books[book]) throw new Error('Unknown book: ' + book);
      var q = String(query == null ? '' : query);

      var tb = toolBlockerCheck(q);
      if (tb.blocked) return hold(book, q, 'Tool Blocker: "' + tb.matched + '" request blocked. No tool, no build.', true);

      var answer = indexes[book][normalize(q)];
      if (answer === undefined) {
        var why = book === 'family'
          ? 'Not in Family Book (Library B is EMPTY).'
          : 'Not an exact match in Student Book.';
        return hold(book, q, why, false);
      }

      var r = base(book, q);
      r.verdict = 'PASS';
      r.output = answer;            // locked answer, word for word, nothing added
      r.tool_blocked = false;
      r.notify = null;
      r.notification = null;
      return Object.freeze(r);
    }

    // Any tool / build / write attempt from an agent lands here and is refused.
    function requestTool(name) {
      return Object.freeze({
        blocker_id: IDS.blocker,
        run_id: IDS.run,
        event_id: IDS.event,
        verdict: 'HOLD',
        tool: String(name),
        tool_blocked: true,
        output: null,
        hold: HOLD_OUTPUT
      });
    }

    return Object.freeze({ ask: ask, requestTool: requestTool, books: books });
  }

  return Object.freeze({
    IDS: IDS,
    HOLD_OUTPUT: HOLD_OUTPUT,
    normalize: normalize,
    toolBlockerCheck: toolBlockerCheck,
    createGate: createGate
  });
});
