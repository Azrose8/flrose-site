// flrose stage 3 learning-record system (Plan B, Schema v1 frozen).
// Loaded as core6 after core1/core4/core5. All learning data stays local:
// IndexedDB whole-package (db "flrose", store "kv", key "learning-record"),
// localStorage fallback on the same key. No network, no account.
//
// Stage-3 finalized parameters (frozen structure unchanged):
// - qtype enum: choice, match, cloze, dictation, write-sentence, contact.
//   kind: choice/match/contact = comprehension; cloze/dictation/
//   write-sentence = production. contact carries C evidence only.
// - Interval table (days, by level after the evidence): L0=1, L1=1, L2=3,
//   L3=7. A wrong answer or B "unknown" schedules +1 day. Basis: short
//   first interval for new items, expanding intervals as level rises;
//   nextReviewAt is excluded from rebuild equality, so the table can be
//   revised later without invalidating stored evidence.
// - isReview: true only for questions served by the review-queue session.
//   The runner asserts the session type; practice sessions always write
//   isReview=false. Basis: frozen plan reserves true for the review queue
//   so downgrades only follow scheduled-review failures.
(function () {
  "use strict";

  var SCHEMA_VERSION = 1;
  var RULES_VERSION = 1;
  var PARAMS = { choiceMin: 3, choiceOpts: 4, mixedCh: 2, mixedNc: 1, prodMin: 2, prodGapDays: 1, clearWindowDays: 7 };
  var INTERVAL_DAYS = { 0: 1, 1: 1, 2: 3, 3: 7 };
  var BATCH_SIZE = 20; // stage 4: bulk C adds release one batch of 20 per day
  var QTYPES = ["choice", "match", "cloze", "dictation", "write-sentence", "contact"];
  var KIND_OF = { choice: "comprehension", match: "comprehension", contact: "comprehension", cloze: "production", dictation: "production", "write-sentence": "production" };
  var FACT_FIELDS = ["evId", "itemId", "exerciseId", "questionId", "sourceId", "sourceLocationId", "questionVersion", "validationVersion", "level", "kind", "correct", "rating", "isReview", "qtype", "options", "at", "date", "deviceDate", "seq"];
  var CACHE_FIELDS = ["level", "lastResetSeq", "lastResetAt", "lastDowngradeSeq", "lastDowngradeDate", "needsReview", "nextReviewAt", "seq", "opCount"];
  var OP_FIELDS = ["opIndex", "opId", "at", "type", "reason", "questionId", "questionVersion", "afterSeq", "evIds"];
  var FIVE = ["en", "fr", "es", "it", "de"];
  var IDB_NAME = "flrose", IDB_STORE = "kv", STORE_KEY = "learning-record";

  /* ---------- clock (injectable for tests) ---------- */
  var clockFn = function () { return new Date(); };
  function nowDate() { return clockFn(); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtDate(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function todayStr() { return fmtDate(nowDate()); }
  function nowIso() { return nowDate().toISOString(); }
  function parseDate(s) { var p = String(s).split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var t = new Date(parseDate(s) + n * 86400000); return t.getUTCFullYear() + "-" + pad2(t.getUTCMonth() + 1) + "-" + pad2(t.getUTCDate()); }
  function dateDiff(a, b) { return Math.round((parseDate(a) - parseDate(b)) / 86400000); }
  function isValidDateStr(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var t = parseDate(s); if (!isFinite(t)) return false;
    var d = new Date(t);
    return d.getUTCFullYear() === +s.slice(0, 4) && d.getUTCMonth() + 1 === +s.slice(5, 7) && d.getUTCDate() === +s.slice(8, 10);
  }
  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    var b = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(b);
    else for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = ""; for (var j = 0; j < 16; j++) h += (b[j] < 16 ? "0" : "") + b[j].toString(16);
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }

  /* ---------- normalization v3.1 + judging v3.2 ---------- */
  var PUNCT_RE = /[^\p{L}\p{N}]+/gu;
  function normalizeTokens(text) {
    var s = String(text == null ? "" : text).normalize("NFC").toLowerCase().replace(PUNCT_RE, " ").trim();
    return s ? s.split(/\s+/) : [];
  }
  function tokenVariantEq(a, b, lang) {
    if (a === b) return true;
    if (lang === "fr") {
      var fa = a.replace(/œ/g, "oe"), fb = b.replace(/œ/g, "oe");
      if (fa === fb) return true;
    }
    return false;
  }
  function tokenSeqEq(aToks, bToks, lang) {
    if (aToks.length !== bToks.length) return false;
    for (var i = 0; i < aToks.length; i++) if (!tokenVariantEq(aToks[i], bToks[i], lang)) return false;
    return true;
  }
  function editDistance(aToks, bToks, lang) {
    var n = aToks.length, m = bToks.length;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= m; j++) prev[j] = j;
    for (i = 1; i <= n; i++) {
      cur[0] = i;
      for (j = 1; j <= m; j++) {
        var cost = tokenVariantEq(aToks[i - 1], bToks[j - 1], lang) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      var t = prev; prev = cur; cur = t;
    }
    return prev[m];
  }
  function judgeDictation(reference, answer, keywordTokens, lang) {
    var ref = normalizeTokens(reference), ans = normalizeTokens(answer);
    var sim = (ref.length === 0 && ans.length === 0) ? 1 : 1 - editDistance(ref, ans, lang) / Math.max(ref.length, ans.length);
    var pool = ans.slice();
    var kwOk = true;
    (keywordTokens || []).forEach(function (k) {
      var at = -1;
      for (var i = 0; i < pool.length; i++) if (tokenVariantEq(pool[i], k, lang)) { at = i; break; }
      if (at < 0) kwOk = false; else pool.splice(at, 1);
    });
    return { correct: sim >= 0.95 && kwOk, similarity: sim, keywordsOk: kwOk };
  }
  function judgeCloze(targetForm, answer, lang) {
    return tokenSeqEq(normalizeTokens(targetForm), normalizeTokens(answer), lang);
  }
  function judgeWriteSentence(targetForm, answer, lang) {
    var target = normalizeTokens(targetForm), ans = normalizeTokens(answer);
    if (ans.length < 5 || target.length === 0) return false;
    var distinct = Object.create(null), distinctCount = 0, maxRepeat = 0;
    ans.forEach(function (t) {
      if (!distinct[t]) { distinct[t] = 0; distinctCount++; }
      distinct[t]++;
      if (distinct[t] > maxRepeat) maxRepeat = distinct[t];
    });
    if (distinctCount < 4) return false;
    if (maxRepeat / ans.length > 0.4) return false;
    for (var i = 0; i + target.length <= ans.length; i++) {
      var ok = true;
      for (var j = 0; j < target.length; j++) if (!tokenVariantEq(ans[i + j], target[j], lang)) { ok = false; break; }
      if (ok) return true;
    }
    return false;
  }

  /* ---------- item identity ---------- */
  function slugOf(form) { return normalizeTokens(form).join("_"); }
  function makeItemId(lang, form) {
    var toks = normalizeTokens(form);
    var type = toks.length > 1 ? "phrase" : "vocab";
    return lang + ":" + type + ":" + toks.join("_");
  }
  function parseItemId(itemId) {
    var m = /^([a-z]{2}):(vocab|phrase):([\p{L}\p{N}_]+)$/u.exec(String(itemId || ""));
    if (!m || FIVE.indexOf(m[1]) < 0) return null;
    return { lang: m[1], type: m[2], slug: m[3], form: m[3].split("_").join(" ") };
  }

  /* ---------- engine: simulate / rebuild / replay ---------- */
  function emptyCache() {
    return { level: 0, lastResetSeq: 0, lastResetAt: null, lastDowngradeSeq: 0, lastDowngradeDate: null, needsReview: false, nextReviewAt: null, seq: 0, opCount: 0 };
  }
  function scheduleNext(cache, fact) {
    var bad = (fact.level === "A" && fact.correct === false) || (fact.level === "B" && fact.rating === "unknown") || cache.needsReview;
    var days = bad ? 1 : (INTERVAL_DAYS[cache.level] || 1);
    cache.nextReviewAt = addDays(fact.date, days);
  }
  function batchOffsetMap(pkg) {
    var groups = Object.create(null), map = Object.create(null);
    if (!pkg || !pkg.items) return map;
    Object.keys(pkg.items).forEach(function (id) {
      var facts = pkg.items[id].facts || [];
      for (var i = 0; i < facts.length; i++) {
        var f = facts[i];
        if (f.level === "C" && f.exerciseId === "contact-add") {
          (groups[f.date] = groups[f.date] || []).push({ id: id, at: f.at || "" });
          break;
        }
      }
    });
    Object.keys(groups).forEach(function (d) {
      groups[d].sort(function (a, b) { return a.at < b.at ? -1 : a.at > b.at ? 1 : (a.id < b.id ? -1 : 1); })
        .forEach(function (x, idx) { map[x.id] = Math.floor(idx / BATCH_SIZE); });
    });
    return map;
  }
  function simulate(item, excludeInvalidated, batchOffset) {
    var facts = (item.facts || []).slice().sort(function (a, b) { return a.seq - b.seq; });
    var ops = (item.opLog || []).slice().sort(function (a, b) { return a.opIndex - b.opIndex; });
    var finalInvalidated = Object.create(null);
    ops.forEach(function (op) { (op.evIds || []).forEach(function (id) { finalInvalidated[id] = true; }); });
    var cache = emptyCache();
    cache.opCount = ops.length;
    var invalidated = Object.create(null);
    var writeDerived = Object.create(null);
    // incremental views: countedList = write-counted, not invalidated, seq>lastResetSeq
    var countedList = [];
    var wrongList = []; // A wrongs with seq>lastResetSeq, not invalidated
    function pruneInvalidated() {
      countedList = countedList.filter(function (x) { return !invalidated[x.evId]; });
      wrongList = wrongList.filter(function (x) { return !invalidated[x.evId]; });
    }
    function applyOpsAt(seq) {
      var changed = false;
      ops.forEach(function (op) {
        if (op.afterSeq === seq) (op.evIds || []).forEach(function (id) { if (!invalidated[id]) { invalidated[id] = true; changed = true; } });
      });
      if (changed) pruneInvalidated();
    }
    if (!excludeInvalidated) applyOpsAt(0);
    facts.forEach(function (f) {
      if (excludeInvalidated && finalInvalidated[f.evId]) { cache.seq = f.seq; return; }
      var levelBefore = cache.level;
      if (f.level === "B") {
        writeDerived[f.evId] = { counted: false, reason: "not-a-level" };
        if (cache.level === 0) cache.level = 1;
        if (f.rating === "unknown") cache.needsReview = true;
        scheduleNext(cache, f);
      } else if (f.level === "C") {
        writeDerived[f.evId] = { counted: false, reason: "not-a-level" };
        if (cache.level === 0) cache.level = 1;
        if (cache.nextReviewAt === null) { scheduleNext(cache, f); if (f.exerciseId === "contact-add" && batchOffset) cache.nextReviewAt = addDays(cache.nextReviewAt, batchOffset); }
      } else {
        if (cache.level === 0) cache.level = 1;
        cache.needsReview = false;
        if (f.correct === false) {
          writeDerived[f.evId] = { counted: false, reason: "incorrect-answer" };
          if (f.isReview && levelBefore >= 1 && cache.lastDowngradeDate !== f.date) {
            cache.level -= 1;
            cache.lastDowngradeDate = f.date;
            cache.lastDowngradeSeq = f.seq;
          }
          wrongList.push(f);
          var wrongQ = Object.create(null);
          wrongList.forEach(function (x) {
            if (dateDiff(f.date, x.date) >= 0 && dateDiff(f.date, x.date) <= PARAMS.clearWindowDays - 1) wrongQ[x.questionId] = true;
          });
          if (Object.keys(wrongQ).length >= 2) {
            cache.lastResetSeq = f.seq;
            cache.lastResetAt = f.at;
            countedList = [];
            wrongList = [];
          }
          scheduleNext(cache, f);
        } else {
          var d1 = countedList.some(function (x) { return x.questionId === f.questionId && dateDiff(f.date, x.date) >= 0 && dateDiff(f.date, x.date) <= PARAMS.clearWindowDays - 1; });
          var d2 = !d1 && countedList.some(function (x) { return x.sourceId === f.sourceId && x.date === f.date; });
          if (d1) writeDerived[f.evId] = { counted: false, reason: "same-question-7d" };
          else if (d2) writeDerived[f.evId] = { counted: false, reason: "same-source-same-day" };
          else { writeDerived[f.evId] = { counted: true, reason: null }; countedList.push(f); }
          var acc = countedList.filter(function (x) { return x.seq > cache.lastDowngradeSeq; });
          if (cache.level === 1) {
            var comp = acc.filter(function (x) { return x.kind === "comprehension"; });
            var ch = comp.filter(function (x) { return x.qtype === "choice" && typeof x.options === "number" && x.options >= PARAMS.choiceOpts; });
            var nc = comp.filter(function (x) { return x.qtype !== "choice" && x.qtype !== "contact"; });
            if (ch.length >= PARAMS.choiceMin || (ch.length >= PARAMS.mixedCh && nc.length >= PARAMS.mixedNc)) cache.level = 2;
          }
          if (cache.level === 2) {
            var pr = acc.filter(function (x) { return x.kind === "production"; });
            if (pr.length >= PARAMS.prodMin) {
              var dates = pr.map(function (x) { return x.date; }).sort();
              if (dateDiff(dates[dates.length - 1], dates[0]) >= PARAMS.prodGapDays) cache.level = 3;
            }
          }
          scheduleNext(cache, f);
        }
      }
      cache.seq = f.seq;
      if (!excludeInvalidated) applyOpsAt(f.seq);
    });
    var derived = Object.create(null);
    facts.forEach(function (f) {
      var w = writeDerived[f.evId] || { counted: false, reason: "not-a-level" };
      if (!excludeInvalidated && invalidated[f.evId]) derived[f.evId] = { counted: false, reason: "invalidated-by-question-fix" };
      else if (w.counted && f.seq <= cache.lastResetSeq) derived[f.evId] = { counted: false, reason: "cleared-by-wrongs" };
      else derived[f.evId] = { counted: w.counted, reason: w.reason };
    });
    return { cache: cache, derived: derived };
  }
  function cacheOf(item) {
    var c = {};
    CACHE_FIELDS.forEach(function (k) { c[k] = item[k]; });
    return c;
  }
  function cachesEqual(a, b, ignoreNextReview) {
    return CACHE_FIELDS.every(function (k) {
      if (ignoreNextReview && k === "nextReviewAt") return true;
      return a[k] === b[k];
    });
  }

  /* ---------- validation (import + load) ---------- */
  function isInt(v) { return typeof v === "number" && isFinite(v) && Math.floor(v) === v; }
  function keysExactly(obj, fields) {
    var ks = Object.keys(obj);
    if (ks.length !== fields.length) return false;
    return fields.every(function (f) { return Object.prototype.hasOwnProperty.call(obj, f); });
  }
  function validatePackage(pkg) {
    var errors = [], repairs = [];
    function err(msg) { errors.push(msg); }
    if (!pkg || typeof pkg !== "object" || Array.isArray(pkg)) { err("整包不是对象"); return { ok: false, errors: errors, repairs: repairs }; }
    if (!keysExactly(pkg, ["schemaVersion", "rulesVersion", "items"])) err("整包字段必须恰为 schemaVersion/rulesVersion/items");
    if (pkg.schemaVersion !== SCHEMA_VERSION) err("schemaVersion 不支持: " + String(pkg.schemaVersion) + "（迁移链：当前仅支持 1）");
    if (pkg.rulesVersion !== RULES_VERSION) err("rulesVersion 不支持: " + String(pkg.rulesVersion));
    if (!pkg.items || typeof pkg.items !== "object" || Array.isArray(pkg.items)) { err("items 不是对象"); return { ok: false, errors: errors, repairs: repairs }; }
    var itemIds = Object.keys(pkg.items);
    if (itemIds.length > 5000) err("items 数量超过上限 5000");
    var totalFacts = 0;
    var globalEv = Object.create(null);
    var questionSource = Object.create(null);
    var replayNotes = [];
    var batchOffsets = batchOffsetMap(pkg);
    itemIds.forEach(function (itemId) {
      var item = pkg.items[itemId];
      var at = "items[" + itemId + "]";
      var errBefore = errors.length;
      if (!parseItemId(itemId)) err(at + ": itemId 格式非法");
      if (!item || typeof item !== "object" || Array.isArray(item)) { err(at + ": 不是对象"); return; }
      if (!keysExactly(item, CACHE_FIELDS.concat(["facts", "opLog"]))) err(at + ": 字段必须恰为状态缓存 9 字段 + facts + opLog");
      if (!isInt(item.level) || item.level < 0 || item.level > 3) err(at + ".level 非法");
      if (!isInt(item.seq) || item.seq < 0) err(at + ".seq 非法");
      if (!isInt(item.opCount) || item.opCount < 0) err(at + ".opCount 非法");
      if (!isInt(item.lastResetSeq) || item.lastResetSeq < 0) err(at + ".lastResetSeq 非法");
      if (!isInt(item.lastDowngradeSeq) || item.lastDowngradeSeq < 0) err(at + ".lastDowngradeSeq 非法");
      if (typeof item.needsReview !== "boolean") err(at + ".needsReview 非布尔");
      if (!(item.lastResetAt === null || typeof item.lastResetAt === "string")) err(at + ".lastResetAt 非法");
      if (!(item.lastDowngradeDate === null || isValidDateStr(item.lastDowngradeDate))) err(at + ".lastDowngradeDate 非法");
      if (!(item.nextReviewAt === null || isValidDateStr(item.nextReviewAt))) err(at + ".nextReviewAt 非法");
      if (!Array.isArray(item.facts)) { err(at + ".facts 不是数组"); return; }
      if (!Array.isArray(item.opLog)) { err(at + ".opLog 不是数组"); return; }
      if (item.facts.length > 20000) err(at + ".facts 数量超过上限 20000");
      if (item.opLog.length > 5000) err(at + ".opLog 数量超过上限 5000");
      totalFacts += item.facts.length;
      var seenEv = Object.create(null);
      var prevDate = null;
      var maxDate = null;
      item.facts.forEach(function (f, i) {
        var fa = at + ".facts[" + i + "]";
        if (!f || typeof f !== "object") { err(fa + ": 不是对象"); return; }
        if (!keysExactly(f, FACT_FIELDS)) err(fa + ": 事实字段必须恰为 19 个");
        if (typeof f.evId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(f.evId)) err(fa + ".evId 非 UUID v4");
        else if (seenEv[f.evId] || globalEv[f.evId]) err(fa + ".evId 重复"); else { seenEv[f.evId] = true; globalEv[f.evId] = true; }
        if (f.itemId !== itemId) err(fa + ".itemId 与所属 item 不一致");
        ["exerciseId", "questionId", "sourceId", "sourceLocationId"].forEach(function (k) {
          if (typeof f[k] !== "string" || !f[k]) err(fa + "." + k + " 非法");
        });
        if (typeof f.questionId === "string" && typeof f.sourceId === "string") {
          if (questionSource[f.questionId] && questionSource[f.questionId] !== f.sourceId) err(fa + ": questionId 绑定了多个 sourceId");
          questionSource[f.questionId] = f.sourceId;
        }
        if (!isInt(f.questionVersion) || f.questionVersion < 1) err(fa + ".questionVersion 非法");
        if (!isInt(f.validationVersion) || f.validationVersion < 1) err(fa + ".validationVersion 非法");
        if (["A", "B", "C"].indexOf(f.level) < 0) err(fa + ".level 非法");
        if (["comprehension", "production"].indexOf(f.kind) < 0) err(fa + ".kind 非法");
        if (QTYPES.indexOf(f.qtype) < 0) err(fa + ".qtype 不在枚举内: " + String(f.qtype));
        else if (KIND_OF[f.qtype] !== f.kind) err(fa + ".kind 与 qtype 不一致");
        if (f.level === "A" && f.qtype === "contact") err(fa + ": A 级证据不得使用 contact 题型");
        if ((f.level === "B" || f.level === "C") && f.qtype !== "contact") err(fa + ": B/C 级证据题型必须为 contact");
        if (f.level === "A" && typeof f.correct !== "boolean") err(fa + ": A 级 correct 必须为布尔");
        if (f.level !== "A" && f.correct !== null) err(fa + ": B/C 级 correct 必须为 null");
        if (f.level === "B" && ["known", "unknown"].indexOf(f.rating) < 0) err(fa + ": B 级 rating 非法");
        if (f.level !== "B" && f.rating !== null) err(fa + ": 非 B 级 rating 必须为 null");
        if (typeof f.isReview !== "boolean") err(fa + ".isReview 非布尔");
        if (f.qtype === "choice") { if (!isInt(f.options) || f.options < 2) err(fa + ": choice 的 options 必须为 >=2 整数"); }
        else if (f.options !== null) err(fa + ": 非 choice 的 options 必须为 null");
        if (typeof f.at !== "string" || !f.at || isNaN(Date.parse(f.at))) err(fa + ".at 非合法时间戳");
        if (!isValidDateStr(f.date)) err(fa + ".date 非法");
        if (!isValidDateStr(f.deviceDate)) err(fa + ".deviceDate 非法");
        if (f.seq !== i + 1) err(fa + ".seq 必须从 1 严格连续递增");
        if (prevDate !== null && isValidDateStr(f.date) && dateDiff(f.date, prevDate) < 0) err(fa + ".date 递减");
        if (isValidDateStr(f.date) && isValidDateStr(f.deviceDate)) {
          var expectedDate = (maxDate !== null && maxDate > f.deviceDate) ? maxDate : f.deviceDate;
          if (f.date !== expectedDate) err(fa + ".date 与日期守卫重导不一致（应为 " + expectedDate + "）");
          prevDate = f.date;
          maxDate = f.date;
        }
      });
      if (item.seq !== item.facts.length) err(at + ": 状态缓存 seq 必须等于 facts 最大 seq");
      if (item.opCount !== item.opLog.length) err(at + ": opCount 与 opLog 条数不一致");
      var prevAfter = 0;
      item.opLog.forEach(function (op, i) {
        var oa = at + ".opLog[" + i + "]";
        if (!op || typeof op !== "object") { err(oa + ": 不是对象"); return; }
        if (!keysExactly(op, OP_FIELDS)) err(oa + ": opLog 字段必须恰为 9 个");
        if (op.opIndex !== i + 1) err(oa + ".opIndex 必须恰为 1..opCount");
        if (op.opId !== itemId + "-op" + (i + 1)) err(oa + ".opId 格式非法");
        if (op.type !== "invalidate") err(oa + ".type 非法");
        if (typeof op.reason !== "string") err(oa + ".reason 非法");
        if (typeof op.questionId !== "string" || !op.questionId) err(oa + ".questionId 非法");
        if (!isInt(op.questionVersion) || op.questionVersion < 1) err(oa + ".questionVersion 非法");
        if (typeof op.at !== "string" || !op.at) err(oa + ".at 非法");
        if (!isInt(op.afterSeq) || op.afterSeq < 0 || op.afterSeq > item.seq) err(oa + ".afterSeq 越界");
        else {
          if (op.afterSeq < prevAfter) err(oa + ".afterSeq 随 opIndex 倒退");
          prevAfter = op.afterSeq;
        }
        if (!Array.isArray(op.evIds)) { err(oa + ".evIds 不是数组"); return; }
        var seen = Object.create(null);
        op.evIds.forEach(function (id) {
          if (typeof id !== "string") err(oa + ".evIds 含非字符串");
          else if (seen[id]) err(oa + ".evIds 重复"); else seen[id] = true;
        });
        var expected = Object.create(null);
        item.facts.forEach(function (f) {
          if (f.questionId === op.questionId && f.questionVersion <= op.questionVersion && f.seq <= op.afterSeq && f.itemId === itemId) expected[f.evId] = true;
        });
        var expKeys = Object.keys(expected), gotKeys = Object.keys(seen);
        var same = expKeys.length === gotKeys.length && expKeys.every(function (k) { return seen[k]; });
        if (!same) err(oa + ".evIds 与完整预期集合不严格相等");
      });
      if (errors.length === errBefore) {
        try {
          var reb = simulate(item, false, batchOffsets[itemId] || 0).cache;
          var rep = simulate(item, true, batchOffsets[itemId] || 0).cache;
          var stored = cacheOf(item);
          var eqReb = cachesEqual(reb, stored, true);
          var eqRep = cachesEqual(rep, stored, true);
          if (!eqReb && !eqRep) {
            err(at + ": rebuild/replay 与状态缓存不一致");
          } else {
            if (eqRep && !eqReb) {
              var diffs = CACHE_FIELDS.filter(function (k) { return k !== "nextReviewAt" && reb[k] !== rep[k]; })
                .map(function (k) { return k + " " + String(reb[k]) + "→" + String(rep[k]); });
              replayNotes.push(at + " 状态为失效重算（replay）结果，与 as-was 重演差异：" + diffs.join("；"));
            }
            if (stored.nextReviewAt !== reb.nextReviewAt && stored.nextReviewAt !== rep.nextReviewAt) {
              repairs.push(at + ".nextReviewAt 将按重算修复");
            }
          }
        } catch (e) {
          err(at + ": rebuild 异常 " + (e && e.message));
        }
      }
    });
    if (totalFacts > 200000) err("facts 总数超过上限 200000");
    return { ok: errors.length === 0, errors: errors, repairs: repairs, replayNotes: replayNotes };
  }
  function repairPackage(pkg) {
    var batchOffsets = batchOffsetMap(pkg);
    Object.keys(pkg.items).forEach(function (itemId) {
      var item = pkg.items[itemId];
      var reb = simulate(item, false, batchOffsets[itemId] || 0).cache;
      var rep = simulate(item, true, batchOffsets[itemId] || 0).cache;
      var stored = cacheOf(item);
      var base = cachesEqual(rep, stored, true) && !cachesEqual(reb, stored, true) ? rep : reb;
      item.nextReviewAt = base.nextReviewAt;
    });
    return pkg;
  }

  /* ---------- storage ---------- */
  var idbPromise = null;
  function idbOpen() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error("IndexedDB 不可用")); return; }
      var req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { idbPromise = null; reject(req.error || new Error("IndexedDB 打开失败")); };
      req.onblocked = function () { idbPromise = null; reject(new Error("IndexedDB 被阻塞")); };
    });
    return idbPromise;
  }
  function idbGet() {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, "readonly");
        var req = tx.objectStore(IDB_STORE).get(STORE_KEY);
        req.onsuccess = function () { resolve(req.result == null ? null : req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }
  function idbPut(text) {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(text, STORE_KEY);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
        tx.onabort = function () { reject(tx.error || new Error("IndexedDB 事务中止")); };
      });
    });
  }
  function lsGet() {
    try { return window.localStorage.getItem(STORE_KEY); } catch (e) { return null; }
  }
  function lsPut(text) {
    window.localStorage.setItem(STORE_KEY, text);
    return true;
  }

  /* ---------- state ---------- */
  var state = {
    pkg: { schemaVersion: SCHEMA_VERSION, rulesVersion: RULES_VERSION, items: {} },
    ready: false,
    storageMode: "none",
    storageError: null,
    loadError: null,
    rawPreserved: null,
    unsaved: false
  };
  var listeners = [];
  function emit() { listeners.forEach(function (fn) { try { fn(); } catch (e) {} }); }
  function serialize() { return JSON.stringify(state.pkg); }
  // Storage envelope (internal only; export format stays the frozen package):
  // {v:1, savedSeq, savedAt, pkg} lets load pick the newer of IDB/LS copies
  // so an IDB write failure followed by an LS fallback write is never
  // silently rolled back by a stale IDB copy on next launch.
  var savedSeq = 0;
  function envelopeText() {
    savedSeq += 1;
    return JSON.stringify({ v: 1, savedSeq: savedSeq, savedAt: nowIso(), pkg: state.pkg });
  }
  function parseEnvelope(raw) {
    if (raw == null) return null;
    try {
      var o = JSON.parse(raw);
      if (o && o.v === 1 && o.pkg && typeof o.savedSeq === "number") return { seq: o.savedSeq, pkg: o.pkg, raw: raw };
      return { seq: 0, pkg: o, raw: raw };
    } catch (e) {
      return { seq: -1, pkg: null, raw: raw, parseError: e.message };
    }
  }
  var persistChain = Promise.resolve(true);
  function persist() {
    if (state.loadError) {
      state.unsaved = true;
      state.storageError = "本地学习记录存在异常，原始数据已保留未覆盖；请先导出原始数据或导入完好备份，再继续记录。";
      emit();
      return Promise.resolve(false);
    }
    persistChain = persistChain.then(function () { return persistNow(); });
    return persistChain;
  }
  function persistNow() {
    var text = envelopeText();
    return idbPut(text).then(function () {
      state.storageMode = "indexeddb";
      state.unsaved = false; state.storageError = null;
      emit();
      return true;
    }).catch(function (idbErr) {
      try {
        lsPut(text);
        state.storageMode = "localstorage";
        state.unsaved = false;
        state.storageError = "IndexedDB 不可用（" + (idbErr && idbErr.message) + "），已回退 localStorage；容量有限，请定期导出备份。";
        emit();
        return true;
      } catch (lsErr) {
        state.unsaved = true;
        state.storageError = "学习记录保存失败：" + (lsErr && lsErr.message) + "。新证据已保留在内存中但尚未落盘，请立即导出备份，导出前不要关闭页面。";
        emit();
        return false;
      }
    });
  }
  var readyPromise = null;
  function whenReady() {
    if (!readyPromise) readyPromise = load();
    return readyPromise;
  }
  function load() {
    var idbRaw = null, idbOk = false;
    return idbGet().then(function (raw) {
      idbOk = true;
      idbRaw = raw;
    }).catch(function () { idbOk = false; }).then(function () {
      var lsRaw = lsGet();
      var fromIdb = parseEnvelope(idbRaw);
      var fromLs = parseEnvelope(lsRaw);
      var chosen = null, mode = "none";
      if (fromIdb && fromLs) {
        if (fromLs.seq > fromIdb.seq) { chosen = fromLs; mode = "localstorage"; }
        else { chosen = fromIdb; mode = "indexeddb"; }
      } else if (fromIdb) { chosen = fromIdb; mode = "indexeddb"; }
      else if (fromLs) { chosen = fromLs; mode = "localstorage"; }
      state.storageMode = idbOk && mode === "none" ? "indexeddb" : mode;
      if (!chosen) {
        state.ready = true;
        emit();
        return state;
      }
      savedSeq = Math.max(fromIdb ? fromIdb.seq : 0, fromLs ? fromLs.seq : 0);
      if (chosen.parseError) {
        state.loadError = "本地学习记录不是合法 JSON：" + chosen.parseError;
        state.rawPreserved = chosen.raw;
        state.ready = true;
        emit();
        return state;
      }
      var parsed = chosen.pkg;
      var v = validatePackage(parsed);
      if (!v.ok) {
        state.loadError = "本地学习记录校验未通过：" + v.errors.slice(0, 5).join("；");
        state.rawPreserved = chosen.raw;
        state.ready = true;
        emit();
        return state;
      }
      repairPackage(parsed);
      var healed = false;
      var batchOffsets = batchOffsetMap(parsed);
      Object.keys(parsed.items).forEach(function (itemId) {
        var item = parsed.items[itemId];
        var reb = simulate(item, false, batchOffsets[itemId] || 0).cache;
        var rep = simulate(item, true, batchOffsets[itemId] || 0).cache;
        var stored = cacheOf(item);
        if (!cachesEqual(reb, stored, false) && !cachesEqual(rep, stored, false)) {
          CACHE_FIELDS.forEach(function (k) { item[k] = reb[k]; });
          healed = true;
        }
      });
      state.pkg = parsed;
      state.ready = true;
      emit();
      if (healed || v.repairs.length || mode === "localstorage") persist();
      return state;
    });
  }

  /* ---------- evidence recording ---------- */
  function ensureItem(itemId) {
    if (!state.pkg.items[itemId]) {
      var item = emptyCache();
      item.facts = []; item.opLog = [];
      state.pkg.items[itemId] = item;
    }
    return state.pkg.items[itemId];
  }
  function refreshCache(item) {
    var bid = item.facts && item.facts[0] ? item.facts[0].itemId : null;
    var sim = simulate(item, false, bid ? (batchOffsetMap(state.pkg)[bid] || 0) : 0);
    CACHE_FIELDS.forEach(function (k) { item[k] = sim.cache[k]; });
    return sim;
  }
  function recordEvidence(itemId, e) {
    return whenReady().then(function () { return recordEvidenceNow(itemId, e); });
  }
  function recordEvidenceNow(itemId, e) {
    if (state.loadError) return Promise.reject(new Error("学习记录异常，未写入：" + state.loadError));
    if (e.level === "A" && e.qtype === "contact") return Promise.reject(new Error("A 级证据不得使用 contact 题型"));
    if ((e.level === "B" || e.level === "C") && e.qtype !== "contact") return Promise.reject(new Error("B/C 级证据题型必须为 contact"));
    var item = ensureItem(itemId);
    var maxDate = null;
    item.facts.forEach(function (f) { if (maxDate === null || f.date > maxDate) maxDate = f.date; });
    var dev = todayStr();
    var fact = {
      evId: uuid(),
      itemId: itemId,
      exerciseId: e.exerciseId,
      questionId: e.questionId,
      sourceId: e.sourceId,
      sourceLocationId: e.sourceLocationId,
      questionVersion: e.questionVersion || 1,
      validationVersion: 1,
      level: e.level,
      kind: KIND_OF[e.qtype],
      correct: e.level === "A" ? !!e.correct : null,
      rating: e.level === "B" ? e.rating : null,
      isReview: !!e.isReview,
      qtype: e.qtype,
      options: e.qtype === "choice" ? (e.options || 4) : null,
      at: nowIso(),
      date: (maxDate !== null && maxDate > dev) ? maxDate : dev,
      deviceDate: dev,
      seq: item.facts.length + 1
    };
    if (fact.level === "B" && ["known", "unknown"].indexOf(fact.rating) < 0) throw new Error("B 级证据 rating 非法");
    item.facts.push(fact);
    var sim = refreshCache(item);
    return persist().then(function (saved) {
      return { fact: fact, derived: sim.derived[fact.evId], cache: cacheOf(item), saved: saved };
    });
  }
  function addItem(lang, form, source) {
    return whenReady().then(function () { return addItemNow(lang, form, source); });
  }
  function addItemNow(lang, form, source) {
    var itemId = makeItemId(lang, form);
    var existed = !!state.pkg.items[itemId];
    var item = ensureItem(itemId);
    if (existed && item.facts.length > 0) return Promise.resolve({ itemId: itemId, existed: true });
    return recordEvidence(itemId, {
      level: "C", qtype: "contact", isReview: false,
      exerciseId: "contact-add",
      questionId: itemId + ":contact:add",
      sourceId: "contact-add",
      sourceLocationId: itemId + ":" + (source || "manual")
    }).then(function () { return { itemId: itemId, existed: existed }; });
  }
  function removeItem(itemId) {
    return whenReady().then(function () {
      if (state.loadError) return false;
      delete state.pkg.items[itemId];
      return persist();
    });
  }
  function invalidate(itemId, questionId, questionVersion, reason) {
    return whenReady().then(function () { return invalidateNow(itemId, questionId, questionVersion, reason); });
  }
  function invalidateNow(itemId, questionId, questionVersion, reason) {
    var item = state.pkg.items[itemId];
    if (!item) return Promise.reject(new Error("学习项不存在：" + itemId));
    var evIds = item.facts.filter(function (f) {
      return f.questionId === questionId && f.questionVersion <= questionVersion;
    }).map(function (f) { return f.evId; });
    var opIndex = item.opLog.length + 1;
    item.opLog.push({
      opIndex: opIndex,
      opId: itemId + "-op" + opIndex,
      at: nowIso(),
      type: "invalidate",
      reason: String(reason || "题目修正"),
      questionId: questionId,
      questionVersion: questionVersion,
      afterSeq: item.seq,
      evIds: evIds
    });
    var before = cacheOf(item);
    refreshCache(item);
    var after = cacheOf(item);
    return persist().then(function (saved) {
      return { evIds: evIds, before: before, after: after, saved: saved };
    });
  }
  function replayDiff(itemId) {
    var item = state.pkg.items[itemId];
    if (!item) return null;
    var boff = batchOffsetMap(state.pkg)[itemId] || 0;
    var cur = simulate(item, false, boff);
    var rep = simulate(item, true, boff);
    var diffs = [];
    ["level", "lastResetSeq", "lastResetAt", "lastDowngradeSeq", "lastDowngradeDate", "needsReview"].forEach(function (k) {
      if (cur.cache[k] !== rep.cache[k]) diffs.push({ field: k, current: cur.cache[k], replay: rep.cache[k] });
    });
    var curCounted = Object.keys(cur.derived).filter(function (id) { return cur.derived[id].counted; }).length;
    var repCounted = Object.keys(rep.derived).filter(function (id) { return rep.derived[id].counted; }).length;
    if (curCounted !== repCounted) diffs.push({ field: "countedCount", current: curCounted, replay: repCounted });
    return { diffs: diffs, current: cur.cache, replay: rep.cache };
  }
  function applyReplay(itemId) {
    return whenReady().then(function () {
      var item = state.pkg.items[itemId];
      if (!item || state.loadError) return false;
      var rep = simulate(item, true, batchOffsetMap(state.pkg)[itemId] || 0).cache;
      CACHE_FIELDS.forEach(function (k) { item[k] = rep[k]; });
      return persist();
    });
  }

  /* ---------- backup: export / import ---------- */
  function exportPackage() {
    var extras = {};
    try {
      extras.bookProgress = window.localStorage.getItem("flrose-book-progress-v1");
      extras.theme = window.localStorage.getItem("flrose-theme");
      extras.bookFont = window.localStorage.getItem("flrose-book-font");
      extras.courseRead = window.localStorage.getItem("flrose-course-read-v1");
      extras.courseA = window.localStorage.getItem("flrose-course-a-v1");
    } catch (e) {}
    return {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: nowIso(),
      learningRecord: JSON.parse(serialize()),
      extras: extras
    };
  }
  function importPreview(text) {
    if (typeof text !== "string" || text.length > 20 * 1024 * 1024) return { ok: false, errors: ["文件超过 20MB 上限"] };
    var parsed;
    try { parsed = JSON.parse(text); } catch (e) { return { ok: false, errors: ["文件不是合法 JSON：" + e.message] }; }
    var inner = null, outerVersion = null;
    if (parsed && typeof parsed === "object" && parsed.learningRecord) {
      inner = parsed.learningRecord;
      outerVersion = parsed.schemaVersion;
    } else if (parsed && typeof parsed === "object" && parsed.items) {
      inner = parsed;
      outerVersion = parsed.schemaVersion;
    } else {
      return { ok: false, errors: ["文件结构不识别：缺少 learningRecord 或 items"] };
    }
    if (outerVersion !== SCHEMA_VERSION) return { ok: false, errors: ["外层 schemaVersion 不支持: " + String(outerVersion) + "（迁移链：当前仅支持 1）"] };
    var v = validatePackage(inner);
    if (!v.ok) return { ok: false, errors: v.errors };
    var itemIds = Object.keys(inner.items);
    var facts = 0, byLevel = { 0: 0, 1: 0, 2: 0, 3: 0 }, byLang = {};
    itemIds.forEach(function (id) {
      var it = inner.items[id];
      facts += it.facts.length;
      byLevel[it.level] = (byLevel[it.level] || 0) + 1;
      var p = parseItemId(id);
      if (p) byLang[p.lang] = (byLang[p.lang] || 0) + 1;
    });
    return {
      ok: true,
      pkg: inner,
      extras: (parsed && typeof parsed.extras === "object" && parsed.extras) ? parsed.extras : null,
      repairs: v.repairs,
      replayNotes: v.replayNotes || [],
      summary: { items: itemIds.length, facts: facts, byLevel: byLevel, byLang: byLang, exportedAt: parsed.exportedAt || null }
    };
  }
  function importApply(preview) {
    return whenReady().then(function () { return importApplyNow(preview); });
  }
  function importApplyNow(preview) {
    if (!preview || !preview.ok) return Promise.resolve(false);
    var pkg = JSON.parse(JSON.stringify(preview.pkg));
    repairPackage(pkg);
    state.pkg = pkg;
    state.loadError = null;
    state.rawPreserved = null;
    if (preview.extras) {
      try {
        if (typeof preview.extras.bookProgress === "string") window.localStorage.setItem("flrose-book-progress-v1", preview.extras.bookProgress);
        if (typeof preview.extras.theme === "string") window.localStorage.setItem("flrose-theme", preview.extras.theme);
        if (typeof preview.extras.bookFont === "string") window.localStorage.setItem("flrose-book-font", preview.extras.bookFont);
        if (typeof preview.extras.courseRead === "string") window.localStorage.setItem("flrose-course-read-v1", preview.extras.courseRead);
        if (typeof preview.extras.courseA === "string") window.localStorage.setItem("flrose-course-a-v1", preview.extras.courseA);
      } catch (e) {}
    }
    return persist().then(function (saved) { emit(); return saved; });
  }

  /* ---------- content resolution ---------- */
  function wordTable(lang) {
    var name = { en: "WORD_TABLE_EN", fr: "WORD_TABLE_FR", es: "WORD_TABLE_ES", it: "WORD_TABLE_IT", de: "WORD_TABLE_DE" }[lang];
    var t = window[name];
    return (t && typeof t === "object") ? t : {};
  }
  function bookVocab(lang) {
    var name = { en: "BOOK_VOCAB_EN", fr: "BOOK_VOCAB_FR", es: "BOOK_VOCAB_ES", it: "BOOK_VOCAB_IT", de: "BOOK_VOCAB_DE" }[lang];
    var t = window[name];
    return (t && typeof t === "object") ? t : {};
  }
  function lookupEntry(form, lang) {
    if (typeof window.wordEntry === "function") {
      try { var e = window.wordEntry(form, lang); if (e) return e; } catch (err) {}
    }
    var t = wordTable(lang);
    if (t[form]) return t[form];
    var low = String(form).toLowerCase();
    if (t[low]) return t[low];
    var bv = bookVocab(lang);
    if (bv[form]) return bv[form];
    if (bv[low]) return bv[low];
    return null;
  }
  var exampleCache = Object.create(null);
  function findExamples(lang, form, limit) {
    var key = lang + "|" + slugOf(form);
    if (exampleCache[key]) return exampleCache[key];
    var out = [];
    var toks = normalizeTokens(form);
    function containsForm(text) {
      var st = normalizeTokens(text);
      for (var i = 0; i + toks.length <= st.length; i++) {
        var ok = true;
        for (var j = 0; j < toks.length; j++) if (!tokenVariantEq(st[i + j], toks[j], lang)) { ok = false; break; }
        if (ok) return true;
      }
      return false;
    }
    var arts = window.ARTICLES || [];
    for (var a = 0; a < arts.length && out.length < (limit || 3); a++) {
      var art = arts[a];
      if (art.lang !== lang) continue;
      var paras = art.paragraphs || art.paras || [];
      for (var p = 0; p < paras.length && out.length < (limit || 3); p++) {
        var sents = paras[p].sentences || paras[p].sents || [];
        for (var s = 0; s < sents.length && out.length < (limit || 3); s++) {
          var sent = sents[s];
          var text = sent.t || sent.text || "";
          if (text && containsForm(text)) {
            out.push({
              text: text,
              translation: sent.trans || sent.translationZh || "",
              sourceId: art.id,
              sourceLocationId: art.id + ":p" + p + ":s" + s,
              sourceTitle: art.zhTitle || art.title || art.id
            });
          }
        }
      }
    }
    exampleCache[key] = out;
    return out;
  }
  function resolveItem(itemId) {
    var p = parseItemId(itemId);
    if (!p) return null;
    var entry = lookupEntry(p.form, p.lang);
    var gloss = "", phon = "", coll = "";
    if (entry) {
      if (Array.isArray(entry)) { phon = entry[0] || ""; gloss = entry[1] || ""; coll = entry[2] || ""; }
      else if (typeof entry === "object") { phon = entry.phon || ""; gloss = entry.gloss || entry.meaning || ""; coll = entry.coll || ""; }
      else gloss = String(entry);
    }
    if (!gloss && p.type === "phrase") {
      var arts = window.ARTICLES || [];
      outer:
      for (var a = 0; a < arts.length; a++) {
        if (arts[a].lang !== p.lang) continue;
        var paras = arts[a].paragraphs || arts[a].paras || [];
        for (var pi = 0; pi < paras.length; pi++) {
          var sents = paras[pi].sentences || paras[pi].sents || [];
          for (var si = 0; si < sents.length; si++) {
            var phs = sents[si].phrases || [];
            for (var hi = 0; hi < phs.length; hi++) {
              if (slugOf(phs[hi][0]) === p.slug) { gloss = phs[hi][1] || ""; break outer; }
            }
          }
        }
      }
    }
    return { itemId: itemId, lang: p.lang, type: p.type, form: p.form, gloss: gloss, phon: phon, coll: coll, examples: findExamples(p.lang, p.form, 3) };
  }

  /* ---------- question generation (deterministic) ---------- */
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h;
  }
  function seededPick(arr, seedStr, n, exclude) {
    var pool = arr.filter(function (x) { return !exclude || exclude.indexOf(x) < 0; });
    var seed = hashStr(seedStr);
    var out = [];
    var copy = pool.slice();
    while (out.length < n && copy.length) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      out.push(copy.splice(seed % copy.length, 1)[0]);
    }
    return out;
  }
  function glossOptions(item, qid) {
    var t = wordTable(item.lang);
    var seenGloss = Object.create(null);
    var forms = Object.keys(t).filter(function (f) {
      if (slugOf(f) === slugOf(item.form) || !t[f] || !t[f][1] || t[f][1] === item.gloss) return false;
      if (seenGloss[t[f][1]]) return false;
      seenGloss[t[f][1]] = true;
      return true;
    });
    var picks = seededPick(forms, qid, 3, null);
    var opts = picks.map(function (f) { return { text: t[f][1], correct: false }; });
    opts.push({ text: item.gloss || item.form, correct: true });
    var seed = hashStr(qid + ":order");
    for (var i = opts.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      var j = seed % (i + 1);
      var tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
    }
    return opts;
  }
  function formOptions(item, qid) {
    var t = wordTable(item.lang);
    var forms = Object.keys(t).filter(function (f) { return slugOf(f) !== slugOf(item.form); });
    var picks = seededPick(forms, qid, 3, null);
    var opts = picks.map(function (f) { return { text: f, correct: false }; });
    opts.push({ text: item.form, correct: true });
    var seed = hashStr(qid + ":order");
    for (var i = opts.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      var j = seed % (i + 1);
      var tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
    }
    return opts;
  }
  function blankSentence(text, form, lang) {
    var toks = normalizeTokens(form);
    var re = new RegExp(toks.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("[^\\p{L}\\p{N}]+"), "iu");
    if (re.test(text)) return text.replace(re, "＿＿＿");
    return null;
  }
  function makeQuestion(itemId, qtype, isReview) {
    var item = resolveItem(itemId);
    if (!item) return null;
    var base = { itemId: itemId, qtype: qtype, isReview: !!isReview, questionVersion: 1, item: item };
    if (qtype === "choice") {
      var dir = item.type === "phrase" ? "gloss" : (hashStr(itemId) % 2 === 0 ? "gloss" : "form");
      base.questionId = itemId + ":choice:" + dir;
      base.exerciseId = "ex-" + base.questionId;
      base.sourceId = item.examples.length ? item.examples[0].sourceId : ("wordtable-" + item.lang);
      base.sourceLocationId = item.examples.length ? item.examples[0].sourceLocationId : itemId;
      base.prompt = dir === "gloss" ? ("「" + item.form + "」是什么意思？") : ("哪个词表示「" + (item.gloss || item.form) + "」？");
      base.choices = dir === "gloss" ? glossOptions(item, base.questionId) : formOptions(item, base.questionId);
      if (!base.choices || base.choices.length < 4) return null;
      base.options = base.choices.length;
      return base;
    }
    if (qtype === "cloze" || qtype === "dictation") {
      var ex = item.examples[0] || null;
      var sentText = ex ? ex.text : item.form;
      base.questionId = itemId + ":" + qtype + ":" + (ex ? ex.sourceLocationId : "form");
      base.exerciseId = "ex-" + base.questionId;
      base.sourceId = ex ? ex.sourceId : ("wordtable-" + item.lang);
      base.sourceLocationId = ex ? ex.sourceLocationId : itemId;
      base.sentence = sentText;
      base.translation = ex ? ex.translation : "";
      if (qtype === "cloze") {
        base.prompt = "填入空缺处（" + (item.gloss || "") + "）：";
        base.blanked = blankSentence(sentText, item.form, item.lang) || ("＿＿＿（" + item.gloss + "）");
      } else {
        base.prompt = "听写：听朗读，写出整句。";
      }
      return base;
    }
    if (qtype === "write-sentence") {
      base.questionId = itemId + ":write-sentence:1";
      base.exerciseId = "ex-" + base.questionId;
      base.sourceId = "wordtable-" + item.lang;
      base.sourceLocationId = itemId;
      base.prompt = "用「" + item.form + "」（" + (item.gloss || "") + "）造一个句子（至少 5 个词，须包含该词，且不能重复凑数）。";
      return base;
    }
    return null;
  }
  function makeMatchQuestion(itemIds, isReview) {
    var items = itemIds.map(resolveItem).filter(Boolean);
    if (items.length < 2) return null;
    var glossSeen = Object.create(null);
    for (var gi = 0; gi < items.length; gi++) {
      var g = items[gi].gloss || items[gi].form;
      if (glossSeen[g]) return null;
      glossSeen[g] = true;
    }
    var anchor = items[0];
    var qid = anchor.itemId + ":match:" + items.map(function (i) { return i.itemId; }).sort().join("+");
    var glosses = items.map(function (i) { return i.gloss || i.form; });
    var seed = hashStr(qid + ":order");
    var order = glosses.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      var j = seed % (i + 1);
      var t = order[i]; order[i] = order[j]; order[j] = t;
    }
    return {
      qtype: "match", isReview: !!isReview, questionVersion: 1,
      questionId: qid, exerciseId: "ex-" + qid,
      sourceId: "wordtable-" + anchor.lang, sourceLocationId: anchor.itemId,
      items: items, glossOrder: order
    };
  }
  function judgeQuestion(q, answer) {
    var item = q.item;
    if (q.qtype === "choice") return { correct: !!(q.choices[answer] && q.choices[answer].correct) };
    if (q.qtype === "cloze") return { correct: judgeCloze(item.form, answer, item.lang) };
    if (q.qtype === "dictation") return judgeDictation(q.sentence, answer, normalizeTokens(item.form), item.lang);
    if (q.qtype === "write-sentence") return { correct: judgeWriteSentence(item.form, answer, item.lang) };
    return { correct: false };
  }
  function answerQuestion(q, answer) {
    var judged = judgeQuestion(q, answer);
    return recordEvidence(q.itemId, {
      level: "A", qtype: q.qtype, correct: judged.correct, isReview: q.isReview,
      options: q.options || null,
      exerciseId: q.exerciseId, questionId: q.questionId,
      sourceId: q.sourceId, sourceLocationId: q.sourceLocationId,
      questionVersion: q.questionVersion
    }).then(function (r) { r.judged = judged; return r; });
  }
  function answerMatch(q, mapping) {
    var jobs = q.items.map(function (item, i) {
      var chosen = mapping[i];
      var correct = chosen === i;
      return recordEvidence(item.itemId, {
        level: "A", qtype: "match", correct: correct, isReview: q.isReview,
        exerciseId: q.exerciseId, questionId: q.questionId,
        sourceId: q.sourceId, sourceLocationId: q.sourceLocationId,
        questionVersion: q.questionVersion
      }).then(function (r) { r.itemId = item.itemId; r.correct = correct; return r; });
    });
    return Promise.all(jobs);
  }
  function selfRate(itemId, rating, isReview) {
    return recordEvidence(itemId, {
      level: "B", qtype: "contact", rating: rating, isReview: !!isReview,
      exerciseId: "self-rate",
      questionId: itemId + ":self-rate",
      sourceId: "self-rate",
      sourceLocationId: itemId
    });
  }

  /* ---------- UI ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  var LEVEL_LABEL = { 0: "未学", 1: "学习中", 2: "已理解", 3: "已掌握" };
  function langName(lang) {
    try { return (window.LANGS && window.LANGS[lang] && (window.LANGS[lang].nameZh || window.LANGS[lang].name)) || lang; } catch (e) { return lang; }
  }
  function dueItems() {
    var t = todayStr();
    return Object.keys(state.pkg.items).filter(function (id) {
      var it = state.pkg.items[id];
      return it.needsReview || (it.nextReviewAt !== null && it.nextReviewAt <= t);
    }).sort(function (a, b) {
      var ia = state.pkg.items[a], ib = state.pkg.items[b];
      var ka = (ia.needsReview ? "0" : "1") + (ia.nextReviewAt || "9999") + ia.level;
      var kb = (ib.needsReview ? "0" : "1") + (ib.nextReviewAt || "9999") + ib.level;
      return ka < kb ? -1 : ka > kb ? 1 : 0;
    });
  }
  function allItemIds() { return Object.keys(state.pkg.items).sort(); }
  function itemLevel(id) { var it = state.pkg.items[id]; return it ? it.level : 0; }
  function pickQtypeFor(itemId, isReview, round) {
    var lv = itemLevel(itemId);
    var item = resolveItem(itemId);
    var hasExample = item && item.examples.length > 0;
    if (lv <= 1) return "choice";
    if (lv === 2) return hasExample ? (round % 2 ? "dictation" : "cloze") : "write-sentence";
    return hasExample && round % 2 ? "dictation" : "write-sentence";
  }
  var session = null;
  function startSession(mode, itemIds) {
    var ids = (itemIds && itemIds.length) ? itemIds.slice() : (mode === "review" ? dueItems() : allItemIds().filter(function (id) { return itemLevel(id) <= 1; }));
    session = { mode: mode, isReview: mode === "review", queue: ids, index: 0, round: 0, results: [], current: null, answered: false };
    renderLearn();
    nextQuestion();
  }
  function nextQuestion() {
    if (!session) return;
    session.answered = false;
    if (session.index >= session.queue.length) { session.current = null; renderLearn(); return; }
    var id = session.queue[session.index];
    if (session.index > 0 && session.index % 4 === 0 && session.queue.length - session.index >= 2 && !session.matchDone) {
      var group = session.queue.slice(session.index, session.index + 4);
      var mq = makeMatchQuestion(group, session.isReview);
      if (mq) { session.current = mq; session.matchDone = true; renderLearn(); return; }
    }
    session.matchDone = false;
    var qt = pickQtypeFor(id, session.isReview, session.round);
    session.current = makeQuestion(id, qt, session.isReview);
    if (!session.current && qt === "choice") {
      var it2 = resolveItem(id);
      if (it2 && it2.examples.length) session.current = makeQuestion(id, "cloze", session.isReview);
    }
    if (!session.current) { session.index++; nextQuestion(); return; }
    renderLearn();
  }
  function advanceSession() {
    if (!session) return;
    if (session.current && session.current.qtype === "match") session.index += session.current.items.length;
    else session.index += 1;
    session.round++;
    nextQuestion();
  }
  function levelBadge(id) {
    var it = state.pkg.items[id];
    if (!it) return "";
    var extra = it.needsReview ? ' <span class="lr-flag">待复习</span>' : "";
    return '<span class="lr-level lr-lv' + it.level + '">' + LEVEL_LABEL[it.level] + "</span>" + extra;
  }
  function renderLearn() {
    var host = document.getElementById("learn-body");
    if (!host) return;
    var html = "";
    if (state.loadError) {
      html += '<div class="lr-alert"><p><b>学习记录读取异常。</b>' + esc(state.loadError) + "</p>" +
        "<p>原始数据已保留、未被覆盖。你可以导出原始数据留存，或导入一份完好备份整体替换。</p>" +
        '<button type="button" class="lr-btn" id="lr-export-raw">导出原始数据</button> ' +
        '<label class="lr-btn lr-file">导入备份<input type="file" id="lr-import-file" accept=".json,application/json" hidden></label></div>';
      host.innerHTML = html;
      bindBackup(host);
      return;
    }
    if (state.storageError) {
      html += '<div class="lr-alert">' + esc(state.storageError) + ' <button type="button" class="lr-btn" id="lr-export-now">立即导出备份</button></div>';
    }
    var ids = allItemIds();
    var due = dueItems();
    var byLang = {}, doneCount = 0, masteredCount = 0;
    ids.forEach(function (id) {
      var p = parseItemId(id);
      var lv = itemLevel(id);
      if (lv >= 1) doneCount++;
      if (lv >= 2) masteredCount++;
      if (p) {
        byLang[p.lang] = byLang[p.lang] || { total: 0, done: 0, mastered: 0, due: 0 };
        byLang[p.lang].total++;
        if (lv >= 1) byLang[p.lang].done++;
        if (lv >= 2) byLang[p.lang].mastered++;
      }
    });
    due.forEach(function (id) { var p = parseItemId(id); if (p && byLang[p.lang]) byLang[p.lang].due++; });
    html += '<div class="lr-stats">' +
      "<span>学习项 <b>" + ids.length + "</b></span>" +
      "<span>今日待复习 <b>" + due.length + "</b></span>" +
      "<span>已完成（接触并练习）<b>" + doneCount + "</b></span>" +
      "<span>已掌握（理解级以上）<b>" + masteredCount + "</b></span></div>";
    html += '<div class="lr-langstats">' + FIVE.filter(function (l) { return byLang[l]; }).map(function (l) {
      var s = byLang[l];
      return "<span>" + esc(langName(l)) + "：共 " + s.total + " · 待复习 " + s.due + " · 已掌握 " + s.mastered + "</span>";
    }).join("") + "</div>";
    html += '<div class="lr-actions">' +
      '<button type="button" class="lr-btn lr-primary" id="lr-start-review"' + (due.length ? "" : " disabled") + ">开始今日复习（" + due.length + "）</button>" +
      '<button type="button" class="lr-btn" id="lr-start-practice">练习新词</button>' +
      '<button type="button" class="lr-btn" id="lr-export">导出备份</button>' +
      '<label class="lr-btn lr-file">导入备份<input type="file" id="lr-import-file" accept=".json,application/json" hidden></label>' +
      '<span class="lr-note">记录只存本机浏览器；换设备请导出后在新设备导入（整体替换，不合并）。</span></div>';
    html += '<div id="lr-train-host"></div>';
    html += '<div id="lr-import-area"></div>';
    if (session) html += renderSession();
    html += '<h3 class="lr-h">全部学习项</h3>';
    if (!ids.length) {
      html += '<p class="lr-empty">还没有学习项。在文章「生词与词组」、词根派生词、书刊词组处点「加入学习」，或划词后在解析弹窗里加入。</p>';
    } else {
      html += '<div class="lr-list">' + ids.map(function (id) {
        var item = resolveItem(id);
        var it = state.pkg.items[id];
        return '<div class="lr-item" data-item="' + esc(id) + '">' +
          '<span class="lr-form" lang="' + (item ? item.lang : "") + '">' + esc(item ? item.form : id) + "</span>" +
          (item && item.phon ? '<span class="lr-phon">' + esc(item.phon) + "</span>" : "") +
          '<span class="lr-gloss">' + esc(item ? item.gloss : "") + "</span>" +
          levelBadge(id) +
          '<span class="lr-next">' + (it.nextReviewAt ? "下次复习 " + esc(it.nextReviewAt) : "") + "</span>" +
          '<span class="lr-item-actions">' +
          '<button type="button" class="lr-mini" data-act="practice" data-id="' + esc(id) + '">练习</button>' +
          '<button type="button" class="lr-mini" data-act="known" data-id="' + esc(id) + '">认识</button>' +
          '<button type="button" class="lr-mini" data-act="unknown" data-id="' + esc(id) + '">不认识</button>' +
          '<button type="button" class="lr-mini" data-act="detail" data-id="' + esc(id) + '">记录</button>' +
          "</span></div>";
      }).join("") + "</div>";
    }
    html += '<div id="lr-detail"></div>';
    host.innerHTML = html;
    bindLearn(host);
  }
  function renderSession() {
    if (!session) return "";
    var total = session.queue.length;
    var done = Math.min(session.index, total);
    var h = '<div class="lr-session"><div class="lr-session-head"><b>' + (session.mode === "review" ? "今日复习" : "练习") + "</b><span>进度 " + done + " / " + total + "</span>" +
      '<button type="button" class="lr-mini" id="lr-end-session">结束</button></div>';
    if (!session.current) {
      var ok = session.results.filter(function (r) { return r.correct; }).length;
      h += '<p class="lr-done">本轮完成：答对 ' + ok + " / " + session.results.length + "。</p></div>";
      return h;
    }
    var q = session.current;
    if (q.qtype === "match") {
      h += '<p class="lr-q">配对：为每个词选择正确释义。</p><div class="lr-match">';
      q.items.forEach(function (item, i) {
        h += '<div class="lr-match-row"><span class="lr-form">' + esc(item.form) + '</span><select data-match="' + i + '"><option value="-1">选择释义…</option>' +
          q.glossOrder.map(function (gi) { return '<option value="' + gi + '">' + esc(q.items[gi].gloss || q.items[gi].form) + "</option>"; }).join("") +
          "</select></div>";
      });
      h += '</div><button type="button" class="lr-btn lr-primary" id="lr-match-submit"' + (session.answered ? " disabled" : "") + ">提交</button>";
    } else {
      var item = q.item;
      h += '<p class="lr-q-lang">' + esc(langName(item.lang)) + " · " + levelBadge(q.itemId) + "</p>";
      if (q.qtype === "choice") {
        h += '<p class="lr-q">' + esc(q.prompt) + '</p><div class="lr-choices">' +
          q.choices.map(function (c, i) {
            var cls = "lr-choice";
            if (session.answered) cls += c.correct ? " lr-right" : (session.picked === i ? " lr-wrong" : "");
            return '<button type="button" class="' + cls + '" data-choice="' + i + '"' + (session.answered ? " disabled" : "") + ">" + esc(c.text) + "</button>";
          }).join("") + "</div>";
      } else if (q.qtype === "cloze") {
        h += '<p class="lr-q">' + esc(q.prompt) + '</p><p class="lr-sent" lang="' + item.lang + '">' + esc(q.blanked) + "</p>" +
          (q.translation ? '<p class="lr-trans">' + esc(q.translation) + "</p>" : "") +
          '<input type="text" class="lr-input" id="lr-answer" autocomplete="off" placeholder="输入空缺处的词">' +
          '<button type="button" class="lr-btn lr-primary" id="lr-submit"' + (session.answered ? " disabled" : "") + ">提交</button>";
      } else if (q.qtype === "dictation") {
        h += '<p class="lr-q">' + esc(q.prompt) + '</p><button type="button" class="lr-btn" id="lr-speak">▶ 朗读句子</button>' +
          '<input type="text" class="lr-input" id="lr-answer" autocomplete="off" placeholder="写出听到的整句">' +
          '<button type="button" class="lr-btn lr-primary" id="lr-submit"' + (session.answered ? " disabled" : "") + ">提交</button>";
      } else if (q.qtype === "write-sentence") {
        h += '<p class="lr-q">' + esc(q.prompt) + '</p><input type="text" class="lr-input" id="lr-answer" autocomplete="off" placeholder="写一个句子">' +
          '<button type="button" class="lr-btn lr-primary" id="lr-submit"' + (session.answered ? " disabled" : "") + ">提交</button>" +
          '<p class="lr-note">机器只核对是否包含目标词与长度；句子是否通顺得体请用下方自评。</p>';
      }
    }
    if (session.feedback) h += '<div class="lr-feedback">' + session.feedback + "</div>";
    if (session.answered && q.qtype !== "match") {
      h += '<div class="lr-after"><button type="button" class="lr-btn lr-primary" id="lr-next">下一题</button>' +
        '<button type="button" class="lr-mini" id="lr-rate-known">自评：认识</button>' +
        '<button type="button" class="lr-mini" id="lr-rate-unknown">自评：不认识</button>' +
        '<button type="button" class="lr-mini" id="lr-bad-question">题目有误</button></div>';
    }
    if (session.answered && q.qtype === "match") {
      h += '<div class="lr-after"><button type="button" class="lr-btn lr-primary" id="lr-next">下一题</button></div>';
    }
    h += "</div>";
    return h;
  }
  function feedbackHtml(q, judged, result) {
    var item = q.item;
    var h = judged.correct ? '<p class="lr-ok">答对了。</p>' : '<p class="lr-bad">答错了。</p>';
    if (q.qtype === "dictation") {
      h += '<p>原句：<span lang="' + item.lang + '">' + esc(q.sentence) + "</span></p>" +
        "<p>相似度 " + Math.round(judged.similarity * 100) + "%" + (judged.keywordsOk ? "" : "，关键词未全中") + "（通过线 95% 且关键词全中）。</p>";
    }
    if (q.qtype === "cloze") h += "<p>答案：" + esc(item.form) + "</p>";
    if (q.qtype === "write-sentence") h += "<p>参考：" + esc(item.form) + " — " + esc(item.gloss || "") + (item.coll ? "；常用搭配：" + esc(item.coll) : "") + "</p>";
    if (result && result.derived) {
      var d = result.derived;
      h += '<p class="lr-note">' + (d.counted ? "本题计入升级累计。" : "本题未计入升级累计（" + esc(reasonZh(d.reason)) + "）。") + "当前状态：" + LEVEL_LABEL[result.cache.level] + "。</p>";
    }
    return h;
  }
  function reasonZh(r) {
    return { "same-question-7d": "7 天内同题已计入过", "same-source-same-day": "同日同来源已计入过", "incorrect-answer": "答错", "not-a-level": "自评/接触证据不计入升级", "cleared-by-wrongs": "已被清零", "invalidated-by-question-fix": "题目已修正失效" }[r] || String(r || "");
  }
  function bindLearn(host) {
    var q = function (sel) { return host.querySelector(sel); };
    var startReview = q("#lr-start-review");
    if (startReview) startReview.addEventListener("click", function () { startSession("review"); });
    var startPractice = q("#lr-start-practice");
    if (startPractice) startPractice.addEventListener("click", function () { startSession("practice"); });
    var endBtn = q("#lr-end-session");
    if (endBtn) endBtn.addEventListener("click", function () { session = null; renderLearn(); });
    host.querySelectorAll("[data-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!session || session.answered) return;
        session.answered = true;
        var idx = +btn.getAttribute("data-choice");
        session.picked = idx;
        host.querySelectorAll("[data-choice]").forEach(function (b) { b.disabled = true; });
        answerQuestion(session.current, idx).then(function (r) {
          session.results.push({ correct: r.judged.correct });
          session.feedback = feedbackHtml(session.current, r.judged, r);
          renderLearn();
        }).catch(function (e) {
          session.feedback = '<p class="lr-bad">' + esc(e.message) + "</p>";
          renderLearn();
        });
      });
    });
    var submit = q("#lr-submit");
    if (submit) submit.addEventListener("click", function () {
      if (!session || session.answered) return;
      session.answered = true;
      submit.disabled = true;
      var input = q("#lr-answer");
      var val = input ? input.value : "";
      answerQuestion(session.current, val).then(function (r) {
        session.results.push({ correct: r.judged.correct });
        session.feedback = feedbackHtml(session.current, r.judged, r);
        renderLearn();
      }).catch(function (e) {
        session.feedback = '<p class="lr-bad">' + esc(e.message) + "</p>";
        renderLearn();
      });
    });
    var speak = q("#lr-speak");
    if (speak) speak.addEventListener("click", function () {
      if (session && session.current && window.FLROSE_UI && window.FLROSE_UI.tts) {
        window.FLROSE_UI.tts.speak({ text: session.current.sentence, voiceCode: window.FLROSE_UI.tts.code(session.current.item.lang) });
      }
    });
    var matchSubmit = q("#lr-match-submit");
    if (matchSubmit) matchSubmit.addEventListener("click", function () {
      if (!session || session.answered) return;
      session.answered = true;
      matchSubmit.disabled = true;
      var mapping = [];
      host.querySelectorAll("[data-match]").forEach(function (sel) { mapping[+sel.getAttribute("data-match")] = +sel.value; });
      answerMatch(session.current, mapping).then(function (rs) {
        rs.forEach(function (r) { session.results.push({ correct: r.correct }); });
        session.feedback = rs.map(function (r) {
          var it = resolveItem(r.itemId);
          return "<p>" + esc(it ? it.form : r.itemId) + "：" + (r.correct ? "配对正确" : "配对错误（应为：" + esc(it ? it.gloss : "") + "）") + "</p>";
        }).join("");
        renderLearn();
      });
    });
    var next = q("#lr-next");
    if (next) next.addEventListener("click", function () { session.feedback = null; session.picked = null; advanceSession(); });
    var rk = q("#lr-rate-known"), ru = q("#lr-rate-unknown");
    if (rk) rk.addEventListener("click", function () { if (session && session.current && !session.rated) { session.rated = true; rk.disabled = true; if (ru) ru.disabled = true; selfRate(session.current.itemId, "known", session.isReview).then(renderLearn).catch(function () {}); } });
    if (ru) ru.addEventListener("click", function () { if (session && session.current && !session.rated) { session.rated = true; ru.disabled = true; if (rk) rk.disabled = true; selfRate(session.current.itemId, "unknown", session.isReview).then(renderLearn).catch(function () {}); } });
    var bad = q("#lr-bad-question");
    if (bad) bad.addEventListener("click", function () {
      if (!session || !session.current) return;
      var cur = session.current;
      if (!window.confirm("将本题（" + cur.questionId + "）的全部证据标记为失效？事实记录不会删除，状态会按剩余证据重算。")) return;
      invalidate(cur.itemId, cur.questionId, cur.questionVersion, "用户报告题目有误").then(function (r) {
        session.feedback = "<p>已失效 " + r.evIds.length + " 条证据，状态：" + LEVEL_LABEL[r.before.level] + " → " + LEVEL_LABEL[r.after.level] + "。</p>";
        renderLearn();
      });
    });
    host.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id"), act = btn.getAttribute("data-act");
        if (act === "practice") startSession("practice", [id]);
        else if (act === "known") selfRate(id, "known", false).then(renderLearn);
        else if (act === "unknown") selfRate(id, "unknown", false).then(renderLearn);
        else if (act === "detail") renderDetail(id);
      });
    });
    bindBackup(host);
  }
  function renderDetail(itemId) {
    var host = document.getElementById("lr-detail");
    if (!host) return;
    var item = state.pkg.items[itemId];
    var meta = resolveItem(itemId);
    if (!item || !meta) { host.innerHTML = ""; return; }
    var sim = simulate(item, false, batchOffsetMap(state.pkg)[itemId] || 0);
    var h = '<div class="lr-detail"><h4>' + esc(meta.form) + " · " + esc(langName(meta.lang)) + "</h4>" +
      "<p>" + esc(meta.phon) + " " + esc(meta.gloss) + "</p>" +
      (meta.coll ? "<p>常用搭配：" + esc(meta.coll) + "</p>" : "") +
      meta.examples.map(function (ex) {
        return '<p class="lr-ex" lang="' + meta.lang + '">' + esc(ex.text) + (ex.translation ? '<br><span class="lr-trans">' + esc(ex.translation) + "</span>" : "") + ' <span class="lr-note">（' + esc(ex.sourceTitle) + "）</span></p>";
      }).join("") +
      "<p>状态：" + LEVEL_LABEL[item.level] + "；证据 " + item.facts.length + " 条；下次复习 " + esc(item.nextReviewAt || "—") + "</p>" +
      '<table class="lr-facts"><thead><tr><th>#</th><th>日期</th><th>类型</th><th>结果</th><th>计入</th></tr></thead><tbody>' +
      item.facts.map(function (f) {
        var d = sim.derived[f.evId] || {};
        var res = f.level === "A" ? (f.correct ? "答对" : "答错") : (f.level === "B" ? (f.rating === "known" ? "自评认识" : "自评不认识") : "接触");
        return "<tr><td>" + f.seq + "</td><td>" + esc(f.date) + "</td><td>" + esc(f.qtype) + (f.isReview ? "（复习）" : "") + "</td><td>" + res + "</td><td>" + (d.counted ? "计入" : esc(reasonZh(d.reason))) + "</td></tr>";
      }).join("") + "</tbody></table>";
    var diff = replayDiff(itemId);
    if (diff && diff.diffs.length) {
      h += '<div class="lr-replay"><p>失效证据重算（replay）与当前状态有差异：</p><ul>' +
        diff.diffs.map(function (d) { return "<li>" + esc(d.field) + "：" + esc(String(d.current)) + " → " + esc(String(d.replay)) + "</li>"; }).join("") +
        '</ul><button type="button" class="lr-btn" id="lr-apply-replay">按重算结果更新状态</button></div>';
    }
    h += '<div class="lr-detail-actions"><button type="button" class="lr-mini" id="lr-remove-item">移除此学习项</button>' +
      '<button type="button" class="lr-mini" id="lr-close-detail">关闭</button></div></div>';
    host.innerHTML = h;
    var applyBtn = host.querySelector("#lr-apply-replay");
    if (applyBtn) applyBtn.addEventListener("click", function () { applyReplay(itemId).then(function () { renderLearn(); renderDetail(itemId); }); });
    host.querySelector("#lr-remove-item").addEventListener("click", function () {
      if (!window.confirm("移除学习项「" + meta.form + "」？其 " + item.facts.length + " 条证据记录将一并删除（建议先导出备份）。")) return;
      removeItem(itemId).then(renderLearn);
    });
    host.querySelector("#lr-close-detail").addEventListener("click", function () { host.innerHTML = ""; });
  }
  function downloadJson(filename, text) {
    var blob = new Blob([text], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
  }
  function bindBackup(host) {
    var exp = host.querySelector("#lr-export");
    if (exp) exp.addEventListener("click", function () {
      downloadJson("flrose-learning-backup-" + todayStr() + ".json", JSON.stringify(exportPackage(), null, 2));
    });
    var expNow = host.querySelector("#lr-export-now");
    if (expNow) expNow.addEventListener("click", function () {
      downloadJson("flrose-learning-backup-" + todayStr() + ".json", JSON.stringify(exportPackage(), null, 2));
    });
    var expRaw = host.querySelector("#lr-export-raw");
    if (expRaw) expRaw.addEventListener("click", function () {
      downloadJson("flrose-learning-raw-" + todayStr() + ".json", state.rawPreserved || "");
    });
    var file = host.querySelector("#lr-import-file");
    if (file) file.addEventListener("change", function () {
      var f = file.files && file.files[0];
      if (!f) return;
      f.text().then(function (text) {
        var preview = importPreview(text);
        var area = document.getElementById("lr-import-area") || host;
        if (!preview.ok) {
          area.innerHTML = '<div class="lr-alert"><p><b>导入被拒绝</b>（当前数据未改动）：</p><ul>' +
            preview.errors.slice(0, 12).map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul></div>";
          return;
        }
        var s = preview.summary;
        area.innerHTML = '<div class="lr-import-preview"><p><b>导入预览</b>：学习项 ' + s.items + " 个，证据 " + s.facts + " 条；状态分布 未学 " + s.byLevel[0] + " / 学习中 " + s.byLevel[1] + " / 已理解 " + s.byLevel[2] + " / 已掌握 " + s.byLevel[3] +
          (s.exportedAt ? "；备份导出于 " + esc(s.exportedAt) : "") + "。</p>" +
          (preview.repairs.length ? "<p>将自动修复：" + preview.repairs.map(esc).join("；") + "</p>" : "") +
          (preview.replayNotes && preview.replayNotes.length ? "<p>注意：以下学习项的状态为失效重算（replay）结果，导入后将按该状态生效：</p><ul>" + preview.replayNotes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" : "") +
          "<p>导入将<b>整体替换</b>当前学习记录（不合并）。建议先导出当前数据留存。</p>" +
          '<button type="button" class="lr-btn" id="lr-import-export-first">先导出当前数据</button> ' +
          '<button type="button" class="lr-btn lr-primary" id="lr-import-confirm">确认整体替换</button> ' +
          '<button type="button" class="lr-btn" id="lr-import-cancel">取消</button></div>';
        area.querySelector("#lr-import-export-first").addEventListener("click", function () {
          downloadJson("flrose-learning-backup-" + todayStr() + ".json", JSON.stringify(exportPackage(), null, 2));
        });
        area.querySelector("#lr-import-cancel").addEventListener("click", function () { area.innerHTML = ""; });
        area.querySelector("#lr-import-confirm").addEventListener("click", function () {
          importApply(preview).then(function () { session = null; renderLearn(); });
        });
      });
    });
  }

  /* ---------- entry points: popup learn bar + add buttons ---------- */
  var lastSelection = { text: "", lang: null };
  function captureSelection() {
    try {
      var sel = window.getSelection();
      var text = sel ? String(sel.toString() || "").trim() : "";
      if (text && text.length <= 120) {
        lastSelection.text = text;
        lastSelection.lang = (typeof window.detectLang === "function") ? window.detectLang(text) : null;
      }
    } catch (e) {}
  }
  function learnBarHtml(lang, form) {
    var itemId = makeItemId(lang, form);
    var exists = !!state.pkg.items[itemId];
    return '<div class="lr-learnbar" data-lr-bar="1">' +
      (exists
        ? '<span class="lr-learned">已在学习项中</span><button type="button" class="lr-mini" data-lr-goto="1">去练习</button>'
        : '<button type="button" class="lr-mini lr-add" data-lr-add="1" data-lang="' + esc(lang) + '" data-form="' + esc(form) + '">＋ 加入学习</button>') +
      "</div>";
  }
  function popupTargetForm(bodyEl) {
    function shortForm(t) {
      t = String(t || "").trim().replace(/\s+/g, " ");
      var tk = normalizeTokens(t);
      return (tk.length >= 1 && tk.length <= 8) ? t : null;
    }
    var origEl = null;
    if (bodyEl.id === "lk-body") origEl = document.getElementById("lk-orig");
    if (!origEl) origEl = bodyEl.querySelector(".lk-orig");
    if (origEl) {
      var mark = origEl.querySelector("mark");
      if (mark) { var mf = shortForm(mark.textContent); if (mf) return mf; }
      var of = shortForm(origEl.textContent);
      if (of) return of;
    }
    var sel = lastSelection.text;
    if (sel) {
      var hay = (origEl ? origEl.textContent : "") + "\n" + bodyEl.textContent;
      if (hay.indexOf(sel) >= 0) return shortForm(sel);
    }
    return null;
  }
  function injectLearnBar(bodyEl) {
    if (!bodyEl || bodyEl.querySelector("[data-lr-bar]")) return;
    var form = popupTargetForm(bodyEl);
    if (!form) return;
    var toks = normalizeTokens(form);
    if (!toks.length || toks.length > 8) return;
    var lang = (form === lastSelection.text) ? lastSelection.lang : null;
    if (!lang || FIVE.indexOf(lang) < 0) {
      lang = (typeof window.detectLang === "function") ? window.detectLang(form) : "en";
    }
    var div = document.createElement("div");
    div.innerHTML = learnBarHtml(lang, form);
    bodyEl.appendChild(div.firstChild);
  }
  function observePopups() {
    ["lk-body", "bk-lk-body", "uni-lk-body"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || typeof MutationObserver === "undefined") return;
      var obs = new MutationObserver(function () {
        if (el.innerHTML && !el.querySelector("[data-lr-bar]")) injectLearnBar(el);
      });
      obs.observe(el, { childList: true });
    });
    document.addEventListener("click", function (e) {
      var add = e.target.closest ? e.target.closest("[data-lr-add]") : null;
      if (add) {
        addItem(add.getAttribute("data-lang"), add.getAttribute("data-form"), "popup").then(function (r) {
          var bar = add.closest("[data-lr-bar]");
          if (bar) bar.innerHTML = '<span class="lr-learned">已加入学习</span><button type="button" class="lr-mini" data-lr-goto="1">去练习</button>';
          return r;
        }).catch(function (e) {
          var bar = add.closest("[data-lr-bar]");
          if (bar) bar.innerHTML = '<span class="lr-flag">' + esc(e.message) + "</span>";
        });
        return;
      }
      var gotoBtn = e.target.closest ? e.target.closest("[data-lr-goto]") : null;
      if (gotoBtn) showLearnView();
    });
  }
  function injectVocabButtons() {
    var vocab = document.querySelector(".vocab-section");
    if (!vocab || vocab.querySelector("[data-lr-vocab-add]")) return;
    var head = vocab.querySelector("h2");
    if (head) {
      var all = document.createElement("button");
      all.type = "button";
      all.className = "lr-mini";
      all.setAttribute("data-lr-vocab-add", "all");
      all.textContent = "全部加入学习";
      head.appendChild(document.createTextNode(" "));
      head.appendChild(all);
    }
    vocab.querySelectorAll(".vocab-item").forEach(function (btn) {
      var termEl = btn.querySelector(".vocab-term");
      if (!termEl) return;
      var span = document.createElement("span");
      span.className = "lr-vocab-add";
      span.setAttribute("data-lr-vocab-add", "one");
      span.setAttribute("data-form", termEl.textContent.trim());
      span.setAttribute("data-lang", btn.getAttribute("lang") || "en");
      span.textContent = "＋学习";
      btn.appendChild(span);
    });
  }
  function injectRootButtons() {
    var detail = document.getElementById("root-detail");
    if (!detail || detail.classList.contains("hidden")) return;
    detail.querySelectorAll(".root-ex-list li").forEach(function (el) {
      if (el.querySelector("[data-lr-root-add]")) return;
      var w = el.querySelector(".root-ex-w");
      var form = w ? w.textContent.trim() : "";
      if (!form) return;
      var tab = document.querySelector('#roots-lang-tabs [aria-pressed="true"]');
      var lang = (tab && tab.getAttribute("data-roots-lang")) || ((typeof window.detectLang === "function") ? window.detectLang(form) : "en");
      var span = document.createElement("span");
      span.className = "lr-vocab-add";
      span.setAttribute("data-lr-root-add", "1");
      span.setAttribute("data-form", form);
      span.setAttribute("data-lang", lang);
      span.textContent = "＋学习";
      el.appendChild(span);
    });
  }
  function injectBookButtons() {
    var body = document.getElementById("book-reader-body");
    if (!body) return;
    body.querySelectorAll(".bk-phitem").forEach(function (el) {
      if (el.querySelector("[data-lr-book-add]")) return;
      var form = (el.getAttribute("data-ph") || "").trim();
      if (!form) return;
      var lang = el.getAttribute("data-lang") || "en";
      var span = document.createElement("span");
      span.className = "lr-vocab-add";
      span.setAttribute("data-lr-book-add", "1");
      span.setAttribute("data-form", form);
      span.setAttribute("data-lang", lang);
      span.textContent = "＋学习";
      el.appendChild(span);
    });
  }
  function observeEntries() {
    if (typeof MutationObserver === "undefined") return;
    var targets = ["reader-article", "root-detail", "book-reader-body"];
    targets.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var obs = new MutationObserver(function () {
        injectVocabButtons();
        injectRootButtons();
        injectBookButtons();
      });
      obs.observe(el, { childList: true, subtree: true });
    });
    document.addEventListener("click", function (e) {
      var one = e.target.closest ? e.target.closest("[data-lr-vocab-add='one'],[data-lr-root-add],[data-lr-book-add]") : null;
      if (one) {
        e.preventDefault();
        e.stopPropagation();
        var form = one.getAttribute("data-form"), lang = one.getAttribute("data-lang") || "en";
        addItem(lang, form, "entry").then(function () { one.textContent = "已加入"; }).catch(function () { one.textContent = "加入失败"; });
        return;
      }
      var all = e.target.closest ? e.target.closest("[data-lr-vocab-add='all']") : null;
      if (all) {
        var vocab = document.querySelector(".vocab-section");
        if (!vocab) return;
        var jobs = [];
        vocab.querySelectorAll(".vocab-item").forEach(function (btn) {
          var termEl = btn.querySelector(".vocab-term");
          if (termEl) jobs.push(addItem(btn.getAttribute("lang") || "en", termEl.textContent.trim(), "article-vocab"));
        });
        Promise.all(jobs).then(function () {
          all.textContent = "已全部加入（" + jobs.length + "）";
          injectVocabButtons();
        });
      }
    }, true);
  }
  function showLearnView() {
    if (window.FLROSE_UI && window.FLROSE_UI.views) {
      window.FLROSE_UI.views.show("view-learn", { nav: "learn", scroll: 0, render: renderLearn });
    } else {
      renderLearn();
    }
  }
  function init() {
    document.addEventListener("mouseup", captureSelection, true);
    document.addEventListener("touchend", captureSelection, true);
    var nav = document.getElementById("nav-learn");
    if (nav) nav.addEventListener("click", showLearnView);
    listeners.push(function () {
      var view = document.getElementById("view-learn");
      if (view && !view.classList.contains("hidden")) renderLearn();
      var badge = document.getElementById("nav-learn-due");
      if (badge) {
        var n = dueItems().length;
        badge.textContent = n ? String(n) : "";
        badge.style.display = n ? "" : "none";
      }
    });
    observePopups();
    observeEntries();
    whenReady();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.__flroseLearn = {
    state: state,
    load: load,
    persist: persist,
    addItem: addItem,
    removeItem: removeItem,
    recordEvidence: recordEvidence,
    answerQuestion: answerQuestion,
    answerMatch: answerMatch,
    selfRate: selfRate,
    makeQuestion: makeQuestion,
    makeMatchQuestion: makeMatchQuestion,
    invalidate: invalidate,
    replayDiff: replayDiff,
    applyReplay: applyReplay,
    validatePackage: validatePackage,
    importPreview: importPreview,
    importApply: importApply,
    exportPackage: exportPackage,
    simulate: simulate,
    batchSize: BATCH_SIZE,
    batchOffsetMap: batchOffsetMap,
    judgeDictation: judgeDictation,
    judgeCloze: judgeCloze,
    judgeWriteSentence: judgeWriteSentence,
    itemLevel: itemLevel,
    allItemIds: allItemIds,
    parseItemId: parseItemId,
    makeItemId: makeItemId,
    normalizeTokens: normalizeTokens,
    resolveItem: resolveItem,
    dueItems: dueItems,
    showLearnView: showLearnView,
    setClock: function (fn) { clockFn = fn; },
    _resetClock: function () { clockFn = function () { return new Date(); }; }
  };
})();
