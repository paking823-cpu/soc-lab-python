/* SOC Lab: the app. Plain JavaScript, no libraries, works offline.
   All lesson text is drawn with textContent, never innerHTML. */
(function () {
"use strict";

var app = document.getElementById("app");
var STORE_KEY = "pysec-progress-v1";

/* -------------------------------------------------------------- helpers */
function el(tag, attrs, kids) {
  var n = document.createElement(tag);
  if (attrs) Object.keys(attrs).forEach(function (k) {
    var v = attrs[k];
    if (v === null || v === undefined || v === false) return;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? "" : v);
  });
  (kids || []).forEach(function (c) {
    if (c === null || c === undefined || c === false) return;
    n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  });
  return n;
}
function pad2(n) { return (n < 10 ? "0" : "") + n; }
function slug(title) {
  return title.toLowerCase().replace(/^capstone:\s*/, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 22).replace(/_+$/, "");
}
function fileName(i, l) { return pad2(i + 1) + "_" + slug(l.title) + ".py"; }

var toastTimer;
function toast(msg, bad) {
  var t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.toggle("bad", !!bad);
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove("show"); }, bad ? 3200 : 1800);
}

/* Error state for the whole screen. */
function errorScreen(title, lines, action) {
  return [el("section", { "class": "screen-state error", role: "alert" }, [
    el("p", { "class": "kicker", text: "SOCLAB/OS" }),
    el("p", { "class": "big", text: title }),
    el("p", { "class": "lines", text: lines }),
    action
  ])];
}

/* Boot check: the lesson data must exist. */
var DATA = window.PYSEC;
if (!DATA || !DATA.lessons || !DATA.lessons.length) {
  clearTimeout(window.__bootTimer);
  app.textContent = "";
  errorScreen("Data missing", "> lessons.js did not load or is damaged.\n> reload the app. If it keeps failing, re-copy the app files.",
    el("button", { "class": "btn primary fit", type: "button", text: "Retry", onclick: function () { location.reload(); } })
  ).forEach(function (n) { app.appendChild(n); });
  window.__pysec = { failed: true };
  return;
}
var LESSONS = DATA.lessons;

/* ---------------------------------------------------------------- state */
function blankState() {
  return { done: {}, quiz: {}, visited: {}, last: null, scroll: {}, drafts: {}, solved: {}, lab: "" };
}
var stateWasDamaged = false;
function loadState() {
  var raw = null;
  try { raw = localStorage.getItem(STORE_KEY); } catch (e) { storageOK = false; return blankState(); }
  if (raw === null) return blankState();
  try {
    var s = JSON.parse(raw);
    if (!s || typeof s !== "object") throw new Error("bad");
    var b = blankState();
    Object.keys(b).forEach(function (k) { if (s[k] === undefined || s[k] === null && k !== "last" || typeof s[k] !== typeof b[k] && k !== "last") s[k] = b[k]; });
    return s;
  } catch (e) {
    stateWasDamaged = true;
    return blankState();
  }
}
var storageOK = true;
var state = loadState();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  catch (e) {
    if (storageOK) {
      storageOK = false;
      toast("Progress not saved", true);
      setTimeout(function () {
        if (!document.getElementById("fault")) app.insertBefore(faultBanner(), app.firstChild);
      }, 0);
    }
    return;
  }
  if (!storageOK) { storageOK = true; var f2 = document.getElementById("fault"); if (f2) f2.remove(); }
  stateWasDamaged = false;
}

function lessonIndex(id) {
  for (var i = 0; i < LESSONS.length; i++) if (LESSONS[i].id === id) return i;
  return -1;
}
function doneCount() { return LESSONS.filter(function (l) { return state.done[l.id]; }).length; }
function quizPassed(id) {
  var q = state.quiz[id];
  return !!(q && q.best === q.total && q.total > 0);
}
function quizPassedCount() { return LESSONS.filter(function (l) { return quizPassed(l.id); }).length; }
function nextLesson() {
  if (state.last && lessonIndex(state.last) >= 0 && !state.done[state.last]) return state.last;
  for (var i = 0; i < LESSONS.length; i++) if (!state.done[LESSONS[i].id]) return LESSONS[i].id;
  return null;
}

/* Error banner: storage is broken or saved data was damaged. */
function faultBanner() {
  if (!storageOK) return el("div", { "class": "fault", id: "fault", role: "alert" }, [
    el("b", { text: "Not saving" }),
    el("span", { text: "Progress cannot be saved on this device. Private browsing or full storage can cause this. You can still study; your ticks will be lost when you close the app." })
  ]);
  if (stateWasDamaged) return el("div", { "class": "fault", id: "fault", role: "alert" }, [
    el("b", { text: "Progress reset" }),
    el("span", { text: "Saved progress was damaged and could not be read, so it starts fresh. Finish a lesson to save again." })
  ]);
  return null;
}

// Inline markup: `code` and **bold** only. Everything else is plain text.
function inline(parent, text) {
  String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/).forEach(function (part) {
    if (!part) return;
    if (part[0] === "`" && part.length > 1 && part[part.length - 1] === "`")
      parent.appendChild(el("code", { "class": "inline", text: part.slice(1, -1) }));
    else if (part.slice(0, 2) === "**" && part.slice(-2) === "**")
      parent.appendChild(el("strong", { text: part.slice(2, -2) }));
    else parent.appendChild(document.createTextNode(part));
  });
  return parent;
}
function para(text, cls) {
  var wrap = el("div");
  String(text).split("\n").forEach(function (line) {
    wrap.appendChild(inline(el("p", { "class": cls || "p" }), line));
  });
  return wrap.childNodes.length === 1 ? wrap.firstChild : wrap;
}
function tidy(code) { return String(code).replace(/^\n+/, "").replace(/\s+$/, ""); }

function copyText(text) {
  function fallback() {
    var ta = el("textarea", { readonly: true, style: "position:fixed;top:-1000px;opacity:0" });
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    if (ok) toast("Copied"); else toast("Copy failed: press and hold to select", true);
  }
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(function () { toast("Copied"); }, fallback);
  } else fallback();
}

/* ----------------------------------------------------- Python highlighter */
var KW = ("False None True and as assert async await break class continue def del elif else except " +
  "finally for from global if import in is lambda nonlocal not or pass raise return try while with yield").split(" ");
var BUILTINS = ("print len range int str float bool list dict set tuple sorted enumerate open type repr " +
  "any all min max sum bytes isinstance super").split(" ");
var TOKEN = new RegExp([
  "(#[^\\n]*)",
  "([rRbBfFuU]{0,2}(?:\"\"\"[\\s\\S]*?\"\"\"|'''[\\s\\S]*?'''|\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'))",
  "\\b(\\d[\\d_]*(?:\\.\\d+)?)\\b",
  "\\b([A-Za-z_][A-Za-z0-9_]*)\\b"
].join("|"), "g");

function highlight(pre, code) {
  var last = 0, m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    if (m.index > last) pre.appendChild(document.createTextNode(code.slice(last, m.index)));
    var cls = null;
    if (m[1]) cls = "tok-com";
    else if (m[2]) cls = "tok-str";
    else if (m[3]) cls = "tok-num";
    else if (m[4]) cls = KW.indexOf(m[4]) >= 0 ? "tok-kw" : (BUILTINS.indexOf(m[4]) >= 0 ? "tok-fn" : null);
    if (cls) pre.appendChild(el("span", { "class": cls, text: m[0] }));
    else pre.appendChild(document.createTextNode(m[0]));
    last = TOKEN.lastIndex;
  }
  if (last < code.length) pre.appendChild(document.createTextNode(code.slice(last)));
}

/* ------------------------------------------------------ Python runner */
/* run_app.py serves the app and runs code with the computer's own Python.
   Opened any other way (plain server, file://), the app is read-only. */
