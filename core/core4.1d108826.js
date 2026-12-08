

      /* ================= 书刊板块（独立于外刊文章：不进文章列表、分类、归档与计数） ================= */
      (function () {
        "use strict";
        /* 书内补充词表并入站内词表：划词查词与文章共用同一套 lookupWordEntry */
        try {
          LANG_ORDER.forEach(function (c) { var e = LANGS[c]; if (!e.bookVocab) return; var t = window[e.wordTable], bv = window[e.bookVocab]; if (t && bv) Object.keys(bv).forEach(function (k) { if (!t[k]) t[k] = bv[k]; }); });
        } catch (e) {}
        var BOOKS = (typeof BOOKS_DATA !== "undefined") ? BOOKS_DATA : [];
        var $b = function (s, r) { return (r || document).querySelector(s); };
        var $$b = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
        function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
        function bookById(id) { for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].id === id) return BOOKS[i]; return null; }
        function isBi(b) { return !!(window.LANGS && LANGS[b.lang] && LANGS[b.lang].bilingualBook); }
        function bookWords(b) {
          var n = 0;
          b.chapters.forEach(function (c) {
            var ps = c.paras || (c.pairs || []).map(function (pr) { return pr[0]; });
            ps.forEach(function (p) { n += p.split(/\s+/).length; });
          });
          return n;
        }
        /* ---------- 本地存储：阅读进度与字号 ---------- */
        var PKEY = "flrose-book-progress-v1", FKEY = "flrose-book-font";
        function loadProg() { try { return JSON.parse(localStorage.getItem(PKEY) || "{}"); } catch (e) { return {}; } }
        function saveProg(p) { try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch (e) {} }
        function progOf(id) { return loadProg()[id] || null; }
        function setProg(id, ch, para) {
          var p = loadProg(); var old = p[id] || {};
          p[id] = { ch: ch, para: para, t: Date.now() };
          if (old.done) p[id].done = old.done;
          saveProg(p);
        }
        function fontSize() { try { var f = localStorage.getItem(FKEY); return (f === "s" || f === "l") ? f : "m"; } catch (e) { return "m"; } }
        function setFontSize(f) { try { localStorage.setItem(FKEY, f); } catch (e) {} }
        /* ---------- 视图切换 ---------- */
        var MAIN_VIEWS = ["view-index", "view-roots", "view-langsys", "view-reader"];
        var BOOK_VIEWS = ["view-books", "view-book", "view-bookread"];
        function hideAll() {
          MAIN_VIEWS.concat(BOOK_VIEWS).forEach(function (id) { var el = document.getElementById(id); if (el) el.classList.add("hidden"); });
          hideBookLookup();
          if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
        }
        function setBookNav(on) {
          var nb = $b("#nav-books"); if (nb) nb.setAttribute("aria-pressed", on ? "true" : "false");
          if (on) ["#nav-index", "#nav-roots", "#nav-langsys"].forEach(function (s) { var b = $b(s); if (b) b.setAttribute("aria-pressed", "false"); });
        }
        function showShelf() {
          hideAll(); setBookNav(true);
          renderShelf();
          $b("#view-books").classList.remove("hidden");
          window.scrollTo(0, 0);
        }
        function showDetail(id) {
          hideAll(); setBookNav(true);
          cur.book = bookById(id); cur.ch = 0;
          renderDetail();
          $b("#view-book").classList.remove("hidden");
          window.scrollTo(0, 0);
        }
        function showReader(id, ch, para) {
          hideAll(); setBookNav(true);
          cur.book = bookById(id); cur.ch = ch || 0;
          cur.mode = null; /* 双语书默认对照模式（renderReader 中补默认） */
          renderReader(para || 0);
          $b("#view-bookread").classList.remove("hidden");
        }
        ["#nav-index", "#nav-roots", "#nav-langsys"].forEach(function (s) {
          var b = $b(s);
          if (b) b.addEventListener("click", function () {
            BOOK_VIEWS.forEach(function (id) { var el = document.getElementById(id); if (el) el.classList.add("hidden"); });
            setBookNav(false); hideBookLookup();
          });
        });
        var navBooks = $b("#nav-books");
        if (navBooks) navBooks.addEventListener("click", showShelf);
        /* ---------- 封面（站内自绘 SVG） ---------- */
        function coverSVG(b, w, h) {
          var c = b.cover || ["#333", "#999", "B"];
          var mark = esc(c[2]);
          return '<svg viewBox="0 0 400 260" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            '<defs><linearGradient id="bg' + b.id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
            '<rect width="400" height="260" fill="url(#bg' + b.id + ')"/>' +
            '<rect x="26" y="22" width="348" height="216" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.5"/>' +
            '<text x="200" y="138" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-weight="800" font-size="86" fill="rgba(255,255,255,.92)">' + mark + '</text>' +
            '<text x="200" y="182" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-style="italic" font-size="19" fill="rgba(255,255,255,.85)">' + esc(b.orig.length > 34 ? b.orig.slice(0, 34) + "…" : b.orig) + '</text>' +
            '<text x="200" y="212" text-anchor="middle" font-size="14" fill="rgba(255,255,255,.75)">' + esc(b.author) + '</text></svg>';
        }
        /* ---------- 书架 ---------- */
        function renderShelf() {
          var box = $b("#books-shelf"); if (!box) return;
          box.innerHTML = BOOKS.map(function (b) {
            var pr = progOf(b.id);
            var pct = pr ? Math.min(100, Math.round(((pr.ch + (pr.para ? 0.5 : 0)) / b.chapters.length) * 100)) : 0;
            return '<article class="bk-card" data-book="' + b.id + '" tabindex="0" role="button" aria-label="' + esc(b.zh) + '">' +
              '<span class="bk-cover">' + coverSVG(b) + '</span>' +
              '<span class="bk-card-body">' +
              '<span class="bk-tags"><span class="bk-tag">' + esc(b.langLabel) + '</span><span class="bk-tag">' + esc(b.kind) + '</span><span class="bk-tag">' + esc(b.level) + '</span></span>' +
              '<span class="bk-zh serif">' + esc(b.zh) + '</span>' +
              '<span class="bk-orig">' + esc(b.orig) + '</span>' +
              '<span class="bk-author">' + esc(b.authorZh) + ' · ' + esc(b.author) + '</span>' +
              '<span class="bk-intro">' + esc(b.intro) + '</span>' +
              '<span class="bk-meta2"><span>' + b.chapters.length + ' 章</span><span>约 ' + Math.round(bookWords(b) / 100) / 10 + ' 万词（正文）</span></span>' +
              (pr ? '<span class="bk-prog"><span class="bk-prog-bar"><span style="width:' + pct + '%"></span></span><span class="bk-prog-t">已读约 ' + pct + '%</span></span>' : '') +
              '</span></article>';
          }).join("");
          $$b(".bk-card", box).forEach(function (card) {
            var open = function () { showDetail(card.getAttribute("data-book")); };
            card.addEventListener("click", open);
            card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
          });
        }
        /* ---------- 书页（目录） ---------- */
        function renderDetail() {
          var b = cur.book, box = $b("#book-detail"); if (!b || !box) return;
          var pr = progOf(b.id);
          var pct = pr ? Math.min(100, Math.round(((pr.ch + (pr.para ? 0.5 : 0)) / b.chapters.length) * 100)) : 0;
          var chRows = b.chapters.map(function (c, i) {
            var np = (c.phrases || []).length + (c.phrasesEn || []).length;
            var npar = (c.paras || c.pairs || []).length;
            return '<button type="button" class="bk-chrow" data-ch="' + i + '"><span class="bk-chrow-t">' + esc(c.t) + '</span>' +
              '<span class="bk-chrow-m">' + npar + ' 段 · ' + np + ' 个标记词组' + (pr && pr.ch === i ? ' · 读到这里' : '') + '</span></button>';
          }).join("");
          box.innerHTML =
            '<div class="bk-d-head"><span class="bk-d-cover">' + coverSVG(b) + '</span>' +
            '<div class="bk-d-info"><h1 class="serif">' + esc(b.zh) + '</h1>' +
            '<p class="bk-d-orig">' + esc(b.orig) + '</p>' +
            '<p class="bk-d-author">' + esc(b.authorZh) + ' · ' + esc(b.author) + ' · ' + esc(b.year) + '</p>' +
            '<p class="bk-tags"><span class="bk-tag">' + esc(b.langLabel) + '</span><span class="bk-tag">' + esc(b.kind) + '</span><span class="bk-tag">' + esc(b.level) + '</span></p>' +
            '<p class="bk-d-intro">' + esc(b.intro) + '</p>' +
            '<p class="bk-d-src">' + esc(b.source) + '</p>' +
            (pr ? '<p class="bk-prog"><span class="bk-prog-bar"><span style="width:' + pct + '%"></span></span><span class="bk-prog-t">已读约 ' + pct + '%</span></p>' +
                  '<button type="button" class="bk-continue" id="bk-continue">继续阅读：' + esc(b.chapters[pr.ch].t) + '</button>' : '') +
            '</div></div>' +
            '<h2 class="bk-toc-h">章节目录</h2><div class="bk-toc">' + chRows + '</div>';
          $$b(".bk-chrow", box).forEach(function (row) {
            row.addEventListener("click", function () { showReader(b.id, parseInt(row.getAttribute("data-ch"), 10), 0); });
          });
          var cont = $b("#bk-continue", box);
          if (cont && pr) cont.addEventListener("click", function () { showReader(b.id, pr.ch, pr.para || 0); });
          var back = $b("#btn-book-back");
          if (back) back.onclick = showShelf;
        }
        /* ---------- 阅读器 ---------- */
        var cur = { book: null, ch: 0, mode: "orig" };
        /* 句级解析引擎（文件末尾的统一解析脚本）需要读到当前书/章与选区范围 */
        window.__bkCurrent = function () { return cur.book ? { book: cur.book, ch: cur.ch } : null; };
        var bkSelCtx = null;
        function chapterParas(c) { return c.paras || (c.pairs || []).map(function (pr) { return pr[0]; }); }
        /* 标记：在原文中套用词组渐变与专名虚线。先切词组，再在各段内套专名，词组内的专名叠加内层 span。 */
        function markHTML(text, phrases, names) {
          var lower = text.toLowerCase().replace(/[’‘]/g, "'");
          var phs = (phrases || []).slice().sort(function (a, b2) { return b2.p.length - a.p.length; });
          var segs = []; /* {t, ph} */
          var i = 0;
          while (i < text.length) {
            var hit = null;
            for (var k = 0; k < phs.length; k++) {
              var p = phs[k].p, lp = p.toLowerCase().replace(/[’‘]/g, "'");
              if (lp.length && lower.substr(i, lp.length) === lp) {
                var before = i === 0 ? " " : lower.charAt(i - 1), after = lower.charAt(i + lp.length) || " ";
                if (!/[a-zà-ÿ]/.test(before) && !/[a-zà-ÿ]/.test(after)) { hit = phs[k]; break; }
              }
            }
            if (hit) { segs.push({ t: text.substr(i, hit.p.length), ph: hit }); i += hit.p.length; }
            else {
              var j = i + 1;
              segs.push({ t: text.substr(i, 1), ph: null });
              i = j;
            }
          }
          /* 合并相邻纯文本 */
          var merged = [];
          segs.forEach(function (s) {
            var last = merged[merged.length - 1];
            if (last && !last.ph && !s.ph) last.t += s.t; else merged.push({ t: s.t, ph: s.ph });
          });
          function nameWrap(t) {
            if (!names || !names.length) return esc(t);
            var out = "", pos = 0;
            while (pos < t.length) {
              var best = null, bestAt = -1;
              names.forEach(function (nm) {
                var at = pos - 1;
                while ((at = t.indexOf(nm.n, at + 1)) >= 0) {
                  var bch = at === 0 ? " " : t.charAt(at - 1), ach = t.charAt(at + nm.n.length) || " ";
                  if (!/[A-Za-zÀ-ÿ]/.test(bch) && !/[A-Za-zÀ-ÿ]/.test(ach)) break;
                }
                if (at >= 0 && (bestAt < 0 || at < bestAt || (at === bestAt && nm.n.length > best.n.length))) { best = nm; bestAt = at; }
              });
              if (!best) { out += esc(t.slice(pos)); break; }
              out += esc(t.slice(pos, bestAt)) + '<span class="mk-nm">' + esc(best.n) + '</span>';
              pos = bestAt + best.n.length;
            }
            return out;
          }
          return merged.map(function (s) {
            if (s.ph) return '<span class="mk-ph bk-ph" data-ph="' + esc(s.ph.p) + '" role="button" tabindex="0">' + nameWrap(s.t) + '</span>';
            return nameWrap(s.t);
          }).join("");
        }
        function speakPara(text, lang) {
          var note = $b("#bk-speak-note");
          if (!("speechSynthesis" in window)) { if (note) note.textContent = "朗读失败：这个浏览器不支持语音朗读，换 Chrome 或 Edge 打开即可听。"; return; }
          try {
            speechSynthesis.cancel();
            var u = new SpeechSynthesisUtterance(text);
            u.lang = langOf(lang).tts;
            u.rate = 0.95;
            speechSynthesis.speak(u);
            if (note) note.textContent = "";
          } catch (e) { if (note) note.textContent = "朗读失败，请再试一次。"; }
        }
        function renderReader(restorePara) {
          var b = cur.book, c = b.chapters[cur.ch];
          var bi = isBi(b);
          if (!bi) cur.mode = "orig";
          if (bi && !cur.mode) cur.mode = "both";
          var head = $b("#bookread-head-t");
          if (head) head.textContent = b.zh + " · " + c.t;
          var modeBox = $b("#bk-mode");
          if (modeBox) {
            modeBox.style.display = bi ? "" : "none";
            $$b("button", modeBox).forEach(function (btn) { btn.setAttribute("aria-pressed", btn.getAttribute("data-mode") === cur.mode ? "true" : "false"); });
          }
          $$b("#bk-font button").forEach(function (btn) { btn.setAttribute("aria-pressed", btn.getAttribute("data-fs") === fontSize() ? "true" : "false"); });
          var body = $b("#book-reader-body");
          body.className = "bk-text fs-" + fontSize();
          var namesMain = b.names || [], namesEn = b.namesEn || [];
          var html = "";
          if (!bi) {
            html = c.paras.map(function (p, i) {
              return '<div class="bk-para" data-para="' + i + '" data-lang="' + LANG_PAIR.code + '"><p class="bk-p">' + markHTML(p, c.phrases, namesMain) + '</p>' +
                '<button type="button" class="playbtn bk-play" data-para="' + i + '">▶ 朗读本段</button></div>';
            }).join("");
          } else if (cur.mode === "orig") {
            html = c.pairs.map(function (pr, i) {
              return '<div class="bk-para" data-para="' + i + '" data-lang="' + b.lang + '"><p class="bk-p">' + markHTML(pr[0], c.phrases, namesMain) + '</p>' +
                '<button type="button" class="playbtn bk-play" data-para="' + i + '">▶ 朗读本段</button></div>';
            }).join("");
          } else if (cur.mode === LANG_PAIR.code) {
            var enIdx = -1;
            html = c.pairs.map(function (pr, i) {
              if (!pr[1]) return "";
              enIdx++;
              return '<div class="bk-para" data-para="' + i + '" data-lang="' + LANG_PAIR.code + '"><p class="bk-p">' + markHTML(pr[1], c.phrasesEn, namesEn) + '</p>' +
                '<button type="button" class="playbtn bk-play" data-para="' + i + '">▶ 朗读本段</button></div>';
            }).join("");
          } else {
            html = c.pairs.map(function (pr, i) {
              var s = '<div class="bk-para" data-para="' + i + '" data-lang="' + b.lang + '"><p class="bk-p">' + markHTML(pr[0], c.phrases, namesMain) + '</p>' +
                '<button type="button" class="playbtn bk-play" data-para="' + i + '">▶ 朗读本段</button>';
              if (pr[1]) s += '<p class="bk-p bk-p-en" data-lang="' + LANG_PAIR.code + '">' + markHTML(pr[1], c.phrasesEn, namesEn) + '</p>';
              return s + '</div>';
            }).join("");
          }
          /* 章末词组清单 */
          var list = "";
          function listGroup(phrases, label, lang) {
            if (!phrases || !phrases.length) return "";
            return '<h3>' + label + '</h3>' + phrases.map(function (x) {
              return '<button type="button" class="bk-phitem" data-lang="' + lang + '" data-para="' + x.para + '" data-ph="' + esc(x.p) + '"><span class="bk-phitem-p">' + esc(x.p) + '</span><span class="bk-phitem-z">' + esc(x.z) + '</span></button>';
            }).join("");
          }
          list = listGroup(c.phrases, bi ? "本章词组（" + langNameZh(b.lang) + "）" : "本章词组", bi ? b.lang : LANG_PAIR.code) + (bi ? listGroup(c.phrasesEn, "本章词组（英文）", LANG_PAIR.code) : "");
          body.innerHTML = html + '<div class="bk-endlist">' + list + '</div>' +
            '<p class="bk-speak-note" id="bk-speak-note"></p>';
          /* 上一章 / 下一章 */
          var prev = $b("#bk-prev"), next = $b("#bk-next");
          if (prev) { prev.disabled = cur.ch === 0; prev.textContent = cur.ch > 0 ? "← 上一章：" + b.chapters[cur.ch - 1].t : "← 上一章"; }
          if (next) { next.disabled = cur.ch >= b.chapters.length - 1; next.textContent = cur.ch < b.chapters.length - 1 ? "下一章：" + b.chapters[cur.ch + 1].t + " →" : "下一章 →"; }
          /* 段落朗读与词组点按 */
          $$b(".bk-play", body).forEach(function (btn) {
            btn.addEventListener("click", function () {
              var wrap = btn.closest(".bk-para");
              var pEl = wrap.querySelector(".bk-p");
              speakPara(pEl.textContent, wrap.getAttribute("data-lang"));
            });
          });
          $$b(".bk-ph", body).forEach(function (sp) {
            var open = function () {
              var pEl = sp.closest("p");
              var lang = (pEl && pEl.getAttribute("data-lang")) || sp.closest(".bk-para").getAttribute("data-lang");
              openPhrasePopup(sp.getAttribute("data-ph"), lang);
            };
            sp.addEventListener("click", open);
            sp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); open(); } });
          });
          $$b(".bk-phitem", body).forEach(function (it) {
            it.addEventListener("click", function () {
              jumpToPhrase(it.getAttribute("data-ph"), it.getAttribute("data-lang"), parseInt(it.getAttribute("data-para"), 10));
            });
          });
          setProg(b.id, cur.ch, restorePara || 0);
          if (restorePara) {
            var target = body.querySelector('.bk-para[data-para="' + restorePara + '"]');
            if (target) setTimeout(function () { target.scrollIntoView({ block: "start" }); }, 60);
            else window.scrollTo(0, 0);
          } else window.scrollTo(0, 0);
          trackReading();
        }
        function jumpToPhrase(phrase, lang, paraIdx) {
          var b = cur.book, c = b.chapters[cur.ch];
          if (isBi(b)) {
            if (lang === LANG_PAIR.code && cur.mode === "orig") { cur.mode = "both"; renderReader(0); }
            if (lang === cur.book.lang && cur.mode === LANG_PAIR.code) { cur.mode = "both"; renderReader(0); }
          }
          var body = $b("#book-reader-body");
          var spans = $$b(".bk-ph", body).filter(function (s) { return s.getAttribute("data-ph") === phrase; });
          var target = null;
          if (spans.length) {
            target = spans[0].closest(".bk-para");
            spans[0].scrollIntoView({ block: "center" });
            spans[0].classList.add("bk-jump");
            setTimeout(function () { spans[0].classList.remove("bk-jump"); }, 2400);
          } else {
            target = body.querySelector('.bk-para[data-para="' + paraIdx + '"]');
            if (target) target.scrollIntoView({ block: "center" });
          }
          if (target) setProg(b.id, cur.ch, parseInt(target.getAttribute("data-para"), 10) || 0);
        }
        /* 阅读位置记忆：滚动时记录最靠上的可见段落 */
        var trackTimer = null;
        function trackReading() {
          if (trackTimer) return;
          trackTimer = setInterval(function () {
            var view = $b("#view-bookread");
            if (!view || view.classList.contains("hidden") || !cur.book) return;
            var paras = $$b("#book-reader-body .bk-para");
            for (var i = 0; i < paras.length; i++) {
              var r = paras[i].getBoundingClientRect();
              if (r.bottom > 90 && r.top < window.innerHeight) {
                setProg(cur.book.id, cur.ch, parseInt(paras[i].getAttribute("data-para"), 10) || 0);
                break;
              }
            }
          }, 2500);
        }
        /* ---------- 词组 / 查词弹窗（书刊专用，复用站内词表） ---------- */
        /* 标题旁朗读钮：只在句级解析弹窗时显示，按当前选区语言发音 */
        var bkSpeakTopBtn = $b("#bk-lk-speak-top");
        var bkSpeakTopState = { text: "", lang: LANG_PAIR.code };
        function setBkSpeakTop(text, lang) {
          if (!bkSpeakTopBtn) return;
          if (!text) { bkSpeakTopBtn.style.display = "none"; bkSpeakTopState.text = ""; return; }
          bkSpeakTopState.text = text; bkSpeakTopState.lang = lang;
          bkSpeakTopBtn.style.display = "";
        }
        if (bkSpeakTopBtn) bkSpeakTopBtn.addEventListener("click", function () {
          if (!bkSpeakTopState.text) return;
          var note = $b("#bk-lk-note");
          if (!("speechSynthesis" in window)) { if (note) note.textContent = "朗读失败：这个浏览器不支持语音朗读，换 Chrome 或 Edge 打开即可听。"; return; }
          try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(bkSpeakTopState.text); u.lang = langOf(bkSpeakTopState.lang).tts; speechSynthesis.speak(u); } catch (e) {}
        });
        function openPhrasePopup(phrase, lang) {
          var c = cur.book.chapters[cur.ch];
          var pool = (lang === LANG_PAIR.code ? (c.phrasesEn || []) : (c.phrases || []));
          if (cur.book.lang === LANG_PAIR.code) pool = c.phrases || [];
          var hit = null;
          pool.forEach(function (x) { if (x.p === phrase) hit = x; });
          var box = $b("#book-lookup");
          if (!hit || !box) return;
          window.__bkPhraseAt = Date.now(); window.__bkPhraseText = phrase;
          setBkSpeakTop(null);
          $b("#bk-lk-title").textContent = "词组解析";
          $b("#bk-lk-body").innerHTML =
            '<p class="lk-orig">' + esc(hit.p) + '</p>' +
            '<p class="lk-trans">' + esc(hit.z) + '</p>' +
            '<p class="lk-def">' + esc(hit.u) + '</p>' +
            '<div class="lk-actions"><button type="button" class="toolbtn" id="bk-lk-speak">▶ 朗读</button></div>' +
            '<p class="lk-speak-note" id="bk-lk-note"></p>';
          box.style.display = "flex";
          var sp = $b("#bk-lk-speak");
          if (sp) sp.addEventListener("click", function () {
            var note = $b("#bk-lk-note");
            if (!("speechSynthesis" in window)) { if (note) note.textContent = "朗读失败：这个浏览器不支持语音朗读，换 Chrome 或 Edge 打开即可听。"; return; }
            try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(hit.p); u.lang = langOf(lang).tts; speechSynthesis.speak(u); } catch (e) {}
          });
        }
        function openWordPopup(text, lang) {
          var box = $b("#book-lookup"); if (!box) return;
          /* 多词/整句选区：优先用预置句级解析（整句翻译+结构+意群+词组），数据在统一解析脚本里 */
          if (/\s/.test(text) && typeof window.__bkSentHtml === "function") {
            var sentHtml = null;
            try { sentHtml = window.__bkSentHtml(text, lang, bkSelCtx); } catch (e) { sentHtml = null; }
            if (sentHtml) {
              $b("#bk-lk-title").textContent = "划词解析";
              $b("#bk-lk-body").innerHTML = sentHtml;
              box.style.display = "flex";
              setBkSpeakTop(text, lang);
              return;
            }
          }
          setBkSpeakTop(null);
          var html = '<p class="lk-orig">' + esc(text) + '</p>';
          var entry = null;
          try { if (typeof lookupWordEntry === "function") entry = lookupWordEntry(text, lang); } catch (e) {}
          if (entry) {
            html += (entry.phon ? '<p class="lk-phon">' + esc(entry.phon) + '</p>' : '') +
              '<p class="lk-trans">' + esc(entry.zh || "") + '</p>' +
              (entry.coll ? '<p class="lk-def">' + esc(entry.coll) + '</p>' : '') +
              (entry.pos ? '<p class="lk-note">' + esc(entry.pos) + '</p>' : '');
          } else if (/^\S+$/.test(text)) {
            html += '<p class="lk-def">站内词表暂未收录这个词。书内高频词已按书补充词表；生僻词可结合上下文与本段语境理解。</p>';
          } else {
            /* 词组/句子：逐词给站内词义，作本地解析 */
            var words = text.split(/\s+/).slice(0, 10), parts = [];
            words.forEach(function (w) {
              var e2 = null;
              try { if (typeof lookupWordEntry === "function") e2 = lookupWordEntry(w, lang); } catch (err) {}
              if (e2) parts.push('<p class="lk-def"><b>' + esc(w) + '</b>：' + esc(e2.zh || "") + '</p>');
            });
            html += parts.length ? '<p class="lk-sec">逐词解析（站内词表）</p>' + parts.join("") :
              '<p class="lk-def">这段文字里的词多为站内词表未收录的常用词，可结合本段语境理解。</p>';
          }
          html += '<div class="lk-actions"><button type="button" class="toolbtn" id="bk-lk-speak2">▶ 朗读</button></div><p class="lk-speak-note" id="bk-lk-note"></p>';
          $b("#bk-lk-title").textContent = "划词解析";
          $b("#bk-lk-body").innerHTML = html;
          box.style.display = "flex";
          var sp = $b("#bk-lk-speak2");
          if (sp) sp.addEventListener("click", function () {
            if (!("speechSynthesis" in window)) { var n = $b("#bk-lk-note"); if (n) n.textContent = "朗读失败：这个浏览器不支持语音朗读，换 Chrome 或 Edge 打开即可听。"; return; }
            try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = langOf(lang).tts; speechSynthesis.speak(u); } catch (e) {}
          });
        }
        function hideBookLookup() { var box = $b("#book-lookup"); if (box) box.style.display = "none"; }
        var bkClose = $b("#bk-lk-close");
        if (bkClose) bkClose.addEventListener("click", hideBookLookup);
        /* 书刊弹窗拖动：与文章弹窗 / 全站统一弹窗同一套半出界拖动——按住标题栏拖动，
           可向左/右/下拖出视口边缘、超出部分被边缘裁掉；标题栏至少保留 80px 宽度在视口内、
           且上下完整可见（向上拖顶边停在 0），保证随时能抓回；松手后停在原地不弹回；
           窗口尺寸变化后仅当标题栏已不可达时才自动拉回。触摸拖动靠 touch-action:none +
           pointermove 里 preventDefault，不触发页面滚动或选区。 */
        var bkHandle = $b("#bk-lk-handle"), bkDrag = null;
        if (bkHandle) {
          bkHandle.addEventListener("pointerdown", function (e) {
            if (e.target.closest && e.target.closest("button")) return;
            var box = $b("#book-lookup"); if (!box) return;
            var r = box.getBoundingClientRect();
            box.style.left = r.left + "px"; box.style.top = r.top + "px";
            box.style.right = "auto"; box.style.bottom = "auto"; box.style.width = r.width + "px";
            bkDrag = { dx: e.clientX - r.left, dy: e.clientY - r.top, hb: bkHandle.getBoundingClientRect().bottom - r.top };
            try { bkHandle.setPointerCapture(e.pointerId); } catch (err) {}
          });
          bkHandle.addEventListener("pointermove", function (e) {
            if (!bkDrag) return;
            var box = $b("#book-lookup"); if (!box) return;
            var w = box.offsetWidth;
            var minX = Math.min(0, 80 - w), maxX = Math.max(0, window.innerWidth - 80);
            var maxY = Math.max(0, window.innerHeight - bkDrag.hb);
            box.style.left = Math.min(Math.max(minX, e.clientX - bkDrag.dx), maxX) + "px";
            box.style.top = Math.min(Math.max(0, e.clientY - bkDrag.dy), maxY) + "px";
            if (e.cancelable) e.preventDefault();
          });
          bkHandle.addEventListener("pointerup", function () { bkDrag = null; });
          bkHandle.addEventListener("pointercancel", function () { bkDrag = null; });
          window.addEventListener("resize", function () {
            var box = $b("#book-lookup");
            if (!box || box.style.display !== "flex" || !box.style.left) return;
            var r = box.getBoundingClientRect();
            var hb = bkHandle.getBoundingClientRect().bottom - r.top;
            var minX = Math.min(0, 80 - r.width), maxX = Math.max(0, window.innerWidth - 80);
            var maxY = Math.max(0, window.innerHeight - hb);
            var nx = Math.min(Math.max(minX, r.left), maxX), ny = Math.min(Math.max(0, r.top), maxY);
            if (nx !== r.left || ny !== r.top) { box.style.left = nx + "px"; box.style.top = ny + "px"; }
          });
        }
        document.addEventListener("click", function (e) {
          var box = $b("#book-lookup");
          if (box && box.style.display === "flex" && !box.contains(e.target) && !e.target.closest(".bk-ph")) hideBookLookup();
        });
        /* 书内划词：松手后才解析（仅在书刊阅读页内触发，不影响文章页）。
           按下鼠标/手指期间（拖选、长按后拖动选区手柄）绝不触发；松开后等选区稳定
           350ms（触摸 400ms）再打开；等待期间选区再变则重新计时，取消则放弃；
           同一选区且弹窗已打开时不重复渲染；词组点按刚打开的弹窗不被选区触发覆盖。 */
        var bkSelTimer = null, bkPtrDown = false, bkTouch = false;
        function bkTryOpen() {
          if (bkPtrDown) return;
          var view = $b("#view-bookread");
          if (!view || view.classList.contains("hidden")) return;
          var s = window.getSelection();
          if (!s || s.isCollapsed) return;
          var text = s.toString().trim().replace(/\s+/g, " ");
          if (!text || text.length > 400) return;
          var node = s.anchorNode, inBody = false, lang = cur.book && isBi(cur.book) ? cur.book.lang : LANG_PAIR.code, n2 = node;
          while (n2) {
            if (n2.id === "book-reader-body") { inBody = true; break; }
            if (n2.getAttribute && n2.getAttribute("data-lang")) lang = n2.getAttribute("data-lang");
            n2 = n2.parentNode;
          }
          if (!inBody) return;
          if (s.anchorNode && s.anchorNode.parentElement && s.anchorNode.parentElement.closest(".bk-p-en")) lang = LANG_PAIR.code;
          if (window.__bkPhraseAt && Date.now() - window.__bkPhraseAt < 700 && text === window.__bkPhraseText) return;
          var bkKey = text + "|" + lang, bkBox = $b("#book-lookup");
          if (window.__bkLastOpen === bkKey && bkBox && bkBox.style.display === "flex") return;
          window.__bkLastOpen = bkKey;
          try { bkSelCtx = { range: s.getRangeAt(0) }; } catch (e) { bkSelCtx = null; }
          openWordPopup(text, lang);
        }
        function bkSchedule() {
          if (bkSelTimer) clearTimeout(bkSelTimer);
          bkSelTimer = setTimeout(bkTryOpen, bkTouch ? 400 : 350);
        }
        document.addEventListener("selectionchange", function () {
          var view = $b("#view-bookread");
          if (!view || view.classList.contains("hidden")) return;
          if (bkPtrDown) { if (bkSelTimer) clearTimeout(bkSelTimer); return; }
          bkSchedule();
        });
        document.addEventListener("mousedown", function () { bkPtrDown = true; }, true);
        document.addEventListener("mouseup", function () { if (!bkPtrDown) return; bkPtrDown = false; bkSchedule(); }, true);
        document.addEventListener("touchstart", function () { bkPtrDown = true; bkTouch = true; if (bkSelTimer) clearTimeout(bkSelTimer); }, { capture: true, passive: true });
        document.addEventListener("touchend", function () { bkPtrDown = false; bkSchedule(); }, true);
        /* ---------- 阅读器工具栏 ---------- */
        var backBtn = $b("#btn-bookread-back");
        if (backBtn) backBtn.addEventListener("click", function () { if (cur.book) showDetail(cur.book.id); });
        var detailBack = $b("#btn-book-back");
        if (detailBack) detailBack.addEventListener("click", showShelf);
        function currentPara() {
          var paras = $$b("#book-reader-body .bk-para");
          for (var i = 0; i < paras.length; i++) {
            var r = paras[i].getBoundingClientRect();
            if (r.bottom > 90 && r.top < window.innerHeight) return parseInt(paras[i].getAttribute("data-para"), 10) || 0;
          }
          return 0;
        }
        $$b("#bk-mode button").forEach(function (btn) {
          btn.addEventListener("click", function () { var p = currentPara(); cur.mode = btn.getAttribute("data-mode"); renderReader(p); });
        });
        $$b("#bk-font button").forEach(function (btn) {
          btn.addEventListener("click", function () { var p = currentPara(); setFontSize(btn.getAttribute("data-fs")); renderReader(p); });
        });
        var prevB = $b("#bk-prev"), nextB = $b("#bk-next");
        if (prevB) prevB.addEventListener("click", function () { if (cur.ch > 0) { cur.ch--; renderReader(0); } });
        if (nextB) nextB.addEventListener("click", function () { if (cur.book && cur.ch < cur.book.chapters.length - 1) { cur.ch++; renderReader(0); } });
      })();

    