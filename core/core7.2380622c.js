// flrose stage 5 core7: course paths + listening/shadowing/sentence training.
// Additive layer over core6 learning records (Schema v1 frozen structure
// unchanged). Course progress is derived from learning-record facts plus
// two local progress keys (article read-done, stage-A read marker); no
// second source of truth for mastery. Gates only assess: every unit stays
// enterable; unmastered checkpoints show a remediation recommendation.
// Evidence mapping (stored qtypes unchanged, see stage-5 report):
//   dictation        -> A, qtype "dictation" (judgeDictation v3.2)
//   sentence-making  -> A qtype "write-sentence" when rule criteria met,
//                       else B qtype "contact" rating "unknown"
//   shadowing        -> C qtype "contact" on completion, or B self-rate
//                       ("known"/"unknown"); never counts as A.
(function () {
  "use strict";
  var FIVE = ["en", "fr", "es", "it", "de"];
  var LANG_ZH = { en: "英语", fr: "法语", es: "西班牙语", it: "意大利语", de: "德语" };
  var READ_KEY = "flrose-course-read-v1";
  var A_KEY = "flrose-course-a-v1";
  var BATCH_MASTER_RATIO = 0.8;
  var ARTICLE_MASTER_RATIO = 0.7;
  var QUIZ_PASS = 3, QUIZ_N = 4;

  function L() { return window.__flroseLearn || null; }
  function CD() { return window.COURSE_DATA || null; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function langZh(c) { return (window.LANGS && window.LANGS[c] && window.LANGS[c].nameZh) || LANG_ZH[c] || c; }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function lsGet(k) { try { return JSON.parse(window.localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- derived state ---------- */
  function itemOf(id) {
    var l = L(); if (!l || !l.state || !l.state.pkg) return null;
    return l.state.pkg.items[id] || null;
  }
  function levelOf(id) { var it = itemOf(id); return it ? (it.level || 0) : 0; }
  function hasFact(id, pred) {
    var it = itemOf(id); if (!it) return false;
    return (it.facts || []).some(pred);
  }
  function batchIds(lang, bi) {
    var cd = CD(); if (!cd || !cd.langs[lang]) return [];
    var l = L(); if (!l) return [];
    return (cd.langs[lang].batches[bi] || []).map(function (f) { return l.makeItemId(lang, f); });
  }
  function batchState(lang, bi) {
    var ids = batchIds(lang, bi);
    var added = 0, mastered = 0, aOk = 0, aTot = 0;
    ids.forEach(function (id) {
      if (hasFact(id, function (f) { return f.level === "C" && f.exerciseId === "contact-add"; })) added++;
      if (levelOf(id) >= 2) mastered++;
      var it = itemOf(id);
      (it ? it.facts || [] : []).forEach(function (f) {
        if (f.level === "A") { aTot++; if (f.correct) aOk++; }
      });
    });
    return {
      total: ids.length, added: added, mastered: mastered,
      done: ids.length > 0 && added === ids.length,
      masteredOk: ids.length > 0 && mastered / ids.length >= BATCH_MASTER_RATIO,
      accuracy: aTot ? aOk / aTot : null
    };
  }
  function articleVocabIds(articleId) {
    var l = L(); if (!l) return [];
    var art = (window.ARTICLES || []).filter(function (a) { return a.id === articleId; })[0];
    if (!art) return [];
    var seen = {}, out = [];
    (art.paras || []).forEach(function (p) {
      (p.sents || []).forEach(function (s) {
        (s.phrases || []).forEach(function (ph) {
          var id = l.makeItemId(art.lang, ph[0]);
          if (!seen[id]) { seen[id] = true; out.push(id); }
        });
      });
    });
    return out;
  }
  function readDoneMap() { return lsGet(READ_KEY); }
  function articleState(articleId) {
    var ids = articleVocabIds(articleId);
    var mastered = ids.filter(function (id) { return levelOf(id) >= 2; }).length;
    var read = !!readDoneMap()[articleId];
    return {
      read: read, vocabTotal: ids.length, vocabMastered: mastered,
      masteredOk: read && (ids.length === 0 || mastered / ids.length >= ARTICLE_MASTER_RATIO)
    };
  }
  function masteredFams(lang) {
    var cd = CD(), l = L(), out = {};
    if (!cd || !cd.langs[lang] || !l || !l.state || !l.state.pkg) return out;
    var map = cd.langs[lang].famOfSlug || {};
    Object.keys(l.state.pkg.items).forEach(function (id) {
      var p = l.parseItemId(id);
      if (!p || p.lang !== lang || p.type !== "vocab") return;
      if (levelOf(id) < 2) return;
      var fi = map[p.slug];
      if (fi === undefined) fi = map[p.slug.replace(/[à-öø-ÿ]/g, function (c) { return c.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); })];
      if (fi !== undefined) out[fi] = true;
    });
    return out;
  }
  function coverageOf(lang, articleId) {
    var cd = CD(); if (!cd || !cd.langs[lang]) return 0;
    var a = cd.langs[lang].articles[articleId];
    if (!a || !a.total) return 0;
    var mf = masteredFams(lang), hit = 0;
    Object.keys(a.fam).forEach(function (fi) { if (mf[fi]) hit += a.fam[fi]; });
    return hit / a.total;
  }
  function overallCoverage(lang) {
    var cd = CD(); if (!cd || !cd.langs[lang]) return 0;
    var mf = masteredFams(lang), hit = 0, tot = 0;
    Object.keys(cd.langs[lang].articles).forEach(function (id) {
      var a = cd.langs[lang].articles[id];
      tot += a.total;
      Object.keys(a.fam).forEach(function (fi) { if (mf[fi]) hit += a.fam[fi]; });
    });
    return tot ? hit / tot : 0;
  }
  function quizItems(lang) { return batchIds(lang, 0).slice(0, QUIZ_N); }
  function stageAState(lang) {
    var a = lsGet(A_KEY)[lang] || {};
    var qids = quizItems(lang);
    var passed = qids.filter(function (id) {
      return hasFact(id, function (f) { return f.level === "A" && f.qtype === "choice" && f.correct === true; });
    }).length;
    var attempted = qids.some(function (id) {
      return hasFact(id, function (f) { return f.level === "A" && f.qtype === "choice"; });
    });
    return { read: !!a.read, attempted: attempted, passed: passed, total: qids.length,
      done: !!a.read || attempted, masteredOk: passed >= QUIZ_PASS };
  }
  function courseState(lang) {
    var cd = CD(); if (!cd || !cd.langs[lang]) return null;
    var d = cd.langs[lang];
    var batches = d.batches.map(function (_, bi) { return batchState(lang, bi); });
    var bDone = batches.length > 0 && batches.every(function (b) { return b.done; });
    var bMastered = batches.length > 0 && batches.every(function (b) { return b.masteredOk; });
    var remBatch = -1;
    for (var i = 0; i < batches.length; i++) if (!batches[i].masteredOk) { remBatch = i; break; }
    var intro = d.intro.map(function (id) { return { id: id, st: articleState(id) }; });
    var adv = d.advanced.map(function (id) { return { id: id, st: articleState(id) }; });
    var cDone = intro.length > 0 && intro.every(function (x) { return x.st.read; });
    var cMastered = intro.length > 0 && intro.every(function (x) { return x.st.masteredOk; });
    var nextIntro = null, remArticle = null;
    intro.forEach(function (x) {
      if (!nextIntro && !x.st.read) nextIntro = x.id;
      if (!remArticle && x.st.read && !x.st.masteredOk) remArticle = x.id;
    });
    var dRead = adv.filter(function (x) { return x.st.read; }).length;
    var dMastered = adv.filter(function (x) { return x.st.masteredOk; }).length;
    var nextAdv = null;
    adv.forEach(function (x) { if (!nextAdv && !x.st.read) nextAdv = x.id; });
    var a = stageAState(lang);
    var next = null;
    if (!a.done) next = { kind: "langsys", label: "先读「语言体系 · " + langZh(lang) + "」的发音与核心特点" };
    else if (!a.masteredOk) next = { kind: "quiz", label: "做体系小测（4 题选择，答对 3 题算掌握）" };
    else if (remBatch >= 0 && !batches[remBatch].done) next = { kind: "batch-add", batch: remBatch, label: "加入第 " + (remBatch + 1) + " 批高频词（20 词）" };
    else if (remBatch >= 0) next = { kind: "batch-practice", batch: remBatch, label: "练习第 " + (remBatch + 1) + " 批词汇" };
    else if (nextIntro) next = { kind: "article", id: nextIntro, label: "读下一篇入门文章" };
    else if (remArticle) next = { kind: "article-practice", id: remArticle, label: "补练已读文章的生词" };
    else if (nextAdv) next = { kind: "article", id: nextAdv, label: "挑战下一篇进阶文章" };
    else next = { kind: "done", label: "本语言路径已走完，继续按复习队列巩固" };
    var nextCovId = nextIntro || nextAdv || null;
    return {
      lang: lang, a: a, batches: batches, bDone: bDone, bMastered: bMastered, remBatch: remBatch,
      intro: intro, adv: adv, cDone: cDone, cMastered: cMastered,
      dDone: adv.length > 0 && dRead === adv.length, dMastered: adv.length > 0 && dRead === adv.length && dMastered >= Math.min(2, adv.length),
      dEmpty: adv.length === 0, next: next,
      coverage: overallCoverage(lang),
      nextArticle: nextCovId, nextCoverage: nextCovId ? coverageOf(lang, nextCovId) : null,
      first3Coverage: d.first3.length ? d.first3.reduce(function (s, id) { return s + coverageOf(lang, id); }, 0) / d.first3.length : 0
    };
  }

  /* ---------- actions ---------- */
  function markRead(articleId, on) {
    var m = readDoneMap();
    if (on === false) delete m[articleId]; else m[articleId] = today();
    lsSet(READ_KEY, m);
    renderCourse();
    injectReadBar();
  }
  function markStageARead(lang) {
    var m = lsGet(A_KEY);
    m[lang] = m[lang] || {}; m[lang].read = today();
    lsSet(A_KEY, m);
    renderCourse();
  }
  function addBatch(lang, bi) {
    var l = L(); if (!l) return Promise.resolve(0);
    var cd = CD(); var forms = (cd.langs[lang].batches[bi] || []);
    var chain = Promise.resolve(), n = 0;
    forms.forEach(function (f) {
      chain = chain.then(function () { return l.addItem(lang, f, "course-batch-" + (bi + 1)).then(function () { n++; }); });
    });
    return chain.then(function () { renderCourse(); return n; });
  }
  function openArticle(id) {
    if (typeof window.__flroseOpenArticle === "function") window.__flroseOpenArticle(id);
  }
  function openLangsys(lang, secIdx) {
    if (typeof window.__flroseOpenLangsys === "function") window.__flroseOpenLangsys(lang, secIdx);
  }

  /* ---------- sentence-making judge (rule feedback) ---------- */
  function tokEq(a, b, lang) {
    if (a === b) return true;
    if (lang === "fr" && a.replace(/œ/g, "oe") === b.replace(/œ/g, "oe")) return true;
    return false;
  }
  function collPartners(item) {
    var l = L(); var out = [];
    var coll = (item && item.coll) || "";
    coll.split(/[·；;]/).forEach(function (seg) {
      var latin = seg.replace(/[\u4e00-\u9fff].*$/, "").trim();
      if (!latin) return;
      l.normalizeTokens(latin).forEach(function (t) { out.push(t); });
    });
    var target = l.normalizeTokens(item.form);
    return out.filter(function (t) { return target.indexOf(t) < 0; });
  }
  function judgeSentenceMaking(itemId, text) {
    var l = L();
    var item = l.resolveItem(itemId);
    var lang = item.lang;
    var ans = l.normalizeTokens(text);
    var target = l.normalizeTokens(item.form);
    var targetHit = false;
    for (var i = 0; i + target.length <= ans.length && !targetHit; i++) {
      var ok = true;
      for (var j = 0; j < target.length; j++) if (!tokEq(ans[i + j], target[j], lang)) { ok = false; break; }
      if (ok) targetHit = true;
    }
    var partners = collPartners(item);
    var collHit = partners.length === 0 || partners.some(function (p) { return ans.some(function (t) { return tokEq(t, p, lang); }); });
    var distinct = {}, dc = 0, maxRep = 0;
    ans.forEach(function (t) { if (!distinct[t]) { distinct[t] = 0; dc++; } distinct[t]++; if (distinct[t] > maxRep) maxRep = distinct[t]; });
    var lenOk = ans.length >= 5, distinctOk = dc >= 4, repeatOk = ans.length > 0 && maxRep / ans.length <= 0.4;
    var firstAlpha = String(text || "").match(/[\p{L}]/u);
    var capOk = !!firstAlpha && firstAlpha[0] === firstAlpha[0].toUpperCase() && firstAlpha[0] !== firstAlpha[0].toLowerCase();
    var punctOk = /[.!?。！？…]\s*$/.test(String(text || "").trim());
    var aOk = targetHit && collHit && lenOk && distinctOk && repeatOk && capOk && punctOk;
    var lines = [
      { ok: targetHit, text: targetHit ? "目标词「" + item.form + "」已出现（词形匹配通过）" : "没有用到目标词「" + item.form + "」" },
      { ok: collHit, text: partners.length === 0 ? "本词暂无词表搭配数据，此项按通过计" : (collHit ? "用到了词表搭配中的伙伴词" : "还没有用上常见搭配" + (item.coll ? "（参考：" + item.coll + "）" : "")) },
      { ok: lenOk && distinctOk && repeatOk, text: (lenOk && distinctOk && repeatOk) ? "句子长度与用词丰富度达标" : "句子太短或重复凑数（至少 5 个词、至少 4 个不同词）" },
      { ok: capOk, text: capOk ? "句首大写 ✓" : "句首字母应大写" },
      { ok: punctOk, text: punctOk ? "句末标点 ✓" : "句末应加标点（. ! ?）" }
    ];
    return { aOk: aOk, targetHit: targetHit, collHit: collHit, lenOk: lenOk, distinctOk: distinctOk, repeatOk: repeatOk, capOk: capOk, punctOk: punctOk, lines: lines, item: item };
  }
  function submitSentenceMaking(itemId, text) {
    var l = L();
    var r = judgeSentenceMaking(itemId, text);
    if (r.aOk) {
      var q = l.makeQuestion(itemId, "write-sentence", false);
      return l.answerQuestion(q, text).then(function () { return r; });
    }
    return l.recordEvidence(itemId, {
      level: "B", rating: "unknown", qtype: "contact", isReview: false,
      exerciseId: "sentence-making", questionId: itemId + ":sentence-making:1",
      sourceId: "course-training", sourceLocationId: itemId
    }).then(function () { return r; });
  }

  /* ---------- shadowing ---------- */
  function shadowingSupported() {
    return typeof window.MediaRecorder !== "undefined" &&
      !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }
  function recordShadowing(itemId, rating) {
    var l = L();
    if (rating === "known" || rating === "unknown") {
      return l.recordEvidence(itemId, {
        level: "B", rating: rating, qtype: "contact", isReview: false,
        exerciseId: "shadowing-self", questionId: itemId + ":shadowing:self",
        sourceId: "course-training", sourceLocationId: itemId
      });
    }
    return l.recordEvidence(itemId, {
      level: "C", qtype: "contact", isReview: false,
      exerciseId: "shadowing", questionId: itemId + ":shadowing:done",
      sourceId: "course-training", sourceLocationId: itemId
    });
  }

  /* ---------- course view ---------- */
  function badge(done, mastered, emptyText) {
    if (emptyText) return '<span class="course-badge course-badge-empty">' + esc(emptyText) + "</span>";
    if (mastered) return '<span class="course-badge course-badge-mastered">已掌握</span>';
    if (done) return '<span class="course-badge course-badge-done">已完成</span>';
    return '<span class="course-badge">未完成</span>';
  }
  function artTitle(id) {
    var a = (window.ARTICLES || []).filter(function (x) { return x.id === id; })[0];
    return a ? (a.zhTitle || a.title || id) : id;
  }
  function artBand(id) {
    var a = (window.ARTICLES || []).filter(function (x) { return x.id === id; })[0];
    return a && a.difficulty ? a.difficulty.band : (a ? a.level : "");
  }
  function renderCourse() {
    var host = document.getElementById("course-body");
    if (!host || !CD()) return;
    var html = "";
    FIVE.forEach(function (lang) {
      var st = courseState(lang); if (!st) return;
      var d = CD().langs[lang];
      var covPct = Math.round(st.coverage * 100);
      html += '<section class="course-card" data-course-lang="' + lang + '">';
      html += '<h3>' + esc(langZh(lang)) + ' <span class="course-cov">个人覆盖率 ' + covPct + '%</span></h3>';
      html += '<div class="course-bar" role="img" aria-label="个人覆盖率 ' + covPct + '%"><span style="width:' + covPct + '%"></span></div>';
      html += '<p class="course-note">按已掌握词族计算（站内全部文章加权）；入门三篇当前覆盖率 ' + Math.round(st.first3Coverage * 100) + '%（入门段目标 85%）。' +
        (st.nextArticle ? "下一篇推荐《" + esc(artTitle(st.nextArticle)) + "》覆盖率 " + Math.round(st.nextCoverage * 100) + "%。" : "") + "</p>";
      // stage A
      html += '<div class="course-stage"><h4>阶段 A · 语言体系入门 ' + badge(st.a.done, st.a.masteredOk) + "</h4>" +
        '<p>读发音与核心特点，再做 4 题小测（答对 3 题算掌握）。未掌握也可继续后面的阶段。</p>' +
        '<button type="button" class="lr-btn" data-course-act="langsys" data-lang="' + lang + '" data-sec="0">发音</button> ' +
        '<button type="button" class="lr-btn" data-course-act="langsys" data-lang="' + lang + '" data-sec="1">核心特点</button> ' +
        '<button type="button" class="lr-btn" data-course-act="a-read" data-lang="' + lang + '">' + (st.a.read ? "已读完体系入门" : "标记已读完") + "</button> " +
        '<button type="button" class="lr-btn" data-course-act="quiz" data-lang="' + lang + '">体系小测（已答对 ' + st.a.passed + "/" + st.a.total + "）</button>" +
        '<div class="course-quiz" data-quiz="' + lang + '"></div></div>';
      // stage B
      html += '<div class="course-stage"><h4>阶段 B · 高频基础词汇 ' + badge(st.bDone, st.bMastered) + "</h4>" +
        '<p>共 ' + d.batches.length + ' 批，每批 20 词（按站内语料频次排序）；全部加入后前三篇入门文章覆盖率约 ' + Math.round((d.batchTargetFirst3 || 0) * 100) + '%。每批掌握标准：至少 80% 的词达到理解级。</p>';
      st.batches.forEach(function (b, bi) {
        html += '<div class="course-batch"><span>第 ' + (bi + 1) + " 批：已加入 " + b.added + "/" + b.total + " · 已掌握 " + b.mastered + "/" + b.total +
          (b.accuracy != null ? " · 答题正确率 " + Math.round(b.accuracy * 100) + "%" : "") + "</span> " + badge(b.done, b.masteredOk) +
          ' <button type="button" class="lr-btn lr-mini" data-course-act="batch-add" data-lang="' + lang + '" data-batch="' + bi + '">加入本批</button>' +
          ' <button type="button" class="lr-btn lr-mini" data-course-act="batch-practice" data-lang="' + lang + '" data-batch="' + bi + '">练习本批</button></div>';
      });
      html += '<div class="course-practice" data-practice="' + lang + '"></div></div>';
      // stage C
      html += '<div class="course-stage"><h4>阶段 C · 入门文章（A1–A2） ' + badge(st.cDone, st.cMastered) + "</h4>" +
        '<p>按难度从易到难逐篇读；读完标记完成，本篇生词至少 70% 达到理解级算掌握。</p>';
      st.intro.forEach(function (x) {
        html += '<div class="course-art"><span>' + esc(artTitle(x.id)) + '（' + esc(artBand(x.id)) + " · 覆盖率 " + Math.round(coverageOf(lang, x.id) * 100) + "% · 生词已掌握 " + x.st.vocabMastered + "/" + x.st.vocabTotal + "）</span> " +
          badge(x.st.read, x.st.masteredOk) +
          ' <button type="button" class="lr-btn lr-mini" data-course-act="open-article" data-id="' + esc(x.id) + '">阅读</button>' +
          ' <button type="button" class="lr-btn lr-mini" data-course-act="mark-read" data-id="' + esc(x.id) + '">' + (x.st.read ? "取消读完标记" : "标记读完") + "</button></div>";
      });
      html += "</div>";
      // stage D
      html += '<div class="course-stage"><h4>阶段 D · 进阶文章（B1–B2） ' + badge(st.dDone, st.dMastered, st.dEmpty ? "暂无 B1–B2 文章" : "") + "</h4>" +
        (st.dEmpty ? "<p>本语言目前没有 B1–B2 文章，月更加入后会自动出现在这里；现在可以自由重读入门文章巩固。</p>"
          : "<p>B1–B2 文章，自由进入，不受前面阶段掌握状态限制。</p>");
      st.adv.forEach(function (x) {
        html += '<div class="course-art"><span>' + esc(artTitle(x.id)) + '（' + esc(artBand(x.id)) + " · 覆盖率 " + Math.round(coverageOf(lang, x.id) * 100) + "%）</span> " +
          badge(x.st.read, x.st.masteredOk) +
          ' <button type="button" class="lr-btn lr-mini" data-course-act="open-article" data-id="' + esc(x.id) + '">阅读</button>' +
          ' <button type="button" class="lr-btn lr-mini" data-course-act="mark-read" data-id="' + esc(x.id) + '">' + (x.st.read ? "取消读完标记" : "标记读完") + "</button></div>";
      });
      html += "</div>";
      // next step + gate note
      html += '<p class="course-next"><b>下一步推荐：</b>' + esc(st.next.label) + "</p>";
      var unmastered = (!st.a.masteredOk && st.a.done) || (st.remBatch >= 0 && st.batches[st.remBatch].done) || !!st.intro.some(function (x) { return x.st.read && !x.st.masteredOk; });
      if (unmastered) html += '<p class="course-gate">检查点未掌握：可以继续往下学，推荐先补练上面标出的未掌握部分。</p>';
      html += "</section>";
    });
    host.innerHTML = html;
    bindCourse(host);
  }
  function showCourseView() {
    if (window.FLROSE_UI && window.FLROSE_UI.views) {
      window.FLROSE_UI.views.show("view-course", { nav: "course", scroll: 0, render: renderCourse });
    } else renderCourse();
  }

  /* ---------- quiz + batch practice runners ---------- */
  function runQuiz(lang, host) {
    var l = L();
    var ids = quizItems(lang).filter(function (id) { return l.makeQuestion(id, "choice", false); });
    var idx = 0;
    function step() {
      if (idx >= ids.length) {
        host.innerHTML = "<p>小测完成。掌握判定按答对题数更新（需答对 " + QUIZ_PASS + " 题）。</p>";
        renderCourse();
        return;
      }
      var q = l.makeQuestion(ids[idx], "choice", false);
      host.innerHTML = "<p><b>体系小测 " + (idx + 1) + "/" + ids.length + "</b>：" + esc(q.prompt) + "</p>" +
        q.choices.map(function (c, i) { return '<button type="button" class="lr-btn lr-mini" data-quiz-choice="' + i + '">' + esc(c.text) + "</button>"; }).join(" ");
      host.querySelectorAll("[data-quiz-choice]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var pick = parseInt(btn.getAttribute("data-quiz-choice"), 10);
          l.answerQuestion(q, pick).then(function () { idx++; step(); });
        });
      });
    }
    step();
  }
  function runBatchPractice(lang, bi, host) {
    var l = L();
    var ids = batchIds(lang, bi).filter(function (id) { return levelOf(id) < 2; });
    if (!ids.length) ids = batchIds(lang, bi).slice();
    var idx = 0;
    function step() {
      if (idx >= ids.length) {
        host.innerHTML = "<p>本批练习完成，掌握状态已按答题记录更新。</p>";
        renderCourse();
        return;
      }
      var id = ids[idx];
      var lv = levelOf(id);
      var qt = lv <= 1 ? "choice" : (idx % 2 === 0 ? "cloze" : "dictation");
      var q = l.makeQuestion(id, qt, false) || l.makeQuestion(id, "choice", false);
      if (!q) { idx++; step(); return; }
      var h = "<p><b>第 " + (bi + 1) + " 批练习 " + (idx + 1) + "/" + ids.length + "</b> · " + esc(langZh(lang)) + "</p>";
      if (q.qtype === "choice") {
        h += "<p>" + esc(q.prompt) + "</p>" + q.choices.map(function (c, i) {
          return '<button type="button" class="lr-btn lr-mini" data-p-choice="' + i + '">' + esc(c.text) + "</button>";
        }).join(" ");
        host.innerHTML = h;
        host.querySelectorAll("[data-p-choice]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            l.answerQuestion(q, parseInt(btn.getAttribute("data-p-choice"), 10)).then(function () { idx++; step(); });
          });
        });
      } else if (q.qtype === "cloze") {
        h += "<p>" + esc(q.prompt) + '</p><p class="lr-sent" lang="' + lang + '">' + esc(q.blanked) + "</p>" +
          '<input type="text" class="lr-input" data-p-answer autocomplete="off" placeholder="输入空缺处的词"> <button type="button" class="lr-btn lr-primary" data-p-submit>提交</button>';
        host.innerHTML = h;
        host.querySelector("[data-p-submit]").addEventListener("click", function () {
          l.answerQuestion(q, host.querySelector("[data-p-answer]").value).then(function () { idx++; step(); });
        });
      } else {
        h += '<p>听写：听朗读，写出整句。</p><button type="button" class="lr-btn" data-p-speak>▶ 朗读句子</button>' +
          '<input type="text" class="lr-input" data-p-answer autocomplete="off" placeholder="写出听到的整句"> <button type="button" class="lr-btn lr-primary" data-p-submit>提交</button>';
        host.innerHTML = h;
        host.querySelector("[data-p-speak]").addEventListener("click", function () { speak(q.sentence, lang); });
        host.querySelector("[data-p-submit]").addEventListener("click", function () {
          l.answerQuestion(q, host.querySelector("[data-p-answer]").value).then(function () { idx++; step(); });
        });
      }
    }
    step();
  }
  function speak(text, lang) {
    if (window.FLROSE_UI && window.FLROSE_UI.tts) {
      window.FLROSE_UI.tts.speak({ text: text, voiceCode: window.FLROSE_UI.tts.code(lang) });
    }
  }
  function bindCourse(host) {
    host.querySelectorAll("[data-course-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = btn.getAttribute("data-course-act");
        var lang = btn.getAttribute("data-lang");
        if (act === "langsys") openLangsys(lang, parseInt(btn.getAttribute("data-sec"), 10) || 0);
        else if (act === "a-read") markStageARead(lang);
        else if (act === "quiz") runQuiz(lang, host.querySelector('[data-quiz="' + lang + '"]'));
        else if (act === "batch-add") addBatch(lang, parseInt(btn.getAttribute("data-batch"), 10));
        else if (act === "batch-practice") runBatchPractice(lang, parseInt(btn.getAttribute("data-batch"), 10), host.querySelector('[data-practice="' + lang + '"]'));
        else if (act === "open-article") openArticle(btn.getAttribute("data-id"));
        else if (act === "mark-read") {
          var id = btn.getAttribute("data-id");
          markRead(id, !readDoneMap()[id]);
        }
      });
    });
  }

  /* ---------- training panel (learn view) ---------- */
  var trainState = { kind: null, itemId: null, q: null, recorder: null, chunks: [], stream: null, audioUrl: null };
  function trainItems() {
    var l = L(); if (!l || !l.state || !l.state.pkg) return [];
    return Object.keys(l.state.pkg.items).sort();
  }
  function renderTrain() {
    var host = document.getElementById("lr-train-host");
    if (!host || host.getAttribute("data-rendered") === "1") return;
    host.setAttribute("data-rendered", "1");
    var ids = trainItems();
    var h = '<div class="lr-train"><h3 class="lr-h">听说写训练</h3>' +
      '<p class="lr-note">听写按整句相似度与关键词判定；造句按目标词与搭配规则判定；跟读只记接触或自评，不计入掌握升级。</p>';
    if (!ids.length) {
      h += '<p class="lr-empty">先在课程页加入一批词汇，或在文章里加入生词，再来训练。</p></div>';
      host.innerHTML = h;
      return;
    }
    h += '<label>练习词 <select id="lr-train-item">' + ids.map(function (id) {
      var it = L().resolveItem(id);
      return '<option value="' + esc(id) + '">' + esc(it ? it.form : id) + "（" + esc(langZh(id.slice(0, 2))) + "）</option>";
    }).join("") + "</select></label> " +
      '<button type="button" class="lr-btn" data-train="dictation">听写</button> ' +
      '<button type="button" class="lr-btn" data-train="shadowing">跟读</button> ' +
      '<button type="button" class="lr-btn" data-train="sentence">造句</button>' +
      '<div id="lr-train-run"></div></div>';
    host.innerHTML = h;
    host.querySelectorAll("[data-train]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        startTrain(btn.getAttribute("data-train"), host.querySelector("#lr-train-item").value);
      });
    });
  }
  function trainRunHost() { return document.getElementById("lr-train-run"); }
  function stopRecording() {
    if (trainState.recorder && trainState.recorder.state === "recording") { try { trainState.recorder.stop(); } catch (e) {} }
    if (trainState.stream) { trainState.stream.getTracks().forEach(function (tr) { tr.stop(); }); trainState.stream = null; }
    trainState.recorder = null;
  }
  function startTrain(kind, itemId) {
    var l = L(); var host = trainRunHost(); if (!host || !l) return;
    stopRecording();
    trainState.kind = kind; trainState.itemId = itemId;
    var item = l.resolveItem(itemId);
    if (kind === "dictation") {
      var q = l.makeQuestion(itemId, "dictation", false);
      trainState.q = q;
      host.innerHTML = '<p class="lr-q">听写：听朗读，写出整句（整句相似度 ≥95% 且关键词全对算答对）。</p>' +
        '<button type="button" class="lr-btn" data-tr-speak>▶ 朗读句子</button>' +
        '<input type="text" class="lr-input" data-tr-answer autocomplete="off" placeholder="写出听到的整句">' +
        '<button type="button" class="lr-btn lr-primary" data-tr-submit>提交</button><div data-tr-fb></div>';
      host.querySelector("[data-tr-speak]").addEventListener("click", function () { speak(q.sentence, item.lang); });
      host.querySelector("[data-tr-submit]").addEventListener("click", function () {
        var ans = host.querySelector("[data-tr-answer]").value;
        l.answerQuestion(q, ans).then(function () {
          var r = l.judgeDictation(q.sentence, ans, l.normalizeTokens(item.form), item.lang);
          host.querySelector("[data-tr-fb]").innerHTML = "<p>" + (r.correct ? "答对。" : "未答对。") +
            "相似度 " + Math.round(r.similarity * 100) + "%，关键词" + (r.keywordsOk ? "全对" : "有缺漏") +
            '。原句：<span lang="' + item.lang + '">' + esc(q.sentence) + "</span></p>";
        });
      });
    } else if (kind === "sentence") {
      host.innerHTML = '<p class="lr-q">用「' + esc(item.form) + "」（" + esc(item.gloss || "") + "）造一个句子。系统只按规则核对：目标词、常见搭配、长度、句首大写与句末标点，不改写你的句子。</p>" +
        (item.coll ? '<p class="lr-note">参考搭配：' + esc(item.coll) + "</p>" : "") +
        '<input type="text" class="lr-input" data-tr-answer autocomplete="off" placeholder="写一个句子">' +
        '<button type="button" class="lr-btn lr-primary" data-tr-submit>提交</button><div data-tr-fb></div>';
      host.querySelector("[data-tr-submit]").addEventListener("click", function () {
        var ans = host.querySelector("[data-tr-answer]").value;
        submitSentenceMaking(itemId, ans).then(function (r) {
          host.querySelector("[data-tr-fb]").innerHTML = "<p>" + (r.aOk ? "达标：记为可验证答对。" : "未达标：记为待复习，请按下面提示修改。") + "</p><ul>" +
            r.lines.map(function (x) { return "<li>" + (x.ok ? "✓ " : "✗ ") + esc(x.text) + "</li>"; }).join("") + "</ul>";
        });
      });
    } else if (kind === "shadowing") {
      var ex = item.examples && item.examples[0];
      var sent = ex ? ex.text : item.form;
      var sup = shadowingSupported();
      host.innerHTML = '<p class="lr-q">跟读：先听原句，再大声跟读。</p>' +
        '<p class="lr-sent" lang="' + item.lang + '">' + esc(sent) + "</p>" +
        (ex && ex.translation ? '<p class="lr-trans">' + esc(ex.translation) + "</p>" : "") +
        '<button type="button" class="lr-btn" data-tr-speak>▶ 播放原句</button> ' +
        (sup
          ? '<button type="button" class="lr-btn" data-tr-rec>● 开始录音</button> <span data-tr-recbox></span>'
          : '<span class="lr-note">此浏览器不支持录音，已切换为纯跟读模式：听原句后跟读，再点「完成跟读」。</span>') +
        '<p><button type="button" class="lr-btn lr-primary" data-tr-done>完成跟读</button> ' +
        '<button type="button" class="lr-btn" data-tr-known>跟上了</button> ' +
        '<button type="button" class="lr-btn" data-tr-unknown>没跟上</button></p><div data-tr-fb></div>';
      host.querySelector("[data-tr-speak]").addEventListener("click", function () { speak(sent, item.lang); });
      if (sup) {
        host.querySelector("[data-tr-rec]").addEventListener("click", function () { toggleRecord(host); });
      }
      host.querySelector("[data-tr-done]").addEventListener("click", function () {
        recordShadowing(itemId).then(function () { host.querySelector("[data-tr-fb]").innerHTML = "<p>已记录跟读接触。</p>"; });
      });
      host.querySelector("[data-tr-known]").addEventListener("click", function () {
        recordShadowing(itemId, "known").then(function () { host.querySelector("[data-tr-fb]").innerHTML = "<p>已记录自评：跟上了。</p>"; });
      });
      host.querySelector("[data-tr-unknown]").addEventListener("click", function () {
        recordShadowing(itemId, "unknown").then(function () { host.querySelector("[data-tr-fb]").innerHTML = "<p>已记录自评：没跟上，明天会再安排复习。</p>"; });
      });
    }
  }
  function toggleRecord(host) {
    var btn = host.querySelector("[data-tr-rec]");
    if (trainState.recorder && trainState.recorder.state === "recording") {
      trainState.recorder.stop();
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      trainState.stream = stream;
      trainState.chunks = [];
      var rec = new MediaRecorder(stream);
      trainState.recorder = rec;
      rec.ondataavailable = function (e) { if (e.data && e.data.size) trainState.chunks.push(e.data); };
      rec.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        var blob = new Blob(trainState.chunks, { type: rec.mimeType || "audio/webm" });
        if (trainState.audioUrl) URL.revokeObjectURL(trainState.audioUrl);
        trainState.audioUrl = URL.createObjectURL(blob);
        btn.textContent = "● 开始录音";
        host.querySelector("[data-tr-recbox]").innerHTML = '<audio controls src="' + trainState.audioUrl + '"></audio> <span class="lr-note">录音只在本机播放，不上传。</span>';
      };
      rec.start();
      btn.textContent = "■ 停止录音";
    }).catch(function () {
      host.querySelector("[data-tr-recbox]").innerHTML = '<span class="lr-note">录音不可用（权限或设备问题），已切换为纯跟读模式。</span>';
    });
  }

  /* ---------- reader read-done bar ---------- */
  function injectReadBar() {
    var host = document.getElementById("reader-article");
    if (!host) return;
    var id = window.__flroseCurrentArticle;
    var old = host.querySelector(".course-readbar");
    if (old && old.getAttribute("data-article") === id) return; // avoid observer loop
    if (old) old.remove();
    if (!id) return;
    var bar = document.createElement("div");
    bar.className = "course-readbar";
    bar.setAttribute("data-article", id);
    var done = !!readDoneMap()[id];
    bar.innerHTML = '<button type="button" class="lr-btn' + (done ? "" : " lr-primary") + '">' + (done ? "已读完本篇（点此取消标记）" : "✓ 读完本篇") + "</button>" +
      '<span class="lr-note">读完标记用于课程路径的完成判定；掌握还要看本篇生词的练习记录。</span>';
    bar.querySelector("button").addEventListener("click", function () { markRead(id, !readDoneMap()[id]); });
    host.appendChild(bar);
  }

  function init() {
    var nav = document.getElementById("nav-course");
    if (nav) nav.addEventListener("click", showCourseView);
    var lb = document.getElementById("learn-body");
    if (lb && typeof MutationObserver !== "undefined") {
      new MutationObserver(function () { renderTrain(); }).observe(lb, { childList: true });
    }
    var ra = document.getElementById("reader-article");
    if (ra && typeof MutationObserver !== "undefined") {
      new MutationObserver(function () { injectReadBar(); }).observe(ra, { childList: true });
    }
    renderTrain();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.__flroseCourse = {
    courseState: courseState,
    coverageOf: coverageOf,
    overallCoverage: overallCoverage,
    batchState: batchState,
    articleState: articleState,
    stageAState: stageAState,
    addBatch: addBatch,
    markRead: markRead,
    markStageARead: markStageARead,
    judgeSentenceMaking: judgeSentenceMaking,
    submitSentenceMaking: submitSentenceMaking,
    shadowingSupported: shadowingSupported,
    recordShadowing: recordShadowing,
    startTrain: startTrain,
    runQuiz: runQuiz,
    runBatchPractice: runBatchPractice,
    renderCourse: renderCourse,
    showCourseView: showCourseView,
    masteredFams: masteredFams
  };
})();