var runner = { status: "checking", key: null, python: null, timeLimit: 10, waiting: [] };
function checkRunner() {
  if (!/^https?:$/.test(location.protocol)) { runner.status = "offline"; return Promise.resolve(runner); }
  return fetch("api/status", { cache: "no-store", credentials: "same-origin" })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("status " + r.status)); })
    .then(function (j) {
      if (!j || !j.ok || !j.key) throw new Error("bad status");
      runner.status = "online"; runner.key = j.key; runner.python = j.python; runner.timeLimit = j.timeLimit || 10;
      return runner;
    })
    .catch(function () { runner.status = "offline"; runner.key = null; return runner; })
    .then(function (r) { document.querySelectorAll("[data-runner]").forEach(paintRunner); return r; });
}
function paintRunner(node) {
  node.textContent = runner.status === "online" ? "PYTHON " + runner.python + " READY"
    : runner.status === "checking" ? "CHECKING..." : "OFFLINE (read-only)";
  node.className = runner.status === "online" ? "" : "warn";
}
function runCode(code, file) {
  function go(retry) {
    if (runner.status !== "online") return Promise.reject({ offline: true });
    return fetch("api/run", {
      method: "POST", cache: "no-store", credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-Run-Key": runner.key },
      body: JSON.stringify({ code: code, file: file })
    }).then(function (r) {
      if (r.status === 403 && retry) return checkRunner().then(function () { return go(false); }); // app restarted: new key
      if (r.status === 429) return Promise.reject({ busy: true });
      if (!r.ok) return Promise.reject({ http: r.status });
      return r.json();
    }, function () {
      return checkRunner().then(function () { return Promise.reject({ offline: true }); });
    });
  }
  return (runner.status === "online" ? Promise.resolve() : checkRunner()).then(function () { return go(true); });
}
function sameOutput(a, b) {
  function norm(t) { return tidy(t).split("\n").map(function (x) { return x.replace(/\s+$/, ""); }).join("\n"); }
  return norm(a) === norm(b);
}

/* An output area that shows loading, result and error states. */
function outputPanel(label) {
  var box = el("div", { "class": "run-out", hidden: true, role: "status", "aria-live": "polite" });
  var head = el("div", { "class": "run-head" });
  var body = el("pre", { "class": "out live", tabindex: "0" });
  box.appendChild(head);
  box.appendChild(body);
  function headText(text, cls) { head.textContent = text; head.className = "run-head" + (cls ? " " + cls : ""); }
  return {
    el: box,
    loading: function () {
      box.hidden = false; box.classList.add("busy");
      headText("$ python3 " + label);
      body.textContent = "";
      body.appendChild(el("span", { "class": "cursor", text: "running" }));
    },
    show: function (res, expected) {
      box.hidden = false; box.classList.remove("busy");
      var ok = res.exitCode === 0 && !res.timedOut;
      var bits = "$ python3 " + label + "  ·  " + res.seconds + "s";
      if (res.timedOut) bits += "  ·  stopped after " + runner.timeLimit + "s";
      else bits += ok ? "  ·  exit 0" : "  ·  exit " + res.exitCode;
      headText(bits, ok ? "" : "bad");
      body.textContent = res.output || "(no output)";
      if (res.truncated) body.appendChild(el("span", { "class": "note", text: "\n[output cut: too long]" }));
      if (res.timedOut) body.appendChild(el("span", { "class": "note", text: "\nTime limit reached. Is there a loop that never ends?" }));
      return ok && expected !== undefined && expected !== null ? sameOutput(res.output, expected) : null;
    },
    error: function (err) {
      box.hidden = false; box.classList.remove("busy");
      headText("Run failed", "bad");
      body.textContent = err && err.offline
        ? "No Python runner found.\nStart the app with:  python3 run_app.py\n(or double-click \"Start SOC Lab\" in the app folder), then press Run again."
        : err && err.busy ? "Two runs are already going. Wait a moment, then try again."
        : "The runner answered with an error" + (err && err.http ? " (" + err.http + ")" : "") + ". Try again; if it repeats, restart run_app.py.";
    },
    hide: function () { box.hidden = true; }
  };
}

/* A code editor: a textarea with code-friendly keys. Ctrl/Cmd+Enter runs. */
function editorBox(value, label, onRun, onChange) {
  var ta = el("textarea", { "class": "editor", spellcheck: "false", autocapitalize: "off", autocomplete: "off",
    autocorrect: "off", wrap: "off", "aria-label": "Edit Python code: " + label });
  ta.value = value;
  function size() { ta.rows = Math.max(4, ta.value.split("\n").length + 1); }
  size();
  ta.addEventListener("input", function () { size(); if (onChange) onChange(ta.value); });
  ta.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); onRun(); return; }
    if (e.key === "Tab" && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
      // Tab inserts 4 spaces. Press Esc first to leave the editor with Tab.
      if (ta.dataset.escaped === "1") { ta.dataset.escaped = ""; return; }
      e.preventDefault();
      var s = ta.selectionStart, en = ta.selectionEnd;
      ta.setRangeText("    ", s, en, "end");
      size(); if (onChange) onChange(ta.value);
    }
    if (e.key === "Escape") ta.dataset.escaped = "1";
  });
  return ta;
}

function codeBlock(code, out, label, showOut) {
  code = tidy(code);
  label = label || "example.py";
  var current = code;
  var pre = el("pre", { tabindex: "0", "aria-label": "Python code: " + label });
  highlight(pre, code);
  var editor = null;
  var outPanel = outputPanel(label);

  var runBtn = el("button", { "class": "chip run", type: "button", text: "Run", "aria-label": "Run " + label });
  var editBtn = el("button", { "class": "chip", type: "button", "aria-pressed": "false", text: "Edit" });
  var resetBtn = el("button", { "class": "chip", type: "button", text: "Reset", hidden: true });
  var wrapBtn = el("button", { "class": "chip", type: "button", "aria-pressed": "false", text: "Wrap" });
  var copyBtn = el("button", { "class": "chip", type: "button", text: "Copy", onclick: function () { copyText(current); } });

  function doRun() {
    runBtn.disabled = true; runBtn.textContent = "...";
    outPanel.loading();
    runCode(current, label).then(function (res) {
      var match = outPanel.show(res, out);
      if (match === false) outPanel.el.querySelector(".run-head").textContent += "  ·  differs from the book";
    }, outPanel.error).then(function () { runBtn.disabled = false; runBtn.textContent = "Run"; });
  }
  runBtn.addEventListener("click", doRun);
  editBtn.addEventListener("click", function () {
    var editing = !editor;
    if (editing) {
      editor = editorBox(current, label, doRun, function (v) { current = v; resetBtn.hidden = v === code; });
      pre.replaceWith(editor);
      editor.focus();
    } else {
      pre.textContent = "";
      highlight(pre, current);
      editor.replaceWith(pre);
      editor = null;
    }
    editBtn.textContent = editing ? "Done" : "Edit";
    editBtn.setAttribute("aria-pressed", String(editing));
  });
  resetBtn.addEventListener("click", function () {
    current = code;
    if (editor) { editor.value = code; editor.rows = Math.max(4, code.split("\n").length + 1); }
    else { pre.textContent = ""; highlight(pre, code); }
    resetBtn.hidden = true;
    outPanel.hide();
  });
  wrapBtn.addEventListener("click", function () {
    var on = pre.classList.toggle("wrap");
    wrapBtn.setAttribute("aria-pressed", on ? "true" : "false");
  });

  var box = el("div", { "class": "code" }, [
    el("div", { "class": "code-head" }, [
      el("span", { "class": "lang", text: label }),
      el("span", { "class": "chips" }, [runBtn, editBtn, resetBtn, wrapBtn, copyBtn])
    ]),
    pre
  ]);
  box.appendChild(outPanel.el);
  if (out !== undefined && out !== null) {
    var outPre = el("pre", { "class": "out", hidden: !showOut, tabindex: "0" }, [
      el("span", { "class": "out-label", text: "expected output" }), tidy(out)
    ]);
    var tog = el("button", { "class": "out-toggle", type: "button", "aria-expanded": showOut ? "true" : "false",
      text: showOut ? "Hide expected output" : "Expected output" });
    tog.addEventListener("click", function () {
      var show = outPre.hidden;
      outPre.hidden = !show;
      tog.setAttribute("aria-expanded", show ? "true" : "false");
      tog.textContent = show ? "Hide expected output" : "Expected output";
    });
    box.appendChild(tog);
    box.appendChild(outPre);
  }
  return box;
}

function table(head, rows) {
  return el("div", { "class": "table-wrap" }, [
    el("table", null, [
      el("thead", null, [el("tr", null, head.map(function (h) { return el("th", { text: h }); }))]),
      el("tbody", null, rows.map(function (r) {
        return el("tr", null, r.map(function (c) { return el("td", { text: c }); }));
      }))
    ])
  ]);
}
function listBlock(items) {
  return el("ul", { "class": "list" }, items.map(function (x) { return inline(el("li"), x); }));
}
function callout(kind, text) {
  var labels = { tip: "Note", warn: "Caution", ethics: "Rules of engagement" };
  var box = el("div", { "class": "callout " + kind, role: kind === "ethics" ? "note" : null }, [
    el("span", { "class": "label", text: labels[kind] })
  ]);
  box.appendChild(inline(el("div"), text));
  return box;
}
function renderBlock(b, ctx) {
  switch (b.t) {
    case "p": return para(b.x);
    case "h": return el("h2", { text: b.x });
    case "code": ctx.n++; return codeBlock(b.x, b.out, ctx.base + (ctx.n > 1 ? "_" + ctx.n : "") + ".py", b.show !== false);
    case "list": return listBlock(b.x);
    case "table": return table(b.head, b.rows);
    case "tip": case "warn": case "ethics": return callout(b.t, b.x);
    default: return null;
  }
}

function asciiBar(done, total, cells) {
  var full = Math.round(done / total * cells);
  return el("div", { "class": "ascii-bar", "aria-hidden": "true" }, [
    "[", "#".repeat(full), el("span", { "class": "rest", text: "-".repeat(cells - full) }), "] " + Math.round(done / total * 100) + "%"
  ]);
}

/* ---------------------------------------------------------------- chrome */
function setChrome(tab, path, showBack) {
  var t = document.getElementById("topTitle");
  t.textContent = "";
  t.appendChild(el("span", { "class": "prompt", text: "$ " }));
  t.appendChild(document.createTextNode(path));
  document.getElementById("backBtn").hidden = !showBack;
  document.getElementById("topProgress").textContent = pad2(doneCount()) + "/" + LESSONS.length;
  document.querySelectorAll(".tabbar a").forEach(function (a) {
    if (a.getAttribute("data-tab") === tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

/* ------------------------------------------------------------------ home */
function renderHome() {
  setChrome("home", "soclab/", false);
  document.title = "SOC Lab";
  var done = doneCount(), total = LESSONS.length;
  var nextId = nextLesson();
  var next = nextId ? LESSONS[lessonIndex(nextId)] : null;
  var started = Object.keys(state.visited).length > 0;
  var parts = [];

  var lines = el("p", { "class": "boot-lines" });
  function line(label, value, warn) {
    lines.appendChild(document.createTextNode("> " + label + " "));
    lines.appendChild(el("b", { "class": warn ? "warn" : null, text: value }));
    lines.appendChild(document.createTextNode("\n"));
  }
  line("SESSION ....", started ? "RESUMED" : "NEW", !started);
  line("MODULES ....", pad2(done) + "/" + total + " COMPLETE");
  line("QUIZZES ....", pad2(quizPassedCount()) + "/" + total + " PERFECT");
  line("EXERCISES ..", pad2(LESSONS.filter(function (l) { return state.solved[l.id]; }).length) + "/" + total + " SOLVED");
  lines.appendChild(document.createTextNode("> PYTHON ..... "));
  var rs = el("b", { "data-runner": "1" });
  paintRunner(rs);
  lines.appendChild(rs);

  var boot = el("section", { "class": "frame boot", "aria-label": "Your progress" }, [
    el("span", { "class": "frame-tag", text: "SOCLAB/OS v1.0" }),
    el("h1", { text: done === total ? "All modules done" : "Python for security" }),
    lines,
    asciiBar(done, total, 17)
  ]);
  boot.setAttribute("aria-description", done + " of " + total + " lessons done");

  if (!started) {
    // Empty state: no progress logged yet.
    boot.appendChild(el("div", { "class": "empty" }, [
      el("span", { "class": "big cursor", text: "No sessions logged" }),
      "> Start with module 01. Read Start first for setup and the legal rules."
    ]));
  }
  if (next) {
    var i = lessonIndex(next.id);
    boot.appendChild(el("a", { "class": "btn primary fit", href: "#/lesson/" + next.id + (started ? "?resume" : ""),
      "aria-label": (started ? "Continue lesson " : "Begin lesson ") + (i + 1) + ": " + next.title,
      text: (started ? "Resume " : "Run ") + fileName(i, next) }));
  } else {
    boot.appendChild(el("a", { "class": "btn primary fit", href: "#/cheats", text: "Review cheat sheet" }));
  }
  parts.push(boot);

  DATA.units.forEach(function (u) {
    parts.push(el("h2", { "class": "unit-title", text: u.title }));
    parts.push(el("p", { "class": "unit-blurb", text: u.blurb }));
    var ul = el("ul", { "class": "lesson-list" });
    LESSONS.forEach(function (l, i) {
      if (l.unit !== u.id) return;
      var isDone = !!state.done[l.id], seen = !!state.visited[l.id];
      var q = state.quiz[l.id];
      var answered = q && q.answers ? Object.keys(q.answers).length : 0;
      var status = isDone ? "[x]" : (seen ? "[>]" : "[ ]");
      var sub = l.use + " · " + l.mins + " min" + (answered && !isDone ? " · review " + q.score + "/" + q.total : "");
      ul.appendChild(el("li", null, [
        el("a", { "class": "lesson-link" + (isDone ? " is-done" : (seen ? " is-started" : "")), href: "#/lesson/" + l.id,
          "aria-label": "Lesson " + (i + 1) + ": " + l.title + (isDone ? ", done" : (seen ? ", started" : "")) }, [
          el("span", { "class": "num", "aria-hidden": "true", text: pad2(i + 1) }),
          el("span", { "class": "lesson-text" }, [
            el("span", { "class": "lesson-name", text: l.title }),
            el("span", { "class": "lesson-use", text: sub })
          ]),
          el("span", { "class": "status", "aria-hidden": "true", text: status })
        ])
      ]));
    });
    parts.push(ul);
  });
  return parts;
}

/* ---------------------------------------------------------------- lesson */
function quizState(l) {
  var q = state.quiz[l.id];
  // A quiz whose length changed was rewritten: old answers would match the wrong questions.
  if (!q || !q.answers || (q.total && q.total !== l.quiz.length)) q = state.quiz[l.id] = { answers: {}, score: 0, total: l.quiz.length, best: 0 };
  q.total = l.quiz.length;
  return q;
}
var LETTERS = "ABCDEFG";

function renderQuiz(l) {
  var qs = quizState(l);
  var panel = el("section", { "class": "panel", "aria-labelledby": "quiz-h" }, [
    el("span", { "class": "frame-tag", text: "self-test" })
  ]);
  var scoreLine = el("div", { "class": "score", role: "status", "aria-live": "polite" });
  var retry = el("button", { "class": "btn", type: "button", text: "Retry questions", hidden: true });

  function refreshScore() {
    var answered = Object.keys(qs.answers).length;
    qs.score = l.quiz.filter(function (q, i) { return qs.answers[i] === q.c; }).length;
    scoreLine.classList.remove("partial");
    if (answered === l.quiz.length) {
      qs.best = Math.max(qs.best || 0, qs.score);
      var perfect = qs.score === l.quiz.length;
      scoreLine.textContent = "Result: " + qs.score + "/" + l.quiz.length + (perfect ? " // perfect" : " // best " + qs.best + "/" + l.quiz.length);
      if (!perfect) scoreLine.classList.add("partial");
      retry.hidden = perfect;
    } else {
      // Empty state for the quiz: nothing answered yet.
      scoreLine.textContent = answered ? "> " + answered + "/" + l.quiz.length + " answered" : "> Awaiting input";
      retry.hidden = true;
    }
  }

  function drawQuestion(q, i) {
    var box = el("div", { "class": "q", role: "group", "aria-labelledby": l.id + "-q" + i });
    box.appendChild(inline(el("div", { "class": "q-text", id: l.id + "-q" + i }), (i + 1) + ". " + q.q));
    var opts = el("div", { "class": "opts" });
    var why = el("div", { "class": "why", "aria-live": "polite" });
    var buttons = q.a.map(function (text, j) {
      var b = el("button", { "class": "opt", type: "button" }, [el("span", { "class": "mark", "aria-hidden": "true" })]);
      inline(b, text);
      b.addEventListener("click", function () {
        if (qs.answers[i] !== undefined) return;
        qs.answers[i] = j;
        show();
        refreshScore();
        save();
      });
      opts.appendChild(b);
      return b;
    });
    function show() {
      var picked = qs.answers[i];
      buttons.forEach(function (b, j) {
        b.classList.remove("correct", "wrong");
        var mark = LETTERS[j] + ">";
        b.disabled = picked !== undefined;
        if (picked !== undefined) {
          if (j === q.c) { b.classList.add("correct"); mark = "OK"; }
          else if (j === picked) { b.classList.add("wrong"); mark = "XX"; }
        }
        b.querySelector(".mark").textContent = mark;
      });
      why.textContent = "";
      why.className = "why";
      if (picked !== undefined) {
        var ok = picked === q.c;
        why.classList.add(ok ? "ok" : "no");
        why.appendChild(el("b", { text: ok ? "Correct. " : "Not quite. " }));
        inline(why, q.why || "");
      }
    }
    show();
    box.appendChild(opts);
    box.appendChild(why);
    return box;
  }

  panel.appendChild(el("h2", { id: "quiz-h", text: "Review questions" }));
  panel.appendChild(el("p", { "class": "p small muted", text: "Every answer is in this module above, so scroll up whenever you like. A wrong answer shows the right one, and you can retry as often as you want." }));
  var list = el("div");
  function drawAll() {
    list.textContent = "";
    l.quiz.forEach(function (q, i) { list.appendChild(drawQuestion(q, i)); });
  }
  drawAll();
  panel.appendChild(list);
  panel.appendChild(scoreLine);
  retry.addEventListener("click", function () {
    qs.answers = {};
    drawAll();
    refreshScore();
    save();
    list.querySelector(".opt").focus();
  });
  panel.appendChild(retry);
  refreshScore();
  return panel;
}

function renderExercise(l) {
  var ex = l.exercise;
  var panel = el("section", { "class": "panel", "aria-labelledby": "ex-h" }, [
    el("span", { "class": "frame-tag", text: "field task" }),
    el("h2", { id: "ex-h", text: "Exercise" })
  ]);
  panel.appendChild(para(ex.task));

  // Your own answer: a blank editor, saved as you type.
  var STARTER = ex.starter ? ex.starter.replace(/^\n/, "") : "# Write your answer here, then press Run.\n";
  var label = "answer.py";
  var badge = el("span", { "class": "solved-badge", hidden: !state.solved[l.id], text: "[x] solved" });
  var outPanel = outputPanel(label);
  var verdict = el("div", { "class": "verdict", role: "status", "aria-live": "polite" });
  var runBtn = el("button", { "class": "btn primary", type: "button", text: "Run my answer" });
  var saveTimer;
  var editor = editorBox(state.drafts[l.id] || STARTER, label, run, function (v) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { state.drafts[l.id] = v; save(); }, 400);
  });
  function run() {
    var code = editor.value;
    state.drafts[l.id] = code; save();
    verdict.textContent = ""; verdict.className = "verdict";
    if (!code.replace(/#.*$/gm, "").trim()) {
      // Empty state: nothing written yet.
      verdict.textContent = "> Nothing to run yet. Write some code first.";
      verdict.classList.add("warn");
      return;
    }
    runBtn.disabled = true; runBtn.textContent = "Running...";
    outPanel.loading();
    runCode(code, label).then(function (res) {
      var match = outPanel.show(res, ex.out);
      if (match) {
        verdict.textContent = "[x] PASS: your output matches the expected output.";
        verdict.classList.add("ok");
        if (!state.solved[l.id]) { state.solved[l.id] = Date.now(); save(); toast("Exercise " + pad2(lessonIndex(l.id) + 1) + " solved"); }
        badge.hidden = false;
      } else if (res.timedOut || res.exitCode !== 0) {
        verdict.textContent = "[ ] Your code stopped with an error. Read the last line of the output: it names the problem.";
        verdict.classList.add("warn");
      } else {
        verdict.textContent = "[ ] It ran, but the output is not the expected one. Different wording can still be fine: compare with the hint or the solution.";
        verdict.classList.add("warn");
      }
    }, outPanel.error).then(function () { runBtn.disabled = false; runBtn.textContent = "Run my answer"; });
  }
  runBtn.addEventListener("click", run);
  var clearBtn = el("button", { "class": "btn ghost", type: "button", text: "Clear" });
  clearBtn.addEventListener("click", function () {
    if (editor.value !== STARTER && !window.confirm("Clear your answer for this exercise?")) return;
    editor.value = STARTER; editor.rows = 4;
    delete state.drafts[l.id]; save();
    outPanel.hide(); verdict.textContent = "";
  });

  panel.appendChild(el("div", { "class": "code answer" }, [
    el("div", { "class": "code-head" }, [el("span", { "class": "lang", text: label }), badge]),
    editor,
    outPanel.el
  ]));
  panel.appendChild(el("p", { "class": "p small muted", text: "> Tab indents. Ctrl+Enter (Cmd+Enter on Mac) runs." }));
  panel.appendChild(el("div", { "class": "row" }, [runBtn, clearBtn]));
  panel.appendChild(verdict);

  var hint = el("div", { hidden: true }, [callout("tip", ex.hint)]);
  var sol = el("div", { hidden: true }, [codeBlock(ex.solution, ex.out, "solution.py")]);
  var hintBtn = el("button", { "class": "btn", type: "button", "aria-expanded": "false", text: "Hint" });
  var solBtn = el("button", { "class": "btn", type: "button", "aria-expanded": "false", text: "Solution" });
  hintBtn.addEventListener("click", function () {
    hint.hidden = !hint.hidden;
    hintBtn.textContent = hint.hidden ? "Hint" : "Hide hint";
    hintBtn.setAttribute("aria-expanded", String(!hint.hidden));
  });
  solBtn.addEventListener("click", function () {
    sol.hidden = !sol.hidden;
    solBtn.textContent = sol.hidden ? "Solution" : "Hide";
    solBtn.setAttribute("aria-expanded", String(!sol.hidden));
  });
  panel.appendChild(el("div", { "class": "row" }, [hintBtn, solBtn]));
  panel.appendChild(hint);
  panel.appendChild(sol);
  return panel;
}

function renderLesson(id, resume) {
  var i = lessonIndex(id);
  if (i < 0) {
    // Error state: a link to a lesson that does not exist.
    setChrome("home", "soclab/404", true);
    document.title = "Not found · SOC Lab";
    return errorScreen("Module not found", "> no lesson called \"" + id + "\".\n> it may come from an old link.",
      el("a", { "class": "btn primary fit", href: "#/", text: "Back to lessons" }));
  }
  var l = LESSONS[i];
  var unit = DATA.units.filter(function (u) { return u.id === l.unit; })[0];
  state.last = l.id;
  state.visited[l.id] = true;
  save();
  var file = fileName(i, l);
  setChrome("home", "soclab/" + file.replace(/\.py$/, ""), true);
  document.title = (i + 1) + ". " + l.title + " · SOC Lab";

  var parts = [
    el("div", { "class": "kicker", text: "Module " + pad2(i + 1) + "/" + LESSONS.length + " · " + unit.title }),
    el("h1", { text: l.title }),
    el("div", { "class": "meta", text: "use: " + l.use + " · ~" + l.mins + " min" })
  ];
  var ctx = { n: 0, base: file.replace(/\.py$/, "") };
  l.blocks.forEach(function (b) { var n = renderBlock(b, ctx); if (n) parts.push(n); });
  parts.push(renderQuiz(l));
  parts.push(renderExercise(l));

  var doneBtn = el("button", { "class": "btn", type: "button" });
  function drawDone() {
    var d = !!state.done[l.id];
    doneBtn.className = "btn " + (d ? "done" : "primary");
    doneBtn.textContent = d ? "[x] Complete · tap to undo" : "[ ] Mark complete";
    doneBtn.setAttribute("aria-pressed", String(d));
  }
  doneBtn.addEventListener("click", function () {
    if (state.done[l.id]) delete state.done[l.id];
    else {
      state.done[l.id] = Date.now();
      toast(i + 1 < LESSONS.length ? "Module " + pad2(i + 1) + " complete" : "All modules complete");
    }
    save();
    drawDone();
    document.getElementById("topProgress").textContent = pad2(doneCount()) + "/" + LESSONS.length;
  });
  drawDone();

  var prev = i > 0 ? el("a", { "class": "btn ghost", href: "#/lesson/" + LESSONS[i - 1].id, "aria-label": "Previous lesson", text: "< Prev" }) : el("span");
  var next = i + 1 < LESSONS.length
    ? el("a", { "class": "btn", href: "#/lesson/" + LESSONS[i + 1].id, "aria-label": "Next lesson", text: "Next >" })
    : el("a", { "class": "btn", href: "#/cheats", text: "Cheats >" });
  parts.push(el("div", { "class": "lesson-foot" }, [doneBtn, el("div", { "class": "pn" }, [prev, next])]));

  pendingScroll = resume && state.scroll[l.id] ? state.scroll[l.id] : 0;
  return parts;
}

/* ----------------------------------------------------------- cheat sheet */
function renderCheats() {
  setChrome("cheats", "soclab/cheats", false);
  document.title = "Cheat sheet · SOC Lab";
  var sections = [];
  function section(title, kids, keywords) {
    var d = el("details", { "class": "sheet" }, [el("summary", { text: title }), el("div", { "class": "sheet-body" }, kids)]);
    d.setAttribute("data-search", (title + " " + (keywords || "")).toLowerCase());
    sections.push(d);
    return d;
  }
  DATA.cheats.forEach(function (c) { section(c.title, [codeBlock(c.code, null, slug(c.title) + ".py")], c.code); });
  section("Common ports", [table(["Port", "Service"], DATA.refs.ports)], DATA.refs.ports.join(" "));
  section("Regex tokens", [table(["Token", "Meaning"], DATA.refs.regex)], DATA.refs.regex.join(" "));
  section("Safe and legal practice", [listBlock(DATA.refs.safe)], DATA.refs.safe.join(" ") + " ethics law permission");
  sections[sections.length - 1].open = true;

  // Empty state for search: no section matches.
  var none = el("div", { "class": "empty", hidden: true, role: "status" }, [
    el("span", { "class": "big", text: "0 matches" }),
    el("span", { "class": "none-text" }),
    el("br"),
    "> try: regex, hash, socket, json, port"
  ]);
  var search = el("input", { "class": "search", type: "search", placeholder: "regex, hash, socket…",
    "aria-label": "Search the cheat sheet", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
  search.addEventListener("input", function () {
    var q = search.value.trim().toLowerCase();
    var shown = 0;
    sections.forEach(function (d) {
      var hit = !q || d.getAttribute("data-search").indexOf(q) >= 0;
      d.hidden = !hit;
      if (hit) shown++;
      if (q) d.open = hit;
    });
    none.hidden = shown > 0;
    none.querySelector(".none-text").textContent = "> nothing found for \"" + search.value.trim() + "\"";
  });
  var expand = el("button", { "class": "btn ghost", type: "button", text: "Open all" });
  expand.addEventListener("click", function () {
    var anyClosed = sections.some(function (d) { return !d.hidden && !d.open; });
    sections.forEach(function (d) { if (!d.hidden) d.open = anyClosed; });
    expand.textContent = anyClosed ? "Close all" : "Open all";
  });
  return [
    el("div", { "class": "kicker", text: "Review" }),
    el("h1", { text: "Cheat sheet" }),
    el("p", { "class": "p muted small", text: "> every snippet runs in Python 3.9 or newer." }),
    el("div", { "class": "search-wrap" }, [search]),
    expand, none
  ].concat(sections);
}

/* ------------------------------------------------------------------- lab */
function renderLab() {
  setChrome("lab", "soclab/lab", false);
  document.title = "Lab · SOC Lab";
  var label = "lab.py";
  var outPanel = outputPanel(label);
  var runBtn = el("button", { "class": "btn primary", type: "button", text: "Run" });
  var saveTimer;
  var editor = editorBox(state.lab || "", label, run, function (v) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { state.lab = v; save(); }, 400);
    empty.hidden = !!v.trim();
  });
  editor.setAttribute("placeholder", "# Your scratch space. Try anything, e.g.\nimport hashlib\nprint(hashlib.sha256(b\"hi\").hexdigest())");
  editor.rows = Math.max(12, editor.rows);
  // Empty state for the lab.
  var empty = el("div", { "class": "empty", hidden: !!(state.lab || "").trim() }, [
    el("span", { "class": "big", text: "Lab is empty" }),
    "> Type code above, or load a starter: ",
    el("button", { "class": "chip", type: "button", text: "Hash a file", onclick: function () { load("from pathlib import Path\nimport hashlib\n\nPath(\"note.txt\").write_text(\"hello\\n\")\ndata = Path(\"note.txt\").read_bytes()\nprint(hashlib.sha256(data).hexdigest())\n"); } }),
    " ",
    el("button", { "class": "chip", type: "button", text: "Find IPs", onclick: function () { load("import re\n\nlog = \"\"\"\\\nFailed password for root from 203.0.113.5\nAccepted password for bob from 10.0.0.9\n\"\"\"\nprint(re.findall(r\"\\d+\\.\\d+\\.\\d+\\.\\d+\", log))\n"); } })
  ]);
  function load(code) { editor.value = code; editor.rows = Math.max(12, code.split("\n").length + 1); state.lab = code; save(); empty.hidden = true; editor.focus(); }
  function run() {
    state.lab = editor.value; save();
    if (!editor.value.trim()) { empty.hidden = false; editor.focus(); return; }
    runBtn.disabled = true; runBtn.textContent = "Running...";
    outPanel.loading();
    runCode(editor.value, label).then(function (res) { outPanel.show(res); }, outPanel.error)
      .then(function () { runBtn.disabled = false; runBtn.textContent = "Run"; });
  }
  runBtn.addEventListener("click", run);
  var clearBtn = el("button", { "class": "btn ghost", type: "button", text: "Clear" });
  clearBtn.addEventListener("click", function () {
    if (editor.value.trim() && !window.confirm("Clear the lab?")) return;
    editor.value = ""; editor.rows = 12; state.lab = ""; save(); outPanel.hide(); empty.hidden = false;
  });
  var status = el("b", { "data-runner": "1" });
  paintRunner(status);
  return [
    el("div", { "class": "kicker", text: "Practice" }),
    el("h1", { text: "Lab" }),
    el("p", { "class": "boot-lines" }, ["> RUNNER ..... ", status]),
    el("p", { "class": "p small muted", text: "> Free practice. Saved on this device as you type. Each run gets a fresh, empty folder and " + runner.timeLimit + " seconds." }),
    el("div", { "class": "code answer" }, [el("div", { "class": "code-head" }, [el("span", { "class": "lang", text: label })]), editor, outPanel.el]),
    el("p", { "class": "p small muted", text: "> Tab indents. Ctrl+Enter (Cmd+Enter on Mac) runs." }),
    el("div", { "class": "row" }, [runBtn, clearBtn]),
    empty
  ];
}

/* ------------------------------------------------------------- SOC lab */
/* The SOC tab drives soc_lab/lab.py through run_app.py. The attacks, the
   evidence and your fixes are real files in soc_lab/; you write the fixes in
   your own editor. Nothing here leaves 127.0.0.1. */
var soc = { data: null, viewer: {} };
var SOC_STEPS = [
  "**Run the attack.** A script plays the attacker against fake logs, a fake mailbox or a toy web app, and leaves evidence.",
  "**Investigate.** Open the evidence files here (or in any editor). Find what happened before you write code.",
  "**Write your fix** in your own editor, in the file the case names under `soc_lab/my_fixes/`. Run it yourself as often as you like.",
  "**Check my fix.** The attacker strikes again with new random data, your code runs on it, and you get PASS or NOT YET plus a short code review.",
  "**Write it up.** Answer four questions in `soc_lab/reports/`, as an analyst would after an incident."
];

function socFetch() {
  if (runner.status !== "online") return checkRunner().then(function () {
    return runner.status === "online" ? socFetch() : Promise.reject({ offline: true });
  });
  return fetch("api/soc", { cache: "no-store", credentials: "same-origin" })
    .then(function (r) { return r.ok ? r.json() : Promise.reject({ http: r.status }); },
      function () { return Promise.reject({ offline: true }); })
    .then(function (d) { soc.data = d; return d; });
}
function socAction(action, n) {
  function go(retry) {
    return fetch("api/soc/run", {
      method: "POST", cache: "no-store", credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-Run-Key": runner.key || "" },
      body: JSON.stringify({ action: action, case: n })
    }).then(function (r) {
      if (r.status === 403 && retry) return checkRunner().then(function () { return go(false); });
      if (r.status === 429) return Promise.reject({ busy: true });
      if (!r.ok) return Promise.reject({ http: r.status });
      return r.json();
    }, function () { return checkRunner().then(function () { return Promise.reject({ offline: true }); }); });
  }
  return (runner.status === "online" ? Promise.resolve() : checkRunner()).then(function () { return go(true); });
}
function socFile(n, name) {
  return fetch("api/soc/file?case=" + n + "&name=" + encodeURIComponent(name), { cache: "no-store", credentials: "same-origin" })
    .then(function (r) { return r.ok ? r.json() : Promise.reject({ http: r.status }); });
}
function socCase(n) {
  return soc.data ? soc.data.cases.filter(function (c) { return c.number === n; })[0] : null;
}
function socMark(c) { return c.passed ? "[x]" : (c.attacked ? "[>]" : "[ ]"); }

/* A screen that needs lab data: draws a loading state, then fills itself. */
function socScreen(tab, path, title, draw) {
  setChrome(tab, path, path !== "soclab/soc");
  document.title = title + " · SOC Lab";
  var box = el("div", { "class": "soc-screen" }, [
    el("section", { "class": "screen-state", role: "status" }, [
      el("p", { "class": "kicker", text: "SOC LAB" }),
      el("p", { "class": "big cursor", text: "Loading cases" })
    ])
  ]);
  var myHash = location.hash;
  socFetch().then(function (d) {
    if (location.hash !== myHash) return;
    var nodes;
    try { nodes = draw(d); } catch (e) {
      nodes = errorScreen("Screen failed", "> this screen could not be drawn.\n> " + String(e && e.message || e).slice(0, 120),
        el("a", { "class": "btn primary fit", href: "#/soc", text: "Back to cases" }));
    }
    box.textContent = "";
    nodes.forEach(function (n) { if (n) box.appendChild(n); });
  }, function (err) {
    if (location.hash !== myHash) return;
    box.textContent = "";
    socOffline(err).forEach(function (n) { box.appendChild(n); });
  });
  return [box];
}

function socOffline(err) {
  var why = err && err.offline
    ? "The SOC lab runs attacks and checks with the Python on this computer, so it needs the app's runner."
    : "The runner answered with an error" + (err && err.http ? " (" + err.http + ")" : "") + ".";
  return [
    el("div", { "class": "kicker", text: "Practice" }),
    el("h1", { text: "SOC lab" }),
    el("section", { "class": "screen-state error", role: "alert" }, [
      el("p", { "class": "big", text: "Runner offline" }),
      el("p", { "class": "lines", text: "> " + why + "\n> start the app with: python3 run_app.py\n> or double-click \"Start SOC Lab\", then retry." }),
      el("button", { "class": "btn primary fit", type: "button", text: "Retry", onclick: route })
    ]),
    el("h2", { text: "Or use a terminal" }),
    para("The whole lab also works without the app. From the app folder:"),
    shellBlock("python3 soc_lab/lab.py\npython3 soc_lab/lab.py brief 1\npython3 soc_lab/lab.py attack 1\npython3 soc_lab/lab.py check 1\npython3 soc_lab/lab.py hint 1")
  ];
}

function renderSocHome() {
  return socScreen("soc", "soclab/soc", "SOC lab", function (d) {
    var cases = d.cases;
    var passed = cases.filter(function (c) { return c.passed; }).length;
    var next = cases.filter(function (c) { return !c.passed; })[0];
    var lines = el("p", { "class": "boot-lines" });
    lines.appendChild(document.createTextNode("> CASES ...... "));
    lines.appendChild(el("b", { text: pad2(passed) + "/" + pad2(cases.length) + " SOLVED" }));
    lines.appendChild(document.createTextNode("\n> WRITE-UPS .. "));
    lines.appendChild(el("b", { text: pad2(cases.filter(function (c) { return c.reportDone; }).length) + "/" + pad2(cases.length) + " DONE" }));
    var frame = el("section", { "class": "frame boot", "aria-label": "Your lab progress" }, [
      el("span", { "class": "frame-tag", text: "SOC LAB" }),
      el("h1", { text: passed === cases.length ? "Every case closed" : "Be the analyst on shift" }),
      lines,
      asciiBar(passed, cases.length, 17)
    ]);
    if (next) frame.appendChild(el("a", { "class": "btn primary fit", href: "#/soc/" + next.number,
      text: (next.attacked ? "Continue case " : "Open case ") + pad2(next.number) }));
    else frame.appendChild(el("a", { "class": "btn primary fit", href: "#/soc/beyond", text: "What to learn next" }));

    var ul = el("ul", { "class": "lesson-list" });
    cases.forEach(function (c) {
      var sub = c.level + " · after " + c.after + (c.attempts ? " · " + c.attempts + (c.attempts === 1 ? " check" : " checks") : "");
      ul.appendChild(el("li", null, [
        el("a", { "class": "lesson-link" + (c.passed ? " is-done" : (c.attacked ? " is-started" : "")), href: "#/soc/" + c.number,
          "aria-label": "Case " + c.number + ": " + c.title + (c.passed ? ", solved" : (c.attacked ? ", started" : "")) }, [
          el("span", { "class": "num", "aria-hidden": "true", text: pad2(c.number) }),
          el("span", { "class": "lesson-text" }, [
            el("span", { "class": "lesson-name", text: c.title }),
            el("span", { "class": "lesson-use", text: sub })
          ]),
          el("span", { "class": "status", "aria-hidden": "true", text: socMark(c) })
        ])
      ]));
    });
    return [
      frame,
      para("Nine cases, easy to hard. In each one an attacker strikes a small, fake environment on this computer. You investigate the evidence like a Security Operations Center (SOC) analyst, then write Python that detects or stops the attack."),
      el("h2", { text: "How each case works" }),
      el("ol", { "class": "list steps" }, SOC_STEPS.map(function (s) { return inline(el("li"), s); })),
      callout("ethics", "Everything here is fake and stays on this computer: made-up logs and emails, attacker addresses from ranges reserved for documentation, and a toy web app on 127.0.0.1 only. Use what you learn only on systems you own or have **written permission** to test."),
      el("h2", { "class": "unit-title", text: "Cases" }),
      ul,
      el("h2", { text: "Beyond the lab" }),
      para("Some parts of the job cannot be simulated in a folder: SIEM consoles, EDR, packet captures, real teams. See what they are and where to practise them."),
      el("a", { "class": "btn fit", href: "#/soc/beyond", text: "Beyond the lab" }),
      el("p", { "class": "p small muted", text: "> lab folder: " + d.lab })
    ];
  });
}

/* Evidence viewer: numbered lines and a filter, like grep. */
function evidenceViewer(c) {
  var wrap = el("div", { "class": "evidence" });
  var files = el("div", { "class": "chips evidence-files", role: "group", "aria-label": "Evidence files" });
  var filter = el("input", { "class": "search", type: "search", placeholder: "Show only lines containing…",
    "aria-label": "Filter the open file", autocomplete: "off", autocapitalize: "off", spellcheck: "false", hidden: true });
  var info = el("p", { "class": "p small muted", hidden: true });
  var view = el("pre", { "class": "out evidence-view", tabindex: "0", hidden: true });
  var open = { name: null, lines: [] };
  function draw() {
    var q = filter.value.toLowerCase();
    var shown = 0;
    var parts = [];
    open.lines.forEach(function (line, i) {
      if (q && line.toLowerCase().indexOf(q) < 0) return;
      shown++;
      if (shown <= 3000) parts.push(String(i + 1).padStart(4, " ") + "  " + line);
    });
    view.textContent = parts.join("\n") || "(no line contains \"" + filter.value + "\")";
    info.textContent = "> " + open.name + " · " + (q ? shown + " of " : "") + open.lines.length + " lines" +
      (shown > 3000 ? " · first 3000 shown" : "") + (open.truncated ? " · file cut at 200 KB" : "") + " · line numbers on the left";
  }
  function show(name, btn) {
    Array.prototype.forEach.call(files.children, function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
    view.hidden = false; info.hidden = false;
    view.textContent = "loading " + name;
    socFile(c.number, name).then(function (f) {
      open = { name: name, lines: f.text.replace(/\n$/, "").split("\n"), truncated: f.truncated };
      filter.hidden = false;
      draw();
      soc.viewer[c.number] = name;
    }, function () { view.textContent = "Could not open " + name + ". Run the attack again to recreate the evidence."; });
  }
  filter.addEventListener("input", draw);
  function setFiles(list) {
    files.textContent = "";
    view.hidden = info.hidden = filter.hidden = true;
    if (!list.length) {
      wrap.replaceChildren(el("div", { "class": "empty" }, [
        el("span", { "class": "big", text: "No evidence yet" }),
        "> Run the attack first. Its traces appear here."
      ]));
      return;
    }
    wrap.replaceChildren(files, filter, info, view);
    var first = null;
    list.forEach(function (name) {
      var b = el("button", { "class": "chip", type: "button", text: name, "aria-pressed": "false" });
      b.addEventListener("click", function () { show(name, b); });
      files.appendChild(b);
      if (name === soc.viewer[c.number] || (!first && !soc.viewer[c.number])) first = [name, b];
    });
    if (first) show(first[0], first[1]);
  }
  setFiles(c.evidence);
  wrap.setFiles = setFiles;
  return wrap;
}

/* A terminal command: shown as text with a Copy button (no Run: it is not Python). */
function shellBlock(text) {
  return el("div", { "class": "code shell" }, [
    el("div", { "class": "code-head" }, [
      el("span", { "class": "lang", text: "terminal" }),
      el("span", { "class": "chips" }, [el("button", { "class": "chip", type: "button", text: "Copy", onclick: function () { copyText(text); } })])
    ]),
    el("pre", { tabindex: "0", text: text })
  ]);
}
function labelled(box, label) { box.querySelector(".label").textContent = label; return box; }

function copyRow(label, text) {
  return el("div", { "class": "copy-row" }, [
    el("span", { "class": "copy-label", text: label }),
    el("code", { "class": "copy-text", text: text }),
    el("button", { "class": "chip", type: "button", text: "Copy", onclick: function () { copyText(text); } })
  ]);
}

function renderSocCase(n) {
  return socScreen("soc", "soclab/soc/case" + pad2(n), "Case " + n, function (d) {
    var c = socCase(n);
    if (!c) {
      return errorScreen("Case not found", "> there is no case " + n + ".\n> cases are 1 to " + d.cases.length + ".",
        el("a", { "class": "btn primary fit", href: "#/soc", text: "Back to cases" }));
    }
    document.title = "Case " + n + ": " + c.title + " · SOC Lab";
    var status = el("p", { "class": "boot-lines soc-status", role: "status" });
    function drawStatus() {
      status.textContent = "";
      status.appendChild(document.createTextNode("> STATUS ..... "));
      status.appendChild(el("b", { "class": c.passed ? null : "warn",
        text: c.passed ? "SOLVED" : c.last === "fail" ? "NOT YET" : c.attacked ? "UNDER ATTACK" : "WAITING" }));
      status.appendChild(document.createTextNode("\n> CHECKS ..... "));
      status.appendChild(el("b", { text: String(c.attempts) }));
      status.appendChild(document.createTextNode("\n> WRITE-UP ... "));
      status.appendChild(el("b", { "class": c.reportDone ? null : "warn", text: c.reportDone ? "DONE" : "NOT YET" }));
    }
    drawStatus();
    function refresh() {
      return socFetch().then(function () {
        var fresh = socCase(n);
        if (fresh) { c = fresh; drawStatus(); drawHints(); viewer.setFiles(c.evidence); report.textContent = c.reportDone ? "Done. Well written reports are half the job." : "Not answered yet."; }
      }, function () {});
    }
    function actionButton(text, action, panel, after) {
      var b = el("button", { "class": "btn primary fit", type: "button", text: text });
      b.addEventListener("click", function () {
        b.disabled = true; var old = b.textContent; b.textContent = action === "check" ? "Checking..." : "Attacking...";
        panel.loading();
        socAction(action, n).then(function (res) { panel.show(res); return refresh(); }, panel.error)
          .then(function () { b.disabled = false; b.textContent = after ? after() : old; });
      });
      return b;
    }

    // 1. attack
    var attackOut = outputPanel("soc_lab/lab.py attack " + n);
    var attackNote = para(c.attacked ? "The attack has run and left evidence. Run it again for a fresh set (your code is never touched)." : "Press the button. The attacker strikes and leaves evidence for you.");
    var attackBtn = actionButton(c.attacked ? "Run a new attack" : "Run the attack", "attack", attackOut,
      function () { attackNote.textContent = "Evidence is ready below. Run the attack again any time for a fresh set (your code is never touched)."; return "Run a new attack"; });
    // 2. evidence
    var viewer = evidenceViewer(c);
    // 4. hints
    var hintList = el("div", { "class": "hints" });
    var hintBtn = el("button", { "class": "btn fit", type: "button" });
    function drawHints() {
      hintList.textContent = "";
      c.hints.forEach(function (h, i) {
        var last = i === c.hintCount - 1;
        var box = el("div", { "class": "callout tip" }, [el("span", { "class": "label", text: last ? "Fuller help" : "Hint " + (i + 1) + " of " + c.hintCount })]);
        box.appendChild(inline(el("div"), h));
        hintList.appendChild(box);
      });
      var left = c.hintCount - c.hints.length;
      hintBtn.hidden = left <= 0;
      hintBtn.textContent = left === 1 ? "Show fuller help" : "Show hint " + (c.hints.length + 1) + " of " + c.hintCount;
      if (!c.hints.length) hintList.appendChild(el("p", { "class": "p small muted", text: "> Try on your own first. Hints come one at a time; the last one is fuller help, never the full answer." }));
    }
    hintBtn.addEventListener("click", function () {
      hintBtn.disabled = true;
      socAction("hint", n).then(refresh, function () { toast("Could not get a hint. Is the runner on?", true); })
        .then(function () { hintBtn.disabled = false; });
    });
    drawHints();
    // 5. check
    var checkOut = outputPanel("soc_lab/lab.py check " + n);
    var checkBtn = actionButton("Check my fix", "check", checkOut);
    // 6. write-up
    var report = el("b", { text: c.reportDone ? "Done. Well written reports are half the job." : "Not answered yet." });

    var reset = el("button", { "class": "btn ghost fit", type: "button", text: "Reset this case" });
    reset.addEventListener("click", function () {
      if (!window.confirm("Reset case " + n + "? This deletes its evidence, hints shown and pass mark. Your code and write-up stay.")) return;
      socAction("reset", n).then(function () { delete soc.viewer[n]; toast("Case " + n + " reset"); route(); },
        function () { toast("Reset failed. Is the runner on?", true); });
    });

    var prev = n > 1 ? el("a", { "class": "btn ghost", href: "#/soc/" + (n - 1), text: "< Prev" }) : el("a", { "class": "btn ghost", href: "#/soc", text: "< Cases" });
    var next = n < d.cases.length ? el("a", { "class": "btn", href: "#/soc/" + (n + 1), text: "Next >" }) : el("a", { "class": "btn", href: "#/soc/beyond", text: "Beyond >" });

    return [
      el("div", { "class": "kicker", text: "Case " + pad2(n) + "/" + pad2(d.cases.length) + " · " + c.level }),
      el("h1", { text: c.title }),
      el("div", { "class": "meta", text: "after: " + c.after }),
      status,
      para(c.story),
      el("h2", { text: "What you will learn" }),
      listBlock(c.teaches),
      table(["MITRE ATT&CK", "Technique"], c.mitre),

      el("h2", { text: "1. Run the attack" }),
      attackNote,
      attackBtn, attackOut.el,

      el("h2", { text: "2. Investigate the evidence" }),
      para("Read before you code. Type in the filter to show only matching lines, the way analysts use grep."),
      viewer,
      el("p", { "class": "p small muted", text: "> folder: " + c.evidenceDir }),

      el("h2", { text: "3. Your task" }),
      el("ol", { "class": "list steps" }, c.task.map(function (s) { return inline(el("li"), s); })),
      el("p", { "class": "p", text: "Your script must print:" }),
      el("pre", { "class": "out soc-output", text: c.output }),
      para("Write your code in your own editor, in this file (it was created for you by the first attack):"),
      copyRow("file", c.fixPath),
      para("Run it yourself while you work. Paste this into Terminal:"),
      shellBlock(c.runYourself),

      el("h2", { text: "4. Hints" }),
      hintList, hintBtn,

      el("h2", { text: "5. Check my fix" }),
      para("The attacker strikes again with new random data, so a hard-coded answer will not pass. Your code runs on it, then gets a short automatic review."),
      checkBtn, checkOut.el,
      callout("tip", "For a full review of your code (correctness, readability, Pythonic style), ask Claude in the chat: \"review case " + n + "\"."),

      el("h2", { text: "6. Write-up" }),
      para("After you pass, answer these in " + c.report + ", in your own words:"),
      el("ol", { "class": "list" }, c.reportQuestions.map(function (q) { return el("li", { text: q }); })),
      copyRow("file", c.report),
      el("p", { "class": "boot-lines" }, ["> WRITE-UP ... ", report]),

      labelled(callout("tip", c.realSoc), "In a real SOC"),
      el("div", { "class": "lesson-foot" }, [reset, el("div", { "class": "pn" }, [prev, next])])
    ];
  });
}

function renderSocBeyond() {
  setChrome("soc", "soclab/soc/beyond", true);
  document.title = "Beyond the lab · SOC Lab";
  var links = [
    ["MITRE ATT&CK", "https://attack.mitre.org/", "The map of attacker techniques every case refers to."],
    ["Sigma rules", "https://github.com/SigmaHQ/sigma", "Thousands of real detection rules, the format behind Case 8."],
    ["Splunk Boss of the SOC (BOTS)", "https://github.com/splunk/botsv3", "Free, realistic datasets to practise SIEM searches on."],
    ["Malware Traffic Analysis", "https://www.malware-traffic-analysis.net/", "Packet captures with exercises, for Wireshark practice."],
    ["NIST SP 800-61", "https://csrc.nist.gov/pubs/sp/800/61/r3/final", "The standard guide to incident response, behind Case 9."],
    ["OWASP Top 10", "https://owasp.org/www-project-top-ten/", "The most common web app weaknesses, behind Cases 4 and 5."]
  ];
  return [
    el("div", { "class": "kicker", text: "SOC lab · what next" }),
    el("h1", { text: "Beyond the lab" }),
    para("The nine cases teach the thinking behind SOC work: read evidence, turn a suspicion into a rule, check the rule against fresh data, and write it up. A real SOC job also needs tools, scale and people that a folder on one computer cannot give you. Here is what is missing and where to practise it."),
    el("h2", { text: "What the lab cannot simulate" }),
    listBlock([
      "**SIEM searches** (Splunk SPL, Sentinel KQL, Elastic). Missing: a SIEM and millions of events. Practise: a Splunk trial with the BOTS data, Microsoft Learn's KQL modules.",
      "**EDR consoles** (Defender, CrowdStrike, SentinelOne). Missing: commercial products on real endpoints. Practise: vendor training and the platforms below.",
      "**Packet analysis** (Wireshark, Zeek). Missing: real network captures. Practise: Malware Traffic Analysis exercises, Wireshark's sample captures.",
      "**Malware triage.** Missing: real malware is unsafe here. Practise: read sandbox reports (ANY.RUN, Hybrid Analysis) instead of running samples.",
      "**Active Directory** attacks and logs. Missing: a Windows domain. Practise: a small home lab in virtual machines, with Sysmon.",
      "**Tickets, escalation and shift handover.** Missing: a team. Practise: SOC simulation platforms; later, your team's playbooks.",
      "**Threat intelligence.** Missing: live feeds. Practise: look up the indicators from the cases on VirusTotal, AbuseIPDB and URLhaus."
    ]),
    el("h2", { text: "Hands-on platforms" }),
    listBlock([
      "**TryHackMe**: the SOC Level 1 path walks through SIEM, EDR, phishing and Wireshark in a browser.",
      "**LetsDefend**: a simulated SOC with an alert queue, tickets and playbooks.",
      "**CyberDefenders** and **Blue Team Labs Online**: blue-team investigation challenges with real artefacts.",
      "**Hack The Box Sherlocks**: incident-response puzzles built from logs and disk images."
    ]),
    callout("warn", "Names, prices and free tiers change. This list was written in December 2026 from general knowledge: check each site before you sign up or pay."),
    el("h2", { text: "Certificates people ask about" }),
    listBlock([
      "**CompTIA Security+**: the common first certificate; it covers the words and ideas of the whole field.",
      "**CompTIA CySA+** or **Blue Team Level 1 (BTL1)**: aimed at analyst work, after Security+.",
      "A vendor SIEM certificate (for example Splunk or Microsoft SC-200) once you know which tools local employers use."
    ]),
    el("h2", { text: "Background worth building" }),
    listBlock([
      "Networking: TCP/IP, DNS, HTTP, what normal traffic looks like (Modules 12 to 15 are a start).",
      "Linux and Windows administration: where logs live, services, users and permissions.",
      "Writing: short, clear tickets and reports. Case 9 and every write-up practise this.",
      "Keep coding: the cases are a pattern you can repeat on any public dataset."
    ]),
    el("h2", { text: "Reading" }),
    el("ul", { "class": "list" }, links.map(function (l) {
      return el("li", null, [el("a", { href: l[1], target: "_blank", rel: "noopener noreferrer", text: l[0] }), " · " + l[2]]);
    })),
    el("div", { "class": "lesson-foot" }, [el("div", { "class": "pn" }, [
      el("a", { "class": "btn ghost", href: "#/soc/9", text: "< Case 9" }),
      el("a", { "class": "btn", href: "#/soc", text: "All cases" })
    ])])
  ];
}

/* ------------------------------------------------------------ start here */
function renderStart() {
  setChrome("start", "soclab/start", false);
  document.title = "Start here · SOC Lab";
  var reset = el("button", { "class": "btn ghost", type: "button", text: "Wipe all progress" });
  reset.addEventListener("click", function () {
    if (!window.confirm("Erase all progress and quiz scores on this device? This cannot be undone.")) return;
    state = blankState();
    save();
    toast("Progress wiped");
    route();
  });
  return [
    el("div", { "class": "kicker", text: "Briefing" }),
    el("h1", { text: "Start here" }),
    para("This guide takes you from no Python at all to small, real security tools: a log analyser, a hash checker, a safe port scanner, an API client and a brute-force detector."),
    el("h2", { text: "How to use it" }),
    listBlock([
      "Work through the modules in order: each one builds on the ones before and says which it needs. Each takes 15 to 30 minutes.",
      "Each module has the same shape: an **Overview**, short numbered **steps**, **Key takeaways**, **Review questions** and an **Exercise**.",
      "In each step, read the notes, press **Run**, and check you get the output shown under the code. Then change it with **Edit** and run it again.",
      "Answer the **Review questions**. A wrong answer shows the right one and which step to look back at; retry as often as you like.",
      "Fill in the exercise: its editor starts with numbered comments to follow. **Run my answer** checks your output against the expected one.",
      "Tap **Mark complete**. The home screen remembers where you stopped.",
      "Use the **Cheats** tab to revise before practising.",
      "When you have done a few modules, open the **SOC** tab: nine cases where an attacker strikes a fake environment and you investigate and write the Python fix. Case 1 needs only Modules 1 to 4 and Module 7."
    ]),
    el("h2", { text: "Running code" }),
    listBlock([
      "Start the app with `python3 run_app.py` (or double-click **Start SOC Lab** in the app folder). Then every code block has **Run** and **Edit**, and each exercise has its own editor.",
      "Your code runs with the real Python on this computer, in a fresh empty folder, with a 10-second limit. All 17 lessons work, including sockets and the port scanner.",
      "The **Lab** tab is a free scratch space, saved as you type.",
      "Opened any other way, the app is read-only: use **Copy** and run code in a terminal with `python3 file.py`."
    ]),
    el("h2", { text: "Ethics and the law" }),
    callout("ethics", "Security skills can hurt people if misused. Only test systems you own or have **written permission** to test, and stay inside the agreed scope. Unauthorised access is a crime almost everywhere, for example under RA 10175 (Philippines), the CFAA (US) and the Computer Misuse Act (UK). Lessons that touch offensive techniques have their own notes."),
    listBlock(DATA.refs.safe),
    el("h2", { text: "Your data" }),
    para("Progress is saved only in this browser on this device. Nothing is sent anywhere. Clearing website data in your browser also clears your progress."),
    reset,
    el("p", { "class": "p small muted", text: "SOCLAB/OS v1.0 · " + LESSONS.length + " modules · works offline once installed." })
  ];
}

/* ---------------------------------------------------------------- router */
var pendingScroll = 0;
var currentLesson = null;

function route() {
  var h = location.hash || "#/";
  var m = h.match(/^#\/lesson\/([^?]+)(\?resume)?$/);
  var nodes;
  pendingScroll = 0;
  currentLesson = null;
  try {
    if (m) { var id = decodeURIComponent(m[1]); nodes = renderLesson(id, !!m[2]); if (lessonIndex(id) >= 0) currentLesson = id; }
    else if (h === "#/cheats") nodes = renderCheats();
    else if (h === "#/start") nodes = renderStart();
    else if (h === "#/lab") nodes = renderLab();
    else if (h === "#/soc") nodes = renderSocHome();
    else if (h === "#/soc/beyond") nodes = renderSocBeyond();
    else if (/^#\/soc\/\d+$/.test(h)) nodes = renderSocCase(parseInt(h.slice(6), 10));
    else nodes = renderHome();
  } catch (e) {
    // Error state: something broke while drawing this screen.
    setChrome("home", "soclab/err", true);
    nodes = errorScreen("Screen failed", "> this screen could not be drawn.\n> " + String(e && e.message || e).slice(0, 120),
      el("a", { "class": "btn primary fit", href: "#/", text: "Back to lessons" }));
  }
  app.textContent = "";
  var f = faultBanner();
  if (f) app.appendChild(f);
  nodes.forEach(function (n) { if (n) app.appendChild(n); });
  window.scrollTo(0, pendingScroll);
  if (pendingScroll) toast("Resumed where you left off");
  app.focus({ preventScroll: true });
}

var scrollTimer;
window.addEventListener("scroll", function () {
  if (!currentLesson) return;
  clearTimeout(scrollTimer);
  var id = currentLesson;
  scrollTimer = setTimeout(function () {
    if (currentLesson !== id) return;
    state.scroll[id] = Math.round(window.scrollY);
    save();
  }, 400);
}, { passive: true });

document.getElementById("backBtn").addEventListener("click", function () {
  location.hash = /^#\/soc\//.test(location.hash) ? "#/soc" : "#/";
});
window.addEventListener("hashchange", route);
clearTimeout(window.__bootTimer);
route();
checkRunner();

/* ---------------------------------------------------- offline (PWA) */
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline mode is optional */ });
  });
}

// For the automatic tests only.
window.__pysec = { state: function () { return state; }, route: route };
})();
