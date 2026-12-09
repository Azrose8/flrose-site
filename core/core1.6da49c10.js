
      "use strict";
      /* ================= LANGS 语言注册表（阶段 1b 收敛） =================
         单一数据源：语言列表与顺序、中文名/原生名/展示标签、TTS 码、生产范围标记、
         词表/词根/角色表数据引用、词形还原与词性推断分发、记词加工、短语匹配钩子、
         语言检测参数、搜词展示顺序、名词短语说明文案。核心分发代码只读本表；
         各语言的语言学算法函数（lemmaVariantsXX 等）作为注册项挂在本表上，
         匹配器内部钩子（matchExtra 等）在其定义处挂载。
         新增/恢复一门语言 = 在本表加一条 + 提供对应数据分片，不改分发代码。
         ja/ko/ru 为归档待阶段 2（archivedPendingStage2），本阶段展示与数据保持现状。 */
      var LANGS = {
        en: { code: "en", nameZh: "英语", nameNative: "English", label: "英语 English", tts: "en-US", ttsSearch: "en-GB", dir: "ltr", inProduction: true, archivedPendingStage2: false, wordTable: "WORD_TABLE_EN", bookVocab: "BOOK_VOCAB_EN", roots: "ROOTS", casedNames: true, roleTable: "EN_ROLE", posMap: "POS_MAP_EN", lemma: lemmaVariantsEN, lemmaVariant: lemmaVariantsEN, inferPos: inferPOSEn, enrich: enrichEn, spaceSplit: true, detectWord: true, detectWordRank: 0, skipSubLower: ["s"], nounNotePrefix: "英语名词短语是「修饰在前、中心在后」：前面的词逐层限定中心词「", searchRank: 7 },
        fr: { code: "fr", nameZh: "法语", nameNative: "Français", label: "法语 Français", tts: "fr-FR", ttsSearch: "fr-FR", dir: "ltr", inProduction: true, archivedPendingStage2: false, wordTable: "WORD_TABLE_FR", bookVocab: "BOOK_VOCAB_FR", roots: "ROOTS_FR", casedNames: true, roleTable: "FR_ROLE", posMap: "POS_MAP_FR", lemma: lemmaVariantsFR, lemmaVariant: lemmaVariantsFR, inferPos: inferPOSFr, enrich: enrichFr, bilingualBook: true, spaceSplit: true, detectWord: true, detectWordRank: 1, detectDiacritic: /[àâçéèêëîïôûù]/i, detectDiacriticRank: 1, adjPostposed: true, suffixGuard: true, patternDropFirst: ["se"], patternTrailingAny1: "faire", skipSubRe: /^(l|d|j|n|s|qu)$/i, nounNote: "法语的名词短语里，形容词和 de 短语多放在中心名词后面修饰它，译成中文时要把这些修饰成分提到中心词前面：先说修饰、再说中心词，所以合起来是「{c}」", searchRank: 6 },
        ja: { code: "ja", nameZh: "日语", nameNative: "日本語", label: "日语 日本語", tts: "ja-JP", ttsSearch: "ja-JP", dir: "ltr", inProduction: false, archivedPendingStage2: true, wordTable: "WORD_TABLE_JA", roots: "ROOTS_JA", casedNames: false, charTokens: true, roleTable: "EN_ROLE", posMap: "POS_MAP_EN", lemma: lemmaVariantsJA, lemmaVariant: lemmaVariantsEN, inferPos: inferPOSJa, detectScript: /[぀-ヿ]/, detectScriptRank: 0, wordsByChars: 14, rootStemMatch: true, searchRank: 0 },
        ko: { code: "ko", nameZh: "韩语", nameNative: "한국어", label: "韩语 한국어", tts: "ko-KR", ttsSearch: "ko-KR", dir: "ltr", inProduction: false, archivedPendingStage2: true, wordTable: "WORD_TABLE_KO", roots: "ROOTS_KO", casedNames: false, roleTable: "KO_ROLE", posMap: "POS_MAP_EN", lemma: lemmaVariantsKO, lemmaVariant: lemmaVariantsKO, inferPos: inferPOSKo, enrich: enrichKo, detectScript: /[가-힯]/, detectScriptRank: 1, rootStemMatch: true, nounNotePrefix: "韩语名词短语也是「修饰在前、中心在后」：前面的词逐层限定中心词「", searchRank: 1 },
        ru: { code: "ru", nameZh: "俄语", nameNative: "Русский", label: "俄语 Русский", tts: "ru-RU", ttsSearch: "ru-RU", dir: "ltr", inProduction: false, archivedPendingStage2: true, wordTable: "WORD_TABLE_RU", roots: "ROOTS_RU", casedNames: true, roleTable: "RU_ROLE", posMap: "POS_MAP_EN", lemma: lemmaVariantsRU, lemmaVariant: lemmaVariantsRU, inferPos: inferPOSRu, detectScript: /[Ѐ-ӿ]/, detectScriptRank: 2, rootStemMatch: true, nounNotePrefix: "俄语名词短语里形容词在中心词前、属格名词在中心词后：前面的词逐层限定中心词「", searchRank: 2 },
        es: { code: "es", nameZh: "西班牙语", nameNative: "Español", label: "西班牙语 Español", tts: "es-ES", ttsSearch: "es-ES", dir: "ltr", inProduction: true, archivedPendingStage2: false, wordTable: "WORD_TABLE_ES", roots: "ROOTS_ES", casedNames: true, roleTable: "ES_ROLE", posMap: "POS_MAP_EN", lemma: lemmaVariantsES, lemmaVariant: lemmaVariantsES, inferPos: inferPOSEs, spaceSplit: true, detectWord: true, detectWordRank: 2, detectDiacritic: /[áéíóúñ¡¿]/i, detectDiacriticRank: 2, adjPostposed: true, nounNote: "西班牙语的名词短语里，形容词多放在中心名词后面修饰它，译成中文时要把这些修饰成分提到中心词前面：先说修饰、再说中心词，所以合起来是「{c}」", searchRank: 3 },
        it: { code: "it", nameZh: "意大利语", nameNative: "Italiano", label: "意大利语 Italiano", tts: "it-IT", ttsSearch: "it-IT", dir: "ltr", inProduction: true, archivedPendingStage2: false, wordTable: "WORD_TABLE_IT", roots: "ROOTS_IT", casedNames: true, roleTable: "IT_ROLE", posMap: "POS_MAP_EN", lemma: lemmaVariantsIT, lemmaVariant: lemmaVariantsIT, inferPos: inferPOSIt, spaceSplit: true, detectWord: true, detectWordRank: 3, detectDiacritic: /[àèéìíòóù]/i, detectDiacriticRank: 3, adjPostposed: true, nounNote: "意大利语的名词短语里，形容词多放在中心名词后面修饰它，译成中文时要把这些修饰成分提到中心词前面：先说修饰、再说中心词，所以合起来是「{c}」", searchRank: 4 },
        de: { code: "de", nameZh: "德语", nameNative: "Deutsch", label: "德语 Deutsch", tts: "de-DE", ttsSearch: "de-DE", dir: "ltr", inProduction: true, archivedPendingStage2: false, wordTable: "WORD_TABLE_DE", roots: "ROOTS_DE", casedNames: true, roleTable: "DE_ROLE", posMap: "POS_MAP_EN", lemma: lemmaVariantsDE, lemmaVariant: lemmaVariantsDE, inferPos: inferPOSDe, spaceSplit: true, detectWord: true, detectWordRank: 4, detectDiacritic: /[äöüß]/i, detectDiacriticRank: 0, nounNote: "德语的名词短语里，形容词放在中心名词前面并随性、数、格变格，冠词也在前面：先说限定与修饰、再说中心词，所以合起来是「{c}」", searchRank: 5 }
      };
      var LANG_ORDER = ["en", "fr", "ja", "ko", "ru", "es", "it", "de"];
      var LANG_DEFAULT = LANGS.en;
      var LANG_PAIR = LANGS.en; /* 双语书的对照语言（英文版） */
      var LANG_SEARCH_ORDER = LANG_ORDER.slice().sort(function (a, b) { return LANGS[a].searchRank - LANGS[b].searchRank; });
      function langOf(code) { return Object.prototype.hasOwnProperty.call(LANGS, code) ? LANGS[code] : LANG_DEFAULT; }
      function langNameZh(code) { return langOf(code).nameZh; }
      function langKicker(code) { var e = Object.prototype.hasOwnProperty.call(LANGS, code) ? LANGS[code] : LANGS.es; return e.code.toUpperCase() + " " + e.nameZh; }
      function langWordTable(code) { return window[langOf(code).wordTable] || {}; }
      function langRootsList(code) { var e = Object.prototype.hasOwnProperty.call(LANGS, code) ? LANGS[code] : null; return e ? (window[e.roots] || []) : []; }
      var _rootEntryLangCache = typeof WeakMap !== "undefined" ? new WeakMap() : null;
      function langOfRootEntry(e) {
        if (_rootEntryLangCache && e && typeof e === "object") {
          var hit = _rootEntryLangCache.get(e);
          if (hit !== undefined) return hit;
        }
        var found = null;
        for (var i = 0; i < LANG_ORDER.length; i++) {
          if (langRootsList(LANG_ORDER[i]).indexOf(e) >= 0) { found = LANG_ORDER[i]; break; }
        }
        if (_rootEntryLangCache && e && typeof e === "object") _rootEntryLangCache.set(e, found);
        return found;
      }
      function renderLangMasthead() {
        var el = document.querySelector(".mast-langs");
        if (!el) return;
        el.innerHTML = LANG_ORDER.map(function (c) { var e = LANGS[c]; return '<span class="lang-item"><span class="lang-zh">' + e.nameZh + '</span><span class="lang-en">' + e.nameNative + '</span></span>'; }).join("");
      }
      function renderRootsLangTabs() {
        var el = document.getElementById("roots-lang-tabs");
        if (!el) return;
        el.innerHTML = "\n            " + LANG_ORDER.map(function (c) { var e = LANGS[c]; return '<button type="button" data-roots-lang="' + c + '" aria-pressed="' + (c === rootsLang ? "true" : "false") + '">' + e.label + '</button>'; }).join("\n            ") + "\n          ";
      }
      /* ================= DATA ================= */
      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/


      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/


      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/


      /*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLES*/
      /* ================= 英法加长（2026-12 新标准：每篇 15–18 句、4–5 段） =================
         英语 16 篇、法语 15 篇按原报道的后续与相关报道扩充：新增句子全部带完整精读
         （意群拆解、长句结构、重点词块、整句翻译），新段带「本段难点」；
         文末「生词与词组」由精读词块自动汇总，新增词条同步补进站内词表（见词表区「加长新增词条」）。
         卡片阅读时长与句数由 readingMinutes / sentCount 按 paras 实时计算，加长后自动更新。 */
      /*1a-shard:EXT_ENFR*/
      /*1a-shard:EXT_FR*/

      EXT_ENFR["cnn-buffett-obituary"].sourceNote = "原文：CNN，2026-12-01（美国时间）；身后安排与市场反应另据 CBS News 后续报道";
      /* ---- 应用加长：按 id 找到文章，先把句子追加进既有段，再追加新段；lede / sourceNote 需要更新的一并处理 ---- */
      (function applyExt(map) {
        Object.keys(map).forEach(function (id) {
          var a = null;
          for (var i = 0; i < ARTICLES.length; i++) if (ARTICLES[i].id === id) { a = ARTICLES[i]; break; }
          if (!a) return;
          var spec = map[id];
          if (spec.lede) a.lede = spec.lede;
          if (spec.sourceNote) a.sourceNote = spec.sourceNote;
          if (spec.add) Object.keys(spec.add).forEach(function (k) {
            var p = a.paras[Number(k)];
            if (p) spec.add[k].forEach(function (s) { p.sents.push(s); });
          });
          if (spec.paras) spec.paras.forEach(function (p) { a.paras.push(p); });
        });
      })(EXT_ENFR);
      (function applyExtFr(map) {
        Object.keys(map).forEach(function (id) {
          var a = null;
          for (var i = 0; i < ARTICLES.length; i++) if (ARTICLES[i].id === id) { a = ARTICLES[i]; break; }
          if (!a) return;
          var spec = map[id];
          if (spec.lede) a.lede = spec.lede;
          if (spec.sourceNote) a.sourceNote = spec.sourceNote;
          if (spec.add) Object.keys(spec.add).forEach(function (k) {
            var p = a.paras[Number(k)];
            if (p) spec.add[k].forEach(function (s) { p.sents.push(s); });
          });
          if (spec.paras) spec.paras.forEach(function (p) { a.paras.push(p); });
        });
      })(EXT_FR);
      /* ================= 文章排序（固定规则，后续每次更新都必须保持） =================
         全部文章一律按发表日期（date）从新到旧；同一天的文章按重要程度从高到低。
         新增文章时照常 ARTICLES.push（date 填该篇的发表日期），并在下面
         ARTICLE_IMPORTANCE 里给它一个 0–100 的重要程度分（分只影响同一天内的先后，
         跨日期永远日期优先；没给分的文章按 50 计）。
         首页列表、按月归档、侧边栏、搜词结果都遍历 ARTICLES，靠这一处排序统一生效。 */
      /* ===== 重点词块精进补充（2026-12 改版）：为原词块较少的句子补齐有价值的词块，与原词块按词面去重合并 ===== */
      /*1a-shard:PHRASE_SUPPLEMENT*/
      Object.keys(PHRASE_SUPPLEMENT).forEach(function (k) {
        var parts = k.split("|");
        var art = null;
        ARTICLES.forEach(function (a) { if (a.id === parts[0]) art = a; });
        if (!art || !art.paras[+parts[1]]) return;
        var s = art.paras[+parts[1]].sents[+parts[2]];
        if (!s) return;
        s.phrases = s.phrases || [];
        var seen = {};
        s.phrases.forEach(function (ph) { seen[keyNorm(ph[0])] = true; });
        PHRASE_SUPPLEMENT[k].forEach(function (ph) {
          var kk = keyNorm(ph[0]);
          if (kk && !seen[kk]) { seen[kk] = true; s.phrases.push(ph); }
        });
      });
      /*1a-shard:PHRASE_SUPPLEMENT_2*/
      Object.keys(PHRASE_SUPPLEMENT_2).forEach(function (k) {
        var parts = k.split("|");
        var art = null;
        ARTICLES.forEach(function (a) { if (a.id === parts[0]) art = a; });
        if (!art || !art.paras[+parts[1]]) return;
        var s = art.paras[+parts[1]].sents[+parts[2]];
        if (!s) return;
        s.phrases = s.phrases || [];
        var seen = {};
        s.phrases.forEach(function (ph) { seen[keyNorm(ph[0])] = true; });
        PHRASE_SUPPLEMENT_2[k].forEach(function (ph) {
          var kk = keyNorm(ph[0]);
          if (kk && !seen[kk]) { seen[kk] = true; s.phrases.push(ph); }
        });
      });
/* ===== 日语文章（新版：以 NHK 真实报道为蓝本改写，15–18 句 / 4–5 段） ===== */
/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/* ===== 韩语文章（新标准重写：以韩国媒体真实报道为蓝本改写，本站编写） ===== */
/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/

/* ===== 俄语文章（新标准重写：以俄语媒体真实报道为蓝本改写，贴合原文事实，标注蓝本出处，本站编写） ===== */
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/

/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/
/*1a-shard:ARTICLES*/

      /*1a-shard:ARTICLE_IMPORTANCE*/
      function articleImportance(a) {
        var v = ARTICLE_IMPORTANCE[a.id];
        return typeof v === "number" ? v : 50;
      }
      function compareArticles(a, b) {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1; /* 发表日期：新 → 旧 */
        var d = articleImportance(b) - articleImportance(a);   /* 同一天：重要程度 高 → 低 */
        if (d !== 0) return d;
        return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
      }
      ARTICLES.sort(compareArticles);

      /* ===== 重点词块补齐（全面自查 2026-12）：为仍只有 2 条词块的句子各补 1 条，合并规则同前 ===== */
      /*1a-shard:PHRASE_SUPPLEMENT_3*/
      Object.keys(PHRASE_SUPPLEMENT_3).forEach(function (k) {
        var parts = k.split("|");
        var art = null;
        ARTICLES.forEach(function (a) { if (a.id === parts[0]) art = a; });
        if (!art || !art.paras[+parts[1]]) return;
        var s = art.paras[+parts[1]].sents[+parts[2]];
        if (!s) return;
        s.phrases = s.phrases || [];
        var seen = {};
        s.phrases.forEach(function (ph) { seen[keyNorm(ph[0])] = true; });
        PHRASE_SUPPLEMENT_3[k].forEach(function (ph) {
          var kk = keyNorm(ph[0]);
          if (kk && !seen[kk]) { seen[kk] = true; s.phrases.push(ph); }
        });
      });
      /* ================= STATE ================= */
      var state = { filter: "all", sourceFilter: "all", topicFilter: "all", article: null, mode: "study", rate: 1, speakingEl: null };
      var indexScrollY = 0;   /* 打开文章前列表的滚动位置，返回时恢复 */
      function viewIn(el) { return FLROSE_UI.views.viewIn(el); }
      /* 月份归档折叠状态：默认全部展开；折叠/展开在本次打开期间一直保留（含筛选重渲染、进出文章） */
      var monthCollapsed = {};
      var $ = function (s, r) { return FLROSE_UI.dom.one(s, r); };

      /* ================= 1c 共享组件层（FLROSE_UI） =================
         阶段 1c 组件单点化：弹窗壳、选区触发、TTS、视图切换、存储、标记渲染、
         查词片段、激活绑定、SVG 封面壳、复制与转义只在此实现一份；
         文章（core1）/ 书刊（core4）/ 全站选词（core5）三个适配器改走本层。
         本层保持 1b 的全部可观察行为：防抖 350/400ms、半出界拖动（标题栏至少
         保留 80px）、外点关闭三变体、TTS 文案与切换语义、localStorage 三键语义。 */
      var FLROSE_UI = (function () {
        /* ---------- DOM 与转义 ---------- */
        function domOne(sel, root) { return (root || document).querySelector(sel); }
        function domAll(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
        /* 单一转义实现。opts.nullText=true 时保留 core1 旧语义（null -> "null"）；
           默认 null/undefined -> ""（书刊/全站旧语义）。单引号统一转义为 &#39;：
           在文本与双引号属性中序列化结果与旧实现逐字一致。 */
        function esc(s, opts) {
          var str = (opts && opts.nullText) ? String(s) : String(s == null ? "" : s);
          return str.replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
          });
        }

        /* ---------- 存储（localStorage 三键语义不变） ---------- */
        var storage = {
          get: function (key, fallback) {
            try { var v = localStorage.getItem(key); return v == null ? fallback : v; } catch (e) { return fallback; }
          },
          set: function (key, val) { try { localStorage.setItem(key, val); } catch (e) {} },
          getJSON: function (key) { try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { return {}; } },
          setJSON: function (key, obj) { try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {} },
          getEnum: function (key, allowed, def) {
            try { var f = localStorage.getItem(key); return allowed.indexOf(f) >= 0 ? f : def; } catch (e) { return def; }
          }
        };

        /* ---------- TTS（唯一 speechSynthesis 调用点） ---------- */
        var ttsSpeakingEl = null;
        function ttsSupported() { return "speechSynthesis" in window; }
        function ttsPickVoice(lang) {
          try {
            var vs = window.speechSynthesis.getVoices();
            var pref = vs.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(String(lang).toLowerCase()) === 0; });
            return pref[0] || null;
          } catch (e) { return null; }
        }
        function ttsWarmup() {
          if (!ttsSupported()) return;
          try { window.speechSynthesis.getVoices(); } catch (e) {}
          try { window.speechSynthesis.addEventListener("voiceschanged", function () { try { window.speechSynthesis.getVoices(); } catch (e) {} }); } catch (e) {}
        }
        function ttsStop(opts) {
          if (ttsSupported()) { try { window.speechSynthesis.cancel(); } catch (e) {} }
          if (opts && opts.clearUi) {
            document.querySelectorAll(".playing").forEach(function (n) { n.classList.remove("playing"); });
            document.querySelectorAll(".para.speaking").forEach(function (n) { n.classList.remove("speaking"); });
            ttsSpeakingEl = null;
          }
        }
        /* opts: text, voiceCode, rate, btn, paraEl, trackUi, toggle, resume,
           clearUiOnStop, pickVoice, createInTry, onUnsupported, onStart,
           onUtteranceError(code), onSpeakError */
        function ttsSpeak(opts) {
          if (!ttsSupported()) { if (opts.onUnsupported) opts.onUnsupported(); return; }
          if (opts.toggle && opts.btn && ttsSpeakingEl === opts.btn) { ttsStop({ clearUi: true }); return; }
          ttsStop({ clearUi: !!opts.clearUiOnStop });
          if (opts.resume) { try { window.speechSynthesis.resume(); } catch (e) {} }
          var btn = opts.btn || null, paraEl = opts.paraEl || null;
          var done = function () {
            if (btn) btn.classList.remove("playing");
            if (paraEl) paraEl.classList.remove("speaking");
            if (ttsSpeakingEl === btn) ttsSpeakingEl = null;
          };
          var make = function () {
            var u = new SpeechSynthesisUtterance(opts.text);
            u.lang = opts.voiceCode;
            if (opts.rate != null) u.rate = opts.rate;
            if (opts.pickVoice) { var v = ttsPickVoice(opts.voiceCode); if (v) u.voice = v; }
            if (opts.trackUi) {
              if (btn) { btn.classList.add("playing"); ttsSpeakingEl = btn; }
              if (paraEl) paraEl.classList.add("speaking");
              u.onend = done;
              u.onerror = function (ev) {
                done();
                var code = ev && ev.error ? String(ev.error) : "";
                if (code !== "canceled" && code !== "interrupted" && opts.onUtteranceError) opts.onUtteranceError(code);
              };
            }
            return u;
          };
          if (opts.createInTry) {
            try { window.speechSynthesis.speak(make()); if (opts.onStart) opts.onStart(); }
            catch (e) { if (opts.trackUi) done(); if (opts.onSpeakError) opts.onSpeakError(); }
          } else {
            var u = make();
            try { window.speechSynthesis.speak(u); if (opts.onStart) opts.onStart(); }
            catch (e) { if (opts.trackUi) done(); if (opts.onSpeakError) opts.onSpeakError(); }
          }
        }
        var tts = {
          supported: ttsSupported,
          pickVoice: ttsPickVoice,
          warmup: ttsWarmup,
          stop: ttsStop,
          speak: ttsSpeak,
          speakingEl: function () { return ttsSpeakingEl; },
          code: function (lang) { return langOf(lang).tts; }
        };

        /* ---------- 视图切换（唯一 hidden 切换点） ---------- */
        var VIEW_IDS = ["view-index", "view-roots", "view-langsys", "view-reader", "view-books", "view-book", "view-bookread"];
        function viewIn(el) {
          if (!el) return;
          el.classList.remove("view-in");
          void el.offsetWidth;
          el.classList.add("view-in");
        }
        function setNav(which) {
          ["index", "roots", "langsys", "books"].forEach(function (k) {
            var b = document.getElementById("nav-" + k);
            if (b) b.setAttribute("aria-pressed", k === which ? "true" : "false");
          });
        }
        /* opts: nav, animate, animateBeforeShow, scroll(number), before, render,
           afterShow（视图已显示、动画前）, after */
        function showView(id, opts) {
          opts = opts || {};
          if (opts.before) opts.before();
          if (opts.render) opts.render();
          var target = document.getElementById(id);
          if (opts.animateBeforeShow) viewIn(target);
          VIEW_IDS.forEach(function (vid) {
            var el = document.getElementById(vid);
            if (el) el.classList.toggle("hidden", vid !== id);
          });
          if (opts.nav) setNav(opts.nav);
          if (opts.afterShow) opts.afterShow();
          if (opts.animate && !opts.animateBeforeShow) viewIn(target);
          if (opts.after) opts.after();
          if (typeof opts.scroll === "number") window.scrollTo(0, opts.scroll);
        }
        /* 子视图互斥切换（词根浏览器/详情、语言体系网格/详情） */
        function swapViews(showEls, hideEls, opts) {
          opts = opts || {};
          var doShow = function () { (showEls || []).forEach(function (el) { if (el) el.classList.remove("hidden"); }); };
          var doHide = function () {
            (hideEls || []).forEach(function (el) {
              if (!el) return;
              el.classList.add("hidden");
              if (opts.clearHide) el.innerHTML = "";
            });
          };
          if (opts.order === "showFirst") { doShow(); doHide(); } else { doHide(); doShow(); }
        }
        var views = { viewIn: viewIn, setNav: setNav, show: showView, swap: swapViews };

        /* ---------- 弹窗壳（唯一实现，三个适配器共用） ---------- */
        function clampPopupPos(box, handle, nx, ny, w, hb) {
          var minX = Math.min(0, 80 - w), maxX = Math.max(0, window.innerWidth - 80);
          var maxY = Math.max(0, window.innerHeight - hb);
          return { x: Math.min(Math.max(minX, nx), maxX), y: Math.min(Math.max(0, ny), maxY) };
        }
        /* opts: box, handle, closeBtn, dragMode("window"|"handle"),
           outsideEvent("pointerdown"|"click"), outsideIgnore(选择器或 null) */
        function createPopup(opts) {
          var box = opts.box, handle = opts.handle;
          function isOpen() { return !!box && box.style.display === "flex"; }
          function show() { if (box) box.style.display = "flex"; }
          function hide() { if (box) box.style.display = "none"; }
          if (opts.closeBtn) opts.closeBtn.addEventListener("click", hide);
          document.addEventListener(opts.outsideEvent || "pointerdown", function (e) {
            if (!isOpen()) return;
            if (e.target === box || box.contains(e.target)) return;
            if (opts.outsideIgnore && e.target.closest && e.target.closest(opts.outsideIgnore)) return;
            hide();
          });
          if (handle && box) {
            if (opts.dragMode === "window") {
              var drag = null;
              var move = function (e) {
                if (!drag) return;
                var p = clampPopupPos(box, handle, e.clientX - drag.dx, e.clientY - drag.dy, box.offsetWidth, drag.hb);
                box.style.left = p.x + "px"; box.style.top = p.y + "px";
                if (e.cancelable) e.preventDefault();
              };
              var end = function () {
                if (!drag) return;
                drag = null;
                window.removeEventListener("pointermove", move);
                window.removeEventListener("pointerup", end);
                window.removeEventListener("pointercancel", end);
              };
              handle.addEventListener("pointerdown", function (e) {
                if (e.button !== undefined && e.button !== 0) return;
                var r = box.getBoundingClientRect();
                var hb = handle.getBoundingClientRect().bottom - r.top;
                drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, hb: hb };
                box.classList.add("floating");
                box.style.left = r.left + "px"; box.style.top = r.top + "px";
                try { handle.setPointerCapture(e.pointerId); } catch (err) {}
                window.addEventListener("pointermove", move, { passive: false });
                window.addEventListener("pointerup", end);
                window.addEventListener("pointercancel", end);
                e.preventDefault();
              });
              window.addEventListener("resize", function () {
                if (!isOpen() || !box.classList.contains("floating")) return;
                var r = box.getBoundingClientRect();
                var hb = handle.getBoundingClientRect().bottom - r.top;
                var p = clampPopupPos(box, handle, r.left, r.top, r.width, hb);
                if (p.x !== r.left || p.y !== r.top) { box.style.left = p.x + "px"; box.style.top = p.y + "px"; }
              });
            } else {
              var drag2 = null;
              handle.addEventListener("pointerdown", function (e) {
                if (e.target.closest && e.target.closest("button")) return;
                var r = box.getBoundingClientRect();
                box.style.left = r.left + "px"; box.style.top = r.top + "px";
                box.style.right = "auto"; box.style.bottom = "auto"; box.style.width = r.width + "px";
                drag2 = { dx: e.clientX - r.left, dy: e.clientY - r.top, hb: handle.getBoundingClientRect().bottom - r.top };
                try { handle.setPointerCapture(e.pointerId); } catch (err) {}
              });
              handle.addEventListener("pointermove", function (e) {
                if (!drag2) return;
                var p = clampPopupPos(box, handle, e.clientX - drag2.dx, e.clientY - drag2.dy, box.offsetWidth, drag2.hb);
                box.style.left = p.x + "px"; box.style.top = p.y + "px";
                if (e.cancelable) e.preventDefault();
              });
              handle.addEventListener("pointerup", function () { drag2 = null; });
              handle.addEventListener("pointercancel", function () { drag2 = null; });
              window.addEventListener("resize", function () {
                if (!isOpen() || !box.style.left) return;
                var r = box.getBoundingClientRect();
                var hb = handle.getBoundingClientRect().bottom - r.top;
                var p = clampPopupPos(box, handle, r.left, r.top, r.width, hb);
                if (p.x !== r.left || p.y !== r.top) { box.style.left = p.x + "px"; box.style.top = p.y + "px"; }
              });
            }
          }
          function positionNear(rect) {
            if (!box) return;
            if (!rect) { box.classList.remove("floating"); box.style.left = ""; box.style.top = ""; return; }
            box.classList.add("floating");
            var w = box.offsetWidth, h = box.offsetHeight;
            var x = Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - w - 8));
            var y = rect.bottom + 10;
            if (y + h > window.innerHeight - 8) y = rect.top - h - 10;
            if (y < 8) y = Math.max(8, window.innerHeight - h - 8);
            box.style.left = x + "px";
            box.style.top = y + "px";
          }
          return { box: box, show: show, hide: hide, isOpen: isOpen, positionNear: positionNear };
        }
        /* 标题旁朗读钮（书刊/全站共用；书刊无文本时隐藏，全站常显） */
        function createSpeakTop(opts) {
          var btn = opts.btn;
          var state = { text: "", lang: opts.lang || "en" };
          function set(text, lang) {
            if (!text) {
              state.text = "";
              if (btn && opts.hideWhenEmpty) btn.style.display = "none";
              return;
            }
            state.text = text; state.lang = lang;
            if (btn && opts.hideWhenEmpty) btn.style.display = "";
          }
          if (btn) btn.addEventListener("click", function () {
            if (!state.text) return;
            opts.onSpeak(state.text, state.lang);
          });
          return { set: set, state: function () { return state; } };
        }
        /* 三个弹窗壳的唯一标记来源（与 1b 静态 HTML 逐字一致，仅加 lk-popup 类） */
        function createPopupShells() {
          var br = document.getElementById("view-bookread");
          if (!document.getElementById("book-lookup")) {
            var bookShell = document.createElement("div");
            bookShell.id = "book-lookup"; bookShell.className = "lk-popup";
            bookShell.setAttribute("role", "dialog"); bookShell.setAttribute("aria-label", "书内解析");
            bookShell.innerHTML = "\n        <div class=\"lk-handle\" id=\"bk-lk-handle\" title=\"拖动可移动弹窗\">\n          <span class=\"lk-handle-title\" id=\"bk-lk-title\">解析</span>\n          <button type=\"button\" class=\"lk-speak-top\" id=\"bk-lk-speak-top\" style=\"display:none\">▶ 朗读</button>\n          <button type=\"button\" class=\"lk-close\" id=\"bk-lk-close\" aria-label=\"关闭\">✕</button>\n        </div>\n        <div class=\"lk-scroll\" id=\"bk-lk-body\"></div>\n      ";
            if (br) br.insertAdjacentElement("afterend", bookShell); else document.body.appendChild(bookShell);
          }
          if (!document.getElementById("uni-lookup")) {
            var uniShell = document.createElement("div");
            uniShell.id = "uni-lookup"; uniShell.className = "lk-popup";
            uniShell.setAttribute("role", "dialog"); uniShell.setAttribute("aria-label", "本地解析");
            uniShell.innerHTML = "\n        <div class=\"lk-handle\" id=\"uni-lk-handle\" title=\"拖动可移动弹窗\">\n          <span class=\"lk-handle-title\">本地解析</span>\n          <button type=\"button\" class=\"lk-speak-top\" id=\"uni-lk-speak\">▶ 朗读</button>\n          <button type=\"button\" class=\"lk-close\" id=\"uni-lk-close\" aria-label=\"关闭\">✕</button>\n        </div>\n        <div class=\"lk-scroll\" id=\"uni-lk-body\"></div>\n      ";
            var bk = document.getElementById("book-lookup");
            if (bk) bk.insertAdjacentElement("afterend", uniShell);
            else if (br) br.insertAdjacentElement("afterend", uniShell);
            else document.body.appendChild(uniShell);
          }
          if (!document.getElementById("lookup")) {
            var artShell = document.createElement("section");
            artShell.id = "lookup"; artShell.className = "lk-popup";
            artShell.setAttribute("aria-live", "polite"); artShell.setAttribute("aria-label", "本地解析面板");
            artShell.innerHTML = "\n      <div class=\"lk-handle\" id=\"lk-handle\" title=\"拖动可移动弹窗\">\n        <span class=\"lk-handle-title\">本地解析</span>\n        <span class=\"lk-handle-hint\">按住这里可拖动</span>\n      </div>\n      <button class=\"lk-close\" id=\"lk-close\" type=\"button\" aria-label=\"关闭\">✕</button>\n      <div class=\"lk-scroll\" id=\"lk-scroll\">\n        <div class=\"lk-headrow\">\n          <p class=\"lk-orig\" id=\"lk-orig\"></p>\n          <button class=\"lk-speak-btn\" id=\"lk-speak\" type=\"button\" aria-label=\"朗读这个词\" title=\"按文章语言朗读这个词\">🔊 朗读</button>\n        </div>\n        <span class=\"lk-speak-note\" id=\"lk-speak-note\" role=\"status\"></span>\n        <p class=\"lk-phon\" id=\"lk-phon\"></p>\n        <div id=\"lk-body\"></div>\n        <div class=\"lk-actions\">\n          <button class=\"toolbtn\" id=\"lk-copy\" type=\"button\">复制选中内容</button>\n          <span class=\"lk-note\" id=\"lk-copy-ok\" role=\"status\" style=\"margin:0;align-self:center\"></span>\n        </div>\n      </div>\n    ";
            document.body.appendChild(artShell);
          }
        }

        /* ---------- 选区触发（唯一指针状态机：按下不触发、松手防抖 350/400ms） ---------- */
        /* opts: tryOpen(api), onSelectionChange(api)->"schedule"|"clear"|"ignore",
           cardGuardSelectors(可选：拖选后吞掉卡片 click) */
        function createSelectionTrigger(opts) {
          var ptrDown = false, touch = false, timer = null;
          var api = {
            isPtrDown: function () { return ptrDown; },
            isTouch: function () { return touch; },
            schedule: function () {
              if (timer) clearTimeout(timer);
              timer = setTimeout(function () { opts.tryOpen(api); }, touch ? 400 : 350);
            },
            clearTimer: function () { if (timer) { clearTimeout(timer); timer = null; } }
          };
          if (opts.cardGuardSelectors && opts.cardGuardSelectors.length) {
            var cardDownPos = null;
            document.addEventListener("pointerdown", function (e) { cardDownPos = { x: e.clientX, y: e.clientY }; }, true);
            document.addEventListener("click", function (e) {
              var moved = cardDownPos && (Math.abs(e.clientX - cardDownPos.x) + Math.abs(e.clientY - cardDownPos.y) > 6);
              cardDownPos = null;
              if (!moved || !e.target || !e.target.closest) return;
              var card = null;
              for (var i = 0; i < opts.cardGuardSelectors.length; i++) { card = e.target.closest(opts.cardGuardSelectors[i]); if (card) break; }
              if (!card) return;
              var s = window.getSelection();
              if (s && !s.isCollapsed && s.anchorNode && card.contains(s.anchorNode)) { e.preventDefault(); e.stopPropagation(); }
            }, true);
          }
          document.addEventListener("selectionchange", function () {
            var r = opts.onSelectionChange ? opts.onSelectionChange(api) : (ptrDown ? "clear" : "schedule");
            if (r === "clear") api.clearTimer();
            else if (r === "schedule") api.schedule();
          });
          document.addEventListener("mousedown", function () { ptrDown = true; }, true);
          document.addEventListener("mouseup", function () { if (!ptrDown) return; ptrDown = false; api.schedule(); }, true);
          document.addEventListener("touchstart", function () { ptrDown = true; touch = true; api.clearTimer(); }, { capture: true, passive: true });
          document.addEventListener("touchend", function () { ptrDown = false; api.schedule(); }, true);
          return api;
        }

        /* ---------- 标记渲染（唯一渲染原语；跨度寻找策略留适配器） ---------- */
        function markRange(text, s, e) {
          if (s == null || e == null || s >= e) return esc(text);
          s = Math.max(0, s); e = Math.min(text.length, e);
          return esc(text.slice(0, s)) + "<mark>" + esc(text.slice(s, e)) + "</mark>" + esc(text.slice(e));
        }
        function markWord(text, word) {
          var safe = esc(text, { nullText: true });
          var w = String(word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          try { return safe.replace(new RegExp("(" + w + ")", "ig"), "<mark>$1</mark>"); }
          catch (e) { return safe; }
        }
        /* 文章原句标记：marks=[{start,end,ph,nm}]，按边界分段、最短覆盖词组胜出 */
        function markBoundaryHtml(text, marks) {
          var pts = { "0": true };
          pts[text.length] = true;
          marks.forEach(function (mk) { pts[mk.start] = true; pts[mk.end] = true; });
          var bounds = Object.keys(pts).map(Number).sort(function (x, y) { return x - y; });
          function keyAt(a0, b0) {
            var ph = null, phLen = 1e9, nm = false;
            marks.forEach(function (mk) {
              if (mk.start <= a0 && mk.end >= b0) {
                if (mk.nm) nm = true;
                if (mk.ph && mk.end - mk.start < phLen) { phLen = mk.end - mk.start; ph = mk.ph; }
              }
            });
            return ph ? (nm ? "B|" + ph : "P|" + ph) : (nm ? "N" : "");
          }
          var segs = [];
          for (var i = 0; i < bounds.length - 1; i++) {
            var a0 = bounds[i], b0 = bounds[i + 1];
            if (b0 <= a0) continue;
            var k = keyAt(a0, b0);
            var last = segs[segs.length - 1];
            if (last && last.k === k) last.b = b0; else segs.push({ a: a0, b: b0, k: k });
          }
          var html = "";
          segs.forEach(function (sg) {
            var txt = esc(text.slice(sg.a, sg.b), { nullText: true });
            if (!sg.k) { html += txt; return; }
            var isN = sg.k.charAt(0) === "N" || sg.k.charAt(0) === "B";
            var ph = sg.k.length > 1 ? sg.k.slice(2) : null;
            var cls = (ph ? "mk-ph" : "") + (isN ? (ph ? " mk-nm" : "mk-nm") : "");
            html += '<span class="' + cls + '"' + (ph ? ' data-ph="' + esc(ph, { nullText: true }) + '"' : "") + ">" + txt + "</span>";
          });
          return html;
        }
        /* 书刊标记：贪心最长词组切分 + 段内专名包裹（phrases=[{p}], names=[{n}]） */
        function markPhraseNameHtml(text, phrases, names) {
          var lower = text.toLowerCase().replace(/[’‘]/g, "'");
          var phs = (phrases || []).slice().sort(function (a, b2) { return b2.p.length - a.p.length; });
          var segs = [];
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
            else { segs.push({ t: text.substr(i, 1), ph: null }); i += 1; }
          }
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
              out += esc(t.slice(pos, bestAt)) + '<span class="mk-nm">' + esc(best.n) + "</span>";
              pos = bestAt + best.n.length;
            }
            return out;
          }
          return merged.map(function (s) {
            if (s.ph) return '<span class="mk-ph bk-ph" data-ph="' + esc(s.ph.p) + '" role="button" tabindex="0">' + nameWrap(s.t) + "</span>";
            return nameWrap(s.t);
          }).join("");
        }
        var mark = { range: markRange, word: markWord, boundaryHtml: markBoundaryHtml, phraseNameHtml: markPhraseNameHtml };

        /* ---------- 查词片段（唯一构建器；组合与文案留适配器） ---------- */
        function wordEntry(w, lang) {
          try { return (typeof lookupWordEntry === "function") ? lookupWordEntry(w, lang) : null; } catch (e) { return null; }
        }
        function origHtml(text) { return '<p class="lk-orig">' + esc(text) + "</p>"; }
        function wordEntryHtml(e, text, opts) {
          var h = (e.phon ? '<p class="lk-phon">' + esc(e.phon) + "</p>" : "") +
            '<p class="lk-trans">' + esc(e.zh || "") + "</p>" +
            (e.coll ? '<p class="lk-def">' + esc(e.coll) + "</p>" : "") +
            (e.pos ? '<p class="lk-note">' + esc(e.pos) + "</p>" : "");
          if (opts && opts.baseNote && e.base && e.base.toLowerCase() !== String(text).toLowerCase()) {
            h += '<p class="lk-note">原形：' + esc(e.base) + "</p>";
          }
          return h;
        }
        function phraseListHtml(phrases, opts) {
          opts = opts || {};
          var eo = opts.nullText ? { nullText: true } : null;
          var h = '<p class="lk-sec">' + (opts.title || "重点词块") + "</p>";
          (phrases || []).forEach(function (ph) {
            h += '<p class="lk-def"><b>' + esc(ph[0], eo) + "</b> — " + esc(ph[1], eo) + (ph[2] ? '<br><span style="color:var(--ink-2)">' + esc(ph[2], eo) + "</span>" : "") + "</p>";
            if (opts.whyFn) h += opts.whyFn(ph[0]);
          });
          return h;
        }
        /* mode "uni"：去重、按命中数封顶、含小节标题；mode "book"：前 10 词逐词、只返回条目 */
        function wordByWordHtml(text, lang, opts) {
          opts = opts || {};
          if (opts.mode === "book") {
            var words = String(text).split(/\s+/).slice(0, 10), parts = [];
            words.forEach(function (w) {
              var e2 = wordEntry(w, lang);
              if (e2) parts.push('<p class="lk-def"><b>' + esc(w) + "</b>：" + esc(e2.zh || "") + "</p>");
            });
            return parts.join("");
          }
          var cap = opts.cap || 14;
          var ws = String(text).split(/\s+/), seen = {}, ps = [], n = 0;
          for (var i = 0; i < ws.length && n < cap; i++) {
            var w = ws[i].replace(/^[^0-9A-Za-zÀ-ÿĀ-ſƀ-ɏЀ-ӿ぀-ヿ㐀-䶿一-鿿가-힯'’-]+|[^0-9A-Za-zÀ-ÿĀ-ſƀ-ɏЀ-ӿ぀-ヿ㐀-䶿一-鿿가-힯'’-]+$/g, "");
            if (!w) continue;
            var k = w.toLowerCase(); if (seen[k]) continue; seen[k] = 1;
            var e = wordEntry(w, lang);
            if (e && e.zh) {
              ps.push('<p class="lk-def"><b>' + esc(w) + "</b>" + (e.phon ? " " + esc(e.phon) : "") + " — " + esc(e.zh) + (e.base && e.base.toLowerCase() !== k ? "（原形 " + esc(e.base) + "）" : "") + "</p>");
              n++;
            }
          }
          return ps.length ? '<p class="lk-sec">逐词解析（站内' + langNameZh(lang) + "词表）</p>" + ps.join("") : "";
        }
        var lookup = { wordEntry: wordEntry, origHtml: origHtml, wordEntryHtml: wordEntryHtml, phraseListHtml: phraseListHtml, wordByWordHtml: wordByWordHtml };

        /* ---------- 激活绑定 / SVG 封面壳 / 复制 ---------- */
        function bindActivate(el, fn, opts) {
          if (!el) return;
          el.addEventListener("click", fn);
          var keys = (opts && opts.keys) || ["Enter", " "];
          if (keys.length) el.addEventListener("keydown", function (e) {
            if (keys.indexOf(e.key) >= 0) { e.preventDefault(); fn(e); }
          });
        }
        function gradientCover(opts) {
          return '<svg viewBox="0 0 ' + opts.w + " " + opts.h + '"' + opts.attrs + ">" +
            '<defs><linearGradient id="' + opts.id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + opts.stops[0] + '"/><stop offset="1" stop-color="' + opts.stops[1] + '"/></linearGradient></defs>' +
            '<rect width="' + opts.w + '" height="' + opts.h + '" fill="url(#' + opts.id + ')"/>' + opts.inner + "</svg>";
        }
        function copyText(t, done, opts) {
          function fallback() {
            var ta = document.createElement("textarea");
            ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
            if (opts && opts.fallbackStyle === "offscreen") ta.style.left = "-9999px";
            document.body.appendChild(ta); ta.select();
            try { document.execCommand("copy"); } catch (e) {}
            ta.remove(); if (done) done();
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(t).then(done, fallback);
          } else { fallback(); }
        }

        /* ---------- 追问按钮委托（唯一 document click 委托点） ---------- */
        function bindFollowups() {
          document.addEventListener("click", function (e) {
            var b = e.target && e.target.closest ? e.target.closest(".lk-fu-btn") : null;
            if (!b) return;
            var p = b.nextElementSibling;
            if (p && p.classList.contains("lk-fu-panel")) p.style.display = (p.style.display === "block") ? "none" : "block";
          });
        }

        return {
          dom: { one: domOne, all: domAll },
          esc: esc,
          storage: storage,
          tts: tts,
          views: views,
          popup: { create: createPopup, createSpeakTop: createSpeakTop, createShells: createPopupShells },
          selection: { createTrigger: createSelectionTrigger },
          mark: mark,
          lookup: lookup,
          bindActivate: bindActivate,
          svg: { gradientCover: gradientCover },
          copyText: copyText,
          init: function () { ttsWarmup(); createPopupShells(); bindFollowups(); }
        };
      })();
      FLROSE_UI.init();
      function esc(s) { return FLROSE_UI.esc(s, { nullText: true }); }
      function sentCount(a) { return a.paras.reduce(function (n, p) { return n + p.sents.length; }, 0); }
      function paraText(p) { return p.sents.map(function (s) { return s.t; }).join(" "); }

      /* ================= 词根词缀拓展 =================
         数据结构：f 形式 · t 类型(prefix/root/suffix) · o 来源 · m 含义 · sm 短含义(标签用)
         d 讲解 · s 匹配词干 · x 排除词（形似但不同源） · ex 例词 [词, 音标, 中文, 搭配]
         文章生词关联规则：前缀看词首、词根看词中、后缀看词尾（后缀仅英语，-tion/-sion 英法同形除外） */
      /*1a-shard:ROOTS*/

      /*1a-shard:ROOTS*/


      /* ================= 词根词缀扩充 =================
         1) 原有 48 个条目各补 5 个派生词，已与原有词合并为完整词表，并按通用英语语料中的常见程度从高到低整体重排（后补词不单独追加在末尾）；
         2) 新增 42 个高频条目（前缀 12 · 词根 18 · 后缀 12），每个 13 个派生词，按常见程度从高到低；
         3) 最后按 FREQ_ORDER 把全部 90 个条目按日常英语阅读中的常见频率从高到低重排。 */
      /*1a-shard:ROOTS*/
      /*1a-shard:ROOTS*/
      /*1a-shard:ROOTS*/
      /*1a-shard:ROOTS*/

      /* 全部条目按日常英语阅读中的常见频率从高到低重排（最常见的排在最前） */
      /*1a-shard:FREQ_ORDER*/
      ROOTS.sort(function (a, b) {
        var ia = FREQ_ORDER.indexOf(a.f), ib = FREQ_ORDER.indexOf(b.f);
        if (ia < 0) ia = 999;
        if (ib < 0) ib = 999;
        return ia - ib;
      });
      /* ================= 法语词根词缀（与英语 ROOTS 同结构，按语言分开存放；以后加新语言照此结构追加一个数组并登记到 ROOTS_BY_LANG） ================= */
      /*1a-shard:ROOTS_FR*/
/* ===== 日语构词部件（汉字部件・接头・接尾）34 条 ===== */
/*1a-shard:ROOTS_JA*/

/*1a-shard:ROOTS_KO*/

/*1a-shard:ROOTS_RU*/

/*1a-shard:ROOTS_ES*/

/*1a-shard:ROOTS_IT*/

      /*1a-shard:ROOTS_DE*/
      var ROOTS_BY_LANG = {}; LANG_ORDER.forEach(function (c) { ROOTS_BY_LANG[c] = langRootsList(c); });
      var rootsLang = LANG_DEFAULT.code;
      function activeRoots() { return ROOTS_BY_LANG[rootsLang] || langRootsList(LANG_DEFAULT.code); }
      function isFrEntry(e) { return langOfRootEntry(e) === LANGS.fr.code; }
      function isJaEntry(e) { return langOfRootEntry(e) === LANGS.ja.code; }
      function isKoEntry(e) { return langOfRootEntry(e) === LANGS.ko.code; }
      function isRuEntry(e) { return langOfRootEntry(e) === LANGS.ru.code; }
      function isEsEntry(e) { return langOfRootEntry(e) === LANGS.es.code; }
      function isItEntry(e) { return langOfRootEntry(e) === LANGS.it.code; }
      function isDeEntry(e) { return langOfRootEntry(e) === LANGS.de.code; }
      var rootsTypeFilter = "all";
      var rootsQuery = "";
      /*1a-shard:TYPE_LABEL*/
      function isTionEntry(e) { return e.s.indexOf("tion") >= 0; }
      function tokenMatchesRoot(token, e, lang) {
        if (!token) return false;
        if (e.x && e.x.indexOf(token) >= 0) return false;
        if (typeof isDeEntry === "function" && isDeEntry(e) && e.f === "-chen" && /lichen$/.test(token)) return false;
        var eLang = langOfRootEntry(e);
        if (eLang && LANGS[eLang].rootStemMatch) {
          for (var ji = 0; ji < e.s.length; ji++) {
            var jstem = e.s[ji];
            if (e.t === "prefix") { if (token.indexOf(jstem) === 0 && token.length > jstem.length) return true; }
            else if (e.t === "suffix") { if (token.length > jstem.length && token.slice(-jstem.length) === jstem) return true; }
            else if (token.indexOf(jstem) >= 0) return true;
          }
          return false;
        }
        if (langOf(lang).suffixGuard && e.t === "suffix" && !isTionEntry(e) && langOfRootEntry(e) !== lang) return false;
        for (var i = 0; i < e.s.length; i++) {
          var stem = e.s[i];
          if (e.t === "prefix") {
            if (token.indexOf(stem) === 0 && token.length >= stem.length + 3) return true;
          } else if (e.t === "root") {
            if (token.indexOf(stem) >= 0 && token.length >= stem.length) return true;
          } else {
            if ((token.length >= stem.length + 3) && (token.slice(-stem.length) === stem || token.slice(-(stem.length + 1)) === stem + "s")) return true;
          }
        }
        return false;
      }
      function rootsForTerm(term, lang) {
        var toks = tokensOf(term);
        var out = [];
        (ROOTS_BY_LANG[lang] || langRootsList(LANG_DEFAULT.code)).forEach(function (e) {
          for (var i = 0; i < toks.length; i++) {
            if (tokenMatchesRoot(toks[i], e, lang)) { out.push(e); break; }
          }
        });
        return out;
      }
      function articleLinksForRoot(e) {
        var out = [], seen = {};
        var eLang = langOfRootEntry(e);
        var filterLang = (eLang && eLang !== LANG_DEFAULT.code) ? eLang : null;
        ARTICLES.forEach(function (a) {
          if (filterLang && a.lang !== filterLang) return;
          var v = collectVocab(a);
          v.words.concat(v.phrases).forEach(function (it) {
            var key = keyNorm(it.term) + "|" + a.id;
            if (seen[key]) return;
            var toks = tokensOf(it.term);
            for (var i = 0; i < toks.length; i++) {
              if (tokenMatchesRoot(toks[i], e, a.lang)) {
                seen[key] = true;
                out.push({ term: it.term, articleId: a.id, para: it.para, sent: it.sent, zhTitle: a.zhTitle, lang: a.lang });
                break;
              }
            }
          });
        });
        return out;
      }
      function rootEntryMatchesQuery(e, qRaw, qNorm) {
        if (!qRaw) return true;
        var hayRaw = (e.f + " " + e.o + " " + e.m + " " + e.d).toLowerCase();
        if (hayRaw.indexOf(qRaw) >= 0) return true;
        var hayNorm = keyNorm(e.f + " " + e.ex.map(function (x) { return x[0]; }).join(" "));
        if (qNorm && hayNorm.indexOf(qNorm) >= 0) return true;
        for (var i = 0; i < e.ex.length; i++) {
          if ((e.ex[i][2] + " " + e.ex[i][3]).indexOf(qRaw) >= 0) return true;
        }
        return false;
      }
      var rootsDetail = null;
      function bindRootChips(scope) {
        scope.querySelectorAll("[data-link-article]").forEach(function (b) {
          b.addEventListener("click", function () {
            var id = b.getAttribute("data-link-article");
            var pi = parseInt(b.getAttribute("data-link-para"), 10);
            var si = parseInt(b.getAttribute("data-link-sent"), 10);
            openArticle(id);
            state.mode = "study";
            renderReader();
            setTimeout(function () { jumpToSentBlock(pi, si); }, 120);
          });
        });
      }
      function rootLinksHTML(e) {
        var links = articleLinksForRoot(e);
        if (!links.length) return '<p class="root-none">本站现有文章的生词里暂未出现这个条目的派生词——先记住派生词，读新文章时留意它。</p>';
        var html = '<div class="root-links"><h4>在本站文章生词中出现（' + links.length + '）· 点词条跳回原文精读</h4>';
        links.slice(0, 10).forEach(function (lk) {
          html += '<button class="root-chip" type="button" data-link-article="' + esc(lk.articleId) + '" data-link-para="' + lk.para + '" data-link-sent="' + lk.sent + '">' + esc(lk.term) + '<span class="rc-art">' + esc(lk.zhTitle) + '</span></button>';
        });
        if (links.length > 10) html += '<span class="root-none">等共 ' + links.length + ' 处</span>';
        html += '</div>';
        return html;
      }
      function renderRootDetail(e) {
        var box = $("#root-detail");
        if (!box) return;
        var html = '<button class="backbtn" id="btn-root-detail-back" type="button">← 返回词根词缀列表</button>';
        html += '<div class="root-d-head">';
        html += '<div class="root-top"><h2 class="root-form">' + esc(e.f) + '</h2><span class="root-type">' + TYPE_LABEL[e.t] + '</span><span class="root-origin">来源：' + esc(e.o) + '</span></div>';
        if (e.p) html += '<p class="root-phon-line">发音 ' + esc(e.p) + '</p>';
        html += '<p class="root-meaning">' + esc(e.m) + '</p>';
        html += '<p class="root-explain">' + esc(e.d) + '</p>';
        html += '</div>';
        html += '<h3 class="root-d-h">派生词 · 共 ' + e.ex.length + ' 个 · 按常见程度从高到低排列</h3>';
        html += '<ul class="root-ex-list">';
        e.ex.forEach(function (x) {
          html += '<li><span class="root-ex-w">' + esc(x[0]) + '</span><span class="root-ex-phon">' + esc(x[1]) + '</span>' +
            '<span class="root-ex-zh">' + esc(x[2]) + '</span>' +
            '<span class="root-ex-coll">常用搭配：' + esc(x[3]) + '</span></li>';
        });
        html += '</ul>';
        html += rootLinksHTML(e);
        box.innerHTML = html;
        var back = $("#btn-root-detail-back");
        if (back) back.addEventListener("click", closeRootDetail);
        bindRootChips(box);
      }
      function openRootDetail(idx) {
        rootsDetail = idx;
        renderRoots();
        window.scrollTo(0, 0);
      }
      function closeRootDetail() {
        rootsDetail = null;
        renderRoots();
        window.scrollTo(0, 0);
      }
      function renderRoots() {
        var box = $("#roots-list");
        if (!box) return;
        var browser = $("#roots-browser"), detailBox = $("#root-detail"), rootsView = $("#view-roots");
        if (rootsDetail !== null && activeRoots()[rootsDetail]) {
          FLROSE_UI.views.swap([detailBox], [browser]);
          if (rootsView) rootsView.classList.add("detail-mode");
          if (detailBox) renderRootDetail(activeRoots()[rootsDetail]);
          return;
        }
        FLROSE_UI.views.swap([browser], [detailBox], { order: "showFirst", clearHide: true });
        if (rootsView) rootsView.classList.remove("detail-mode");
        var qRaw = rootsQuery.trim().toLowerCase();
        var qNorm = keyNorm(rootsQuery);
        var list = activeRoots();
        document.querySelectorAll("[data-roots-lang]").forEach(function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-roots-lang") === rootsLang ? "true" : "false");
        });
        var shown = list.filter(function (e) {
          if (rootsTypeFilter !== "all" && e.t !== rootsTypeFilter) return false;
          return rootEntryMatchesQuery(e, qRaw, qNorm);
        });
        document.querySelectorAll("[data-roots-filter]").forEach(function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-roots-filter") === rootsTypeFilter ? "true" : "false");
        });
        var cnt = $("#roots-count");
        if (cnt) { var nP = 0, nR = 0, nS = 0; list.forEach(function (e) { if (e.t === "prefix") nP++; else if (e.t === "root") nR++; else nS++; }); cnt.textContent = langNameZh(rootsLang) + "共 " + list.length + " 个条目（前缀 " + nP + " · 词根 " + nR + " · 后缀 " + nS + "）" + (shown.length !== list.length ? " · 当前显示 " + shown.length + " 个" : "") + " · 点任意卡片进入详情"; }
        if (!shown.length) {
          box.innerHTML = '<div class="roots-empty">没有匹配的条目。换个关键词试试，或点「全部」看完整列表。</div>';
          return;
        }
        var html = '<div class="roots-grid">';
        shown.forEach(function (e) {
          var idx = list.indexOf(e);
          var nLinks = articleLinksForRoot(e).length;
          /* 用 div 而非 button：button 内的文字在浏览器里无法拖选，改成 role=button 的 div 后
             卡片上的词根形文字可以被选中并触发划词解析；点按/回车/空格打开详情的行为不变 */
          html += '<div class="root-tile" role="button" tabindex="0" data-root-open="' + idx + '">';
          html += '<span class="tile-form">' + esc(e.f) + '</span>';
          html += '<span class="tile-meta"><span class="root-type">' + TYPE_LABEL[e.t] + '</span><span class="root-origin">' + esc(e.o) + '</span></span>';
          html += '<span class="tile-meaning">' + esc(e.m) + '</span>';
          html += '<span class="tile-count">派生词 ' + e.ex.length + ' 个' + (nLinks ? ' · 文章生词 ' + nLinks + ' 处' : '') + '</span>';
          html += '</div>';
        });
        html += '</div>';
        box.innerHTML = html;
        box.querySelectorAll("[data-root-open]").forEach(function (b) {
          FLROSE_UI.bindActivate(b, function () { openRootDetail(parseInt(b.getAttribute("data-root-open"), 10)); });
        });
      }
      function setNavActive(which) { FLROSE_UI.views.setNav(which); }
      function showIndexView() {
        FLROSE_UI.views.show("view-index", {
          nav: "index", animate: true, scroll: indexScrollY || 0,
          before: function () { stopSpeak(); hideLookup(); hideSelbar(); }
        });
      }
      function showRootsView(focusForm, focusLang) {
        FLROSE_UI.views.show("view-roots", {
          nav: "roots", animate: true, scroll: 0,
          before: function () {
            stopSpeak(); hideLookup(); hideSelbar();
            if (focusLang && ROOTS_BY_LANG[focusLang]) rootsLang = focusLang;
          },
          afterShow: function () {
            rootsDetail = null;
            if (focusForm) {
              rootsTypeFilter = "all"; rootsQuery = "";
              var si = $("#roots-search-input"); if (si) si.value = "";
              activeRoots().forEach(function (e, i) { if (e.f === focusForm) rootsDetail = i; });
            }
            renderRoots();
          }
        });
      }
      document.querySelectorAll("[data-roots-filter]").forEach(function (b) {
        b.addEventListener("click", function () {
          rootsTypeFilter = b.getAttribute("data-roots-filter");
          renderRoots();
        });
      });
      renderRootsLangTabs();
      document.querySelectorAll("[data-roots-lang]").forEach(function (b) {
        b.addEventListener("click", function () {
          rootsLang = b.getAttribute("data-roots-lang");
          rootsDetail = null; rootsTypeFilter = "all";
          renderRoots();
        });
      });
      $("#roots-search-form").addEventListener("submit", function (e) {
        e.preventDefault();
        rootsQuery = $("#roots-search-input").value;
        renderRoots();
      });
      $("#roots-search-input").addEventListener("input", function () {
        rootsQuery = this.value;
        renderRoots();
      });
      /* ---------- 主题切换：简洁 / 护眼 / 深色（滑块三段式，选择存浏览器本地） ---------- */
      function positionThemeThumb() {
        var thumb = $("#ts-thumb");
        if (!thumb) return;
        var btn = document.querySelector('[data-theme-set="' + (document.documentElement.getAttribute("data-theme") || "clean") + '"]');
        if (!btn) return;
        thumb.style.left = btn.offsetLeft + "px";
        thumb.style.width = btn.offsetWidth + "px";
      }
      function applyTheme(name, save) {
        if (name !== "clean" && name !== "eye" && name !== "dark") name = "clean";
        document.documentElement.setAttribute("data-theme", name);
        if (save) FLROSE_UI.storage.set("flrose-theme", name);
        document.querySelectorAll("[data-theme-set]").forEach(function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-theme-set") === name ? "true" : "false");
        });
        positionThemeThumb();
      }
      document.querySelectorAll("[data-theme-set]").forEach(function (b) {
        b.addEventListener("click", function () { applyTheme(b.getAttribute("data-theme-set"), true); });
      });
      applyTheme(document.documentElement.getAttribute("data-theme") || "clean", false);
      window.addEventListener("resize", positionThemeThumb);
      window.addEventListener("load", positionThemeThumb);
      setTimeout(positionThemeThumb, 350);

      function showLangsysView() {
        FLROSE_UI.views.show("view-langsys", {
          nav: "langsys", animate: true, scroll: 0,
          before: function () { stopSpeak(); hideLookup(); hideSelbar(); },
          afterShow: function () { closeLangsysDetail(); }
        });
      }
      $("#nav-index").addEventListener("click", showIndexView);
      /* ============ 语言体系详情：点开语言卡片看完整体系（发音 / 核心特点 / 语法框架 / 高频词汇 / 实例解析） ============ */
      /*1a-shard:LANGSYS_DETAIL*/
      var langsysDetailLang = null;
      /* 表格适配：逐表量自然宽度——宽于容器打 .is-wide 按自然宽横滚；
         内容明显窄于整行（<80% 且差出 48px 以上）打 .is-narrow，盒子贴合内容、
         不再把短内容摊满整行留大片空白；五十音图与模板卡内的表不贴合。八门语言共用。 */
      function fitLangsysTables() {
        var det = document.getElementById("langsys-detail");
        if (!det) return;
        det.querySelectorAll(".lsd-tw").forEach(function (tw) {
          var t = tw.querySelector("table.lsd-t");
          if (!t) return;
          tw.classList.remove("is-wide");
          tw.classList.remove("is-narrow");
          var prevW = tw.style.width;
          tw.style.width = "100%";
          t.style.width = "max-content";
          t.style.minWidth = "0";
          t.style.maxWidth = "none";
          var natural = t.getBoundingClientRect().width;
          var avail = tw.clientWidth;
          t.style.width = "";
          t.style.minWidth = "";
          t.style.maxWidth = "";
          tw.style.width = prevW;
          if (natural > avail + 2) tw.classList.add("is-wide");
          else if (!t.classList.contains("goju") && !tw.closest(".lsd-tpl") && natural > 0 && natural < avail * 0.8 && avail - natural > 48) tw.classList.add("is-narrow");
        });
      }
      var lsdFitTimer = null;
      function lsdRefitSoon() {
        if (langsysDetailLang == null) return;
        if (lsdFitTimer) clearTimeout(lsdFitTimer);
        lsdFitTimer = setTimeout(fitLangsysTables, 120);
      }
      window.addEventListener("resize", lsdRefitSoon);
      window.addEventListener("orientationchange", lsdRefitSoon);
      function showLangsysDetail(lang) {
        var d = LANGSYS_DETAIL[lang];
        if (!d) return;
        langsysDetailLang = lang;
        var grid = $("#view-langsys .ls-grid"), lede = $("#view-langsys .roots-lede"), det = $("#langsys-detail");
        FLROSE_UI.views.swap([det], [grid, lede]);
        if (det) {
          det.innerHTML = '<div class="roots-head" style="margin-bottom:14px"><button class="backbtn" id="btn-lsd-back" type="button">← 返回语言体系总览</button><h1 style="margin-top:14px">' + esc(d.name) + ' · 体系全貌</h1></div>' + d.html;
          var back = $("#btn-lsd-back");
          if (back) back.addEventListener("click", closeLangsysDetail);
          fitLangsysTables();
        }
        window.scrollTo(0, 0);
      }
      function closeLangsysDetail() {
        langsysDetailLang = null;
        var grid = $("#view-langsys .ls-grid"), lede = $("#view-langsys .roots-lede"), det = $("#langsys-detail");
        FLROSE_UI.views.swap([grid, lede], [det], { order: "showFirst", clearHide: true });
      }
      document.querySelectorAll(".ls-card[data-langsys]").forEach(function (card) {
        var hint = document.createElement("p");
        hint.className = "ls-more";
        hint.textContent = "点开看完整体系：发音 · 核心特点 · 语法框架 · 高频词汇 · 实例解析 →";
        card.appendChild(hint);
        FLROSE_UI.bindActivate(card, function () { showLangsysDetail(card.getAttribute("data-langsys")); });
      });
      $("#nav-langsys").addEventListener("click", showLangsysView);
      $("#btn-langsys-entry").addEventListener("click", showLangsysView);
      $("#btn-langsys-back").addEventListener("click", showIndexView);
      $("#nav-roots").addEventListener("click", function () { showRootsView(); });
      $("#btn-roots-entry").addEventListener("click", function () { showRootsView(); });
      $("#btn-roots-back").addEventListener("click", showIndexView);

      /* ================= INDEX ================= */
      function articleVisible(a) {
        if (state.filter !== "all" && a.lang !== state.filter) return false;
        if (state.sourceFilter !== "all" && sourceGroupOf(a.source) !== state.sourceFilter) return false;
        if (state.topicFilter !== "all" && topicGroupOf(a.topic) !== state.topicFilter) return false;
        return true;
      }
      function monthKeyOf(a) { return a.month || String(a.date || "").slice(0, 7); }
      function monthLabelOf(key) {
        var p = String(key).split("-");
        if (p.length !== 2) return key;
        return p[0] + " 年 " + parseInt(p[1], 10) + " 月更新";
      }
      /* ---------- 卡片封面：站内自绘 SVG 插画（按文章主题选母题与配色，不调用任何外部图片） ---------- */
      /*1a-shard:COVER_STYLE*/
      function coverArt(a) {
        var st = COVER_STYLE[a.id] || ["#3a4a42", "#6b7f72", "globe"];
        var fg = "rgba(255,250,238,.92)", f2 = "rgba(255,250,238,.45)", f3 = "rgba(255,250,238,.22)", dk = "rgba(10,16,14,.30)";
        var m = "";
        switch (st[2]) {
          case "chart":
            m = '<rect x="34" y="128" width="26" height="52" fill="' + f3 + '"/><rect x="76" y="106" width="26" height="74" fill="' + f3 + '"/><rect x="118" y="118" width="26" height="62" fill="' + f3 + '"/><polyline points="30,158 108,112 182,132 262,66 366,38" fill="none" stroke="' + fg + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="262" cy="66" r="7" fill="' + fg + '"/><circle cx="366" cy="38" r="7" fill="' + fg + '"/><line x1="24" y1="180" x2="376" y2="180" stroke="' + f2 + '" stroke-width="3"/>';
            break;
          case "coins":
            m = '<circle cx="140" cy="128" r="46" fill="none" stroke="' + fg + '" stroke-width="7"/><circle cx="140" cy="128" r="30" fill="none" stroke="' + f2 + '" stroke-width="4"/><circle cx="238" cy="96" r="36" fill="none" stroke="' + f2 + '" stroke-width="6"/><circle cx="292" cy="142" r="26" fill="none" stroke="' + f3 + '" stroke-width="5"/><path d="M140 106 v44 M124 116 q16 -10 32 0 M124 140 q16 10 32 0" stroke="' + fg + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
            break;
          case "sunrail":
            m = '<circle cx="322" cy="52" r="30" fill="' + fg + '"/><g stroke="' + dk + '" stroke-width="9"><line x1="30" y1="196" x2="196" y2="128"/><line x1="70" y1="196" x2="222" y2="128"/></g><g fill="' + dk + '"><rect x="120" y="128" width="52" height="34" transform="skewX(-38)"/><rect x="196" y="128" width="52" height="34" transform="skewX(-38)"/></g><line x1="16" y1="182" x2="384" y2="182" stroke="' + f2 + '" stroke-width="4"/>';
            break;
          case "car":
            m = '<path d="M66 138 q6 -34 44 -40 l26 -22 q10 -8 26 -8 h56 q16 0 28 10 l30 24 q40 6 50 20 q6 8 6 16 v14 q0 8 -10 8 h-22 a34 34 0 0 0 -68 0 h-64 a34 34 0 0 0 -68 0 h-22 q-10 0 -10 -8 z" fill="' + f2 + '"/><circle cx="132" cy="160" r="17" fill="' + dk + '"/><circle cx="268" cy="160" r="17" fill="' + dk + '"/><path d="M318 44 l-26 40 h18 l-14 34 34 -46 h-19 l16 -28 z" fill="' + fg + '"/>';
            break;
          case "molecule":
            m = '<g stroke="' + f2 + '" stroke-width="5"><line x1="110" y1="120" x2="196" y2="70"/><line x1="196" y1="70" x2="282" y2="122"/><line x1="110" y1="120" x2="196" y2="158"/><line x1="282" y1="122" x2="196" y2="158"/></g><circle cx="110" cy="120" r="24" fill="' + fg + '"/><circle cx="196" cy="70" r="17" fill="' + f2 + '"/><circle cx="282" cy="122" r="21" fill="' + fg + '"/><circle cx="196" cy="158" r="13" fill="' + f2 + '"/><circle cx="330" cy="56" r="8" fill="' + f3 + '"/><circle cx="66" cy="52" r="6" fill="' + f3 + '"/>';
            break;
          case "space":
            m = '<circle cx="196" cy="112" r="52" fill="' + f2 + '"/><ellipse cx="196" cy="112" rx="98" ry="26" fill="none" stroke="' + fg + '" stroke-width="6" transform="rotate(-14 196 112)"/><circle cx="70" cy="46" r="4" fill="' + fg + '"/><circle cx="330" cy="40" r="5" fill="' + fg + '"/><circle cx="356" cy="150" r="4" fill="' + f2 + '"/><circle cx="52" cy="140" r="3" fill="' + f2 + '"/><circle cx="286" cy="176" r="3" fill="' + fg + '"/><path d="M96 60 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" fill="' + fg + '"/>';
            break;
          case "tapestry":
            m = '<g fill="' + f3 + '"><rect x="30" y="18" width="34" height="170"/><rect x="98" y="18" width="34" height="170"/><rect x="166" y="18" width="34" height="170"/><rect x="234" y="18" width="34" height="170"/><rect x="302" y="18" width="34" height="170"/></g><g fill="' + fg + '"><path d="M64 60 l14 20 -14 20 -14 -20 z"/><path d="M132 60 l14 20 -14 20 -14 -20 z"/><path d="M200 60 l14 20 -14 20 -14 -20 z"/><path d="M268 60 l14 20 -14 20 -14 -20 z"/><path d="M336 60 l14 20 -14 20 -14 -20 z"/></g><line x1="16" y1="18" x2="384" y2="18" stroke="' + fg + '" stroke-width="4"/><line x1="16" y1="188" x2="384" y2="188" stroke="' + fg + '" stroke-width="4"/>';
            break;
          case "fish":
            m = '<path d="M52 108 q70 -52 148 -40 q62 9 96 40 q-34 31 -96 40 q-78 12 -148 -40 z" fill="' + f2 + '"/><path d="M296 108 l52 -34 q6 34 0 68 z" fill="' + fg + '"/><circle cx="112" cy="98" r="7" fill="' + dk + '"/><path d="M20 176 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="' + fg + '" stroke-width="5" stroke-linecap="round"/><path d="M52 30 q30 -14 60 0 t60 0" fill="none" stroke="' + f3 + '" stroke-width="5" stroke-linecap="round"/>';
            break;
          case "book":
            m = '<path d="M200 62 q-52 -26 -108 -14 v104 q56 -12 108 14 q52 -26 108 -14 V48 q-56 -12 -108 14 z" fill="' + f2 + '"/><path d="M200 62 v104" stroke="' + dk + '" stroke-width="5"/><g stroke="' + fg + '" stroke-width="4" stroke-linecap="round"><line x1="118" y1="76" x2="176" y2="66"/><line x1="118" y1="98" x2="176" y2="88"/><line x1="118" y1="120" x2="176" y2="110"/><line x1="224" y1="66" x2="282" y2="76"/><line x1="224" y1="88" x2="282" y2="98"/><line x1="224" y1="110" x2="282" y2="120"/></g>';
            break;
          case "dunes":
            m = '<circle cx="86" cy="52" r="26" fill="' + fg + '"/><path d="M0 148 q110 -52 220 -18 t180 6 v69 H0 z" fill="' + f2 + '"/><path d="M0 176 q130 -40 250 -12 t150 2 v39 H0 z" fill="' + dk + '"/><path d="M292 118 q10 -22 30 -26 M306 120 q16 -18 34 -18" stroke="' + fg + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
            break;
          case "shield":
            m = '<path d="M200 26 l104 34 v56 q0 52 -104 84 q-104 -32 -104 -84 V60 z" fill="' + f2 + '"/><path d="M200 44 l86 28 v46 q0 42 -86 68 q-86 -26 -86 -68 V72 z" fill="none" stroke="' + fg + '" stroke-width="5"/><path d="M200 78 v66 M168 104 h64" stroke="' + fg + '" stroke-width="9" stroke-linecap="round"/>';
            break;
          case "swim":
            m = '<g stroke="' + f2 + '" stroke-width="4"><line x1="16" y1="58" x2="384" y2="58"/><line x1="16" y1="98" x2="384" y2="98"/><line x1="16" y1="138" x2="384" y2="138"/></g><path d="M30 178 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="' + fg + '" stroke-width="5" stroke-linecap="round"/><circle cx="252" cy="78" r="13" fill="' + fg + '"/><path d="M238 92 q-34 16 -66 8 M266 92 q36 12 70 2" stroke="' + fg + '" stroke-width="8" fill="none" stroke-linecap="round"/>';
            break;
          case "chip":
            m = '<g stroke="' + f2 + '" stroke-width="6"><line x1="128" y1="34" x2="128" y2="66"/><line x1="200" y1="34" x2="200" y2="66"/><line x1="272" y1="34" x2="272" y2="66"/><line x1="128" y1="140" x2="128" y2="172"/><line x1="200" y1="140" x2="200" y2="172"/><line x1="272" y1="140" x2="272" y2="172"/><line x1="94" y1="70" x2="126" y2="70"/><line x1="94" y1="103" x2="126" y2="103"/><line x1="94" y1="136" x2="126" y2="136"/><line x1="274" y1="70" x2="306" y2="70"/><line x1="274" y1="103" x2="306" y2="103"/><line x1="274" y1="136" x2="306" y2="136"/></g><rect x="126" y="66" width="148" height="74" rx="10" fill="' + f2 + '"/><rect x="164" y="86" width="72" height="34" rx="6" fill="' + fg + '"/>';
            break;
          case "laurel":
            m = '<circle cx="200" cy="86" r="34" fill="' + f2 + '"/><path d="M128 178 q10 -52 72 -52 t72 52 z" fill="' + f2 + '"/><g fill="' + fg + '"><ellipse cx="96" cy="150" rx="14" ry="6" transform="rotate(-50 96 150)"/><ellipse cx="86" cy="118" rx="14" ry="6" transform="rotate(-70 86 118)"/><ellipse cx="92" cy="84" rx="14" ry="6" transform="rotate(-95 92 84)"/><ellipse cx="304" cy="150" rx="14" ry="6" transform="rotate(50 304 150)"/><ellipse cx="314" cy="118" rx="14" ry="6" transform="rotate(70 314 118)"/><ellipse cx="308" cy="84" rx="14" ry="6" transform="rotate(95 308 84)"/></g>';
            break;
          case "atom":
            m = '<circle cx="200" cy="103" r="13" fill="' + fg + '"/><ellipse cx="200" cy="103" rx="104" ry="38" fill="none" stroke="' + f2 + '" stroke-width="5"/><ellipse cx="200" cy="103" rx="104" ry="38" fill="none" stroke="' + f2 + '" stroke-width="5" transform="rotate(60 200 103)"/><ellipse cx="200" cy="103" rx="104" ry="38" fill="none" stroke="' + f2 + '" stroke-width="5" transform="rotate(120 200 103)"/><circle cx="286" cy="66" r="7" fill="' + fg + '"/><circle cx="128" cy="140" r="7" fill="' + fg + '"/>';
            break;
          case "jet":
            m = '<path d="M36 128 L268 52 q14 -5 20 3 q5 8 -4 15 L128 138 l-16 34 q-3 7 -10 5 q-6 -2 -4 -10 l6 -30 -34 8 q-8 2 -9 -5 q-1 -6 6 -8 z" fill="' + f2 + '"/><path d="M60 168 q60 14 130 8" stroke="' + fg + '" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="2 14"/><circle cx="330" cy="46" r="5" fill="' + fg + '"/><circle cx="356" cy="86" r="4" fill="' + f2 + '"/>';
            break;
          case "flags":
            m = '<line x1="140" y1="30" x2="140" y2="180" stroke="' + fg + '" stroke-width="6" stroke-linecap="round"/><line x1="262" y1="30" x2="262" y2="180" stroke="' + fg + '" stroke-width="6" stroke-linecap="round"/><path d="M140 34 q34 -14 66 0 v40 q-33 -13 -66 0 z" fill="' + f2 + '"/><path d="M262 34 q34 -14 66 0 v40 q-33 -13 -66 0 z" fill="' + fg + '" opacity=".75"/><line x1="90" y1="180" x2="312" y2="180" stroke="' + f2 + '" stroke-width="4"/>';
            break;
          case "climate":
            m = '<circle cx="118" cy="66" r="30" fill="' + fg + '"/><g stroke="' + fg + '" stroke-width="6" stroke-linecap="round"><line x1="118" y1="16" x2="118" y2="28"/><line x1="66" y1="66" x2="78" y2="66"/><line x1="160" y1="30" x2="152" y2="40"/></g><path d="M120 168 a40 40 0 0 1 6 -79 a52 52 0 0 1 100 12 a34 34 0 0 1 22 67 z" fill="' + f2 + '"/><g stroke="' + fg + '" stroke-width="6" stroke-linecap="round"><line x1="176" y1="182" x2="168" y2="196"/><line x1="226" y1="182" x2="218" y2="196"/><line x1="276" y1="182" x2="268" y2="196"/></g>';
            break;
          case "globe":
            m = '<circle cx="200" cy="103" r="76" fill="none" stroke="' + fg + '" stroke-width="6"/><ellipse cx="200" cy="103" rx="34" ry="76" fill="none" stroke="' + f2 + '" stroke-width="4"/><ellipse cx="200" cy="103" rx="62" ry="76" fill="none" stroke="' + f3 + '" stroke-width="3"/><line x1="124" y1="103" x2="276" y2="103" stroke="' + f2 + '" stroke-width="4"/><path d="M138 66 q62 18 124 0 M138 140 q62 -18 124 0" stroke="' + f2 + '" stroke-width="4" fill="none"/>';
            break;
          case "cube":
            m = '<g transform="rotate(-6 200 103)">' +
              '<rect x="118" y="34" width="48" height="48" rx="9" fill="' + fg + '"/><rect x="178" y="34" width="48" height="48" rx="9" fill="' + f2 + '"/><rect x="238" y="34" width="48" height="48" rx="9" fill="' + f3 + '"/>' +
              '<rect x="118" y="92" width="48" height="48" rx="9" fill="' + f2 + '"/><rect x="178" y="92" width="48" height="48" rx="9" fill="' + fg + '"/><rect x="238" y="92" width="48" height="48" rx="9" fill="' + f2 + '"/>' +
              '<rect x="118" y="150" width="48" height="40" rx="9" fill="' + f3 + '"/><rect x="178" y="150" width="48" height="40" rx="9" fill="' + f2 + '"/><rect x="238" y="150" width="48" height="40" rx="9" fill="' + fg + '"/></g>';
            break;
          default:
            m = '<circle cx="200" cy="103" r="70" fill="none" stroke="' + fg + '" stroke-width="6"/>';
        }
        return FLROSE_UI.svg.gradientCover({ id: "cg-" + a.id, stops: [st[0], st[1]], w: 400, h: 205, attrs: ' preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"', inner: m });
      }
      function readingMinutes(a) {
        var words = 0;
        a.paras.forEach(function (p) { p.sents.forEach(function (s) { var wbc = langOf(a.lang).wordsByChars; words += (wbc ? s.t.length / wbc : s.t.split(/\s+/).length); }); });
        return Math.max(6, Math.round(words / 32));
      }
      function renderCards() {
        var box = $("#cards");
        box.innerHTML = "";
        var shown = 0;
        /* 按月份归档分组：月份新→旧；组内文章按发表日期新→旧、同一天按重要程度高→低（compareArticles）；往月文章全部保留，不替换 */
        var monthKeys = [], byMonth = {};
        ARTICLES.forEach(function (a) {
          if (!articleVisible(a)) return;
          var k = monthKeyOf(a);
          if (!byMonth[k]) { byMonth[k] = []; monthKeys.push(k); }
          byMonth[k].push(a);
        });
        monthKeys.sort().reverse();
        monthKeys.forEach(function (k) {
          var list = byMonth[k].slice().sort(compareArticles);
          var langCounts = {};
          list.forEach(function (x) { langCounts[x.lang] = (langCounts[x.lang] || 0) + 1; });
          var group = document.createElement("section");
          group.className = "month-group" + (monthCollapsed[k] ? " collapsed" : "");
          var head = document.createElement("button");
          head.type = "button"; head.className = "month-head";
          head.setAttribute("aria-expanded", monthCollapsed[k] ? "false" : "true");
          var mstats = [list.length + ' 篇'];
          LANG_ORDER.forEach(function (c, ci) { var n = langCounts[c] || 0; if (ci === 0 || n) mstats.push(LANGS[c].nameZh + ' ' + n + ' 篇'); });
          head.innerHTML = '<span class="month-title">' + esc(monthLabelOf(k)) + '</span>' +
            '<span class="month-meta">' + mstats.map(function (s) { return '<span class="mstat">' + s + '</span>'; }).join('') + '<span class="chev" aria-hidden="true">▾</span></span>';
          head.addEventListener("click", function () {
            monthCollapsed[k] = !monthCollapsed[k];
            renderCards();
          });
          group.appendChild(head);
          var cardsBox = document.createElement("div");
          cardsBox.className = "month-cards";
          list.forEach(function (a) {
            shown++;
            var btn = document.createElement("button");
            btn.className = "card"; btn.type = "button";
            btn.innerHTML =
              '<span class="card-cover">' + coverArt(a) +
              '<span class="cover-tags"><span>' + esc(a.source) + '</span>' + (a.topic ? '<span>' + esc(a.topic) + '</span>' : '') + '</span></span>' +
              '<span class="card-body">' +
              '<span class="card-kicker">' + langKicker(a.lang) + ' · 难度 ' + esc(a.level) + '</span>' +
              '<span class="card-zh">' + esc(a.zhTitle) + '</span>' +
              '<span class="card-en">' + esc(a.title) + '</span>' +
              '<span class="card-meta2"><span>' + esc(a.date) + '</span><span>约 ' + readingMinutes(a) + ' 分钟 · ' + sentCount(a) + ' 句逐句精读</span></span>' +
              '</span>';
            btn.addEventListener("click", function () { openArticle(a.id); });
            cardsBox.appendChild(btn);
          });
          group.appendChild(cardsBox);
          box.appendChild(group);
        });
        if (!shown) {
          box.innerHTML = '<div class="empty-filter">当前筛选下没有文章。点左侧分类面板里的「清除筛选」，或再点一次已选中的分类，查看全部文章。</div>';
        }
        var fc = $("#filter-count");
        if (fc) fc.textContent = "当前显示 " + shown + " / " + ARTICLES.length + " 篇";
      }

      /* ---------- sidebar：左侧纵向分类面板（与文章列表各自独立滚动） ---------- */
      /* 分类只做简单大类划分，映射表驱动，不按文章逐篇建分类：
         来源按出版机构归组——BBC 各子栏目与 BBC Newsround 归 BBC，RFI 归 RFI，Al Jazeera 各栏目归半岛电视台，其余一律归其他外媒；
         主题按语义归入 5 个大类。每月新增文章：新来源由 sourceGroupOf 按机构自动归组；新主题先把细碎主题名登记进 TOPIC_GROUP_MAP，
         归入语义最接近的大类，不再产生新的筛选组（未登记的主题兜底归社会·生活，登记后自动改归）。
         文章卡片上仍显示完整原始来源与原始主题，信息不丢失。 */
      /*1a-shard:SOURCE_GROUPS*/
      function sourceGroupOf(source) {
        var s = String(source || "");
        if (/^BBC\b/.test(s)) return "BBC";
        if (/^RFI\b/.test(s)) return "RFI";
        if (/^Al Jazeera\b/.test(s)) return "半岛电视台";
        return "其他外媒";
      }
      /*1a-shard:TOPIC_GROUPS*/
      /*1a-shard:TOPIC_GROUP_MAP*/
      function topicGroupOf(topic) {
        return TOPIC_GROUP_MAP[topic] || "社会·生活";
      }
      function countBy(key, val) {
        if (key === "sourceGroup") return ARTICLES.filter(function (a) { return val === "all" || sourceGroupOf(a.source) === val; }).length;
        if (key === "topicGroup") return ARTICLES.filter(function (a) { return val === "all" || topicGroupOf(a.topic) === val; }).length;
        return ARTICLES.filter(function (a) { return val === "all" || a[key] === val; }).length;
      }
      function buildChipGroup(elId, key, stateKey, options) {
        var box = document.getElementById(elId);
        if (!box) return;
        box.innerHTML = "";
        options.forEach(function (opt) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "side-item";
          b.setAttribute("aria-pressed", state[stateKey] === opt.value ? "true" : "false");
          b.innerHTML = '<span>' + esc(opt.label) + '</span><span class="cnt">' + countBy(key, opt.value) + '</span>';
          b.addEventListener("click", function () {
            /* 点一下选中筛选，再点一下同一个标签即取消（回到全部） */
            state[stateKey] = (state[stateKey] === opt.value) ? "all" : opt.value;
            renderFilterBar(); renderCards();
          });
          box.appendChild(b);
        });
      }
      function renderFilterBar() {
        buildChipGroup("filter-lang", "lang", "filter", LANG_ORDER.map(function (c) { return { value: c, label: LANGS[c].label }; }));
        var srcOpts = [];
        SOURCE_GROUPS.forEach(function (g) { if (countBy("sourceGroup", g) > 0) srcOpts.push({ value: g, label: g }); });
        buildChipGroup("filter-source", "sourceGroup", "sourceFilter", srcOpts);
        var topicOpts = [];
        TOPIC_GROUPS.forEach(function (g) { if (countBy("topicGroup", g) > 0) topicOpts.push({ value: g, label: g }); });
        buildChipGroup("filter-topic", "topicGroup", "topicFilter", topicOpts);
        var anyActive = state.filter !== "all" || state.sourceFilter !== "all" || state.topicFilter !== "all";
        var clearBtn = $("#filter-clear");
        if (clearBtn) clearBtn.hidden = !anyActive;
      }
      $("#filter-clear").addEventListener("click", function () {
        state.filter = "all"; state.sourceFilter = "all"; state.topicFilter = "all";
        renderFilterBar(); renderCards();
      });
      /* 分类面板的分组折叠：点分组标题旁的小箭头收起 / 展开该组（折叠状态只在本次会话内保留） */
      document.querySelectorAll(".side-head").forEach(function (h) {
        h.addEventListener("click", function () {
          var g = document.getElementById(h.getAttribute("data-side-group"));
          if (!g) return;
          var collapsed = g.classList.toggle("collapsed");
          h.setAttribute("aria-expanded", collapsed ? "false" : "true");
        });
      });
      /* 手机：分类面板默认收起，点「外刊分类」按钮展开 / 收起 */
      (function () {
        var tg = $("#side-toggle"), sb = $("#sidebar");
        if (!tg || !sb) return;
        tg.addEventListener("click", function () {
          var open = sb.classList.toggle("open");
          tg.setAttribute("aria-expanded", open ? "true" : "false");
        });
      })();

      /* ================= READER ================= */
      function openArticle(id) {
        FLROSE_UI.views.show("view-reader", {
          nav: "index", animateBeforeShow: true, scroll: 0,
          before: function () {
            stopSpeak();
            if (!$("#view-index").classList.contains("hidden")) indexScrollY = window.scrollY || 0;
            state.article = ARTICLES.filter(function (a) { return a.id === id; })[0];
            var rht = $("#reader-head-title");
            if (rht && state.article) rht.textContent = state.article.zhTitle || "";
          },
          render: function () { renderReader(); }
        });
      }
      $("#btn-back").addEventListener("click", function () { showIndexView(); });

      /* ---------- 文末「生词与词组」：汇总本篇精读重点词块，按单字/词组分组，可点击跳回原句 ---------- */
      /*1a-shard:VOCAB_EXTRA*/
      function collectVocab(a) {
        var words = [], phrases = [], seen = {};
        a.paras.forEach(function (p, pi) {
          p.sents.forEach(function (s, si) {
            (s.phrases || []).forEach(function (ph) {
              var key = keyNorm(ph[0]);
              if (!key || seen[key]) return;
              seen[key] = true;
              var item = { term: ph[0], meaning: ph[1] || "", usage: ph[2] || "", learned: !!ph[3], para: pi, sent: si };
              var isWord = ph[0].trim().split(/\s+/).length === 1 && ph[0].indexOf("/") < 0;
              if (isWord) words.push(item); else phrases.push(item);
            });
          });
        });
        return { words: words, phrases: phrases };
      }
      function renderVocabSection(a) {
        var v = collectVocab(a);
        var total = v.words.length + v.phrases.length;
        if (!total) return "";
        function loc(it) { return "第 " + (it.para + 1) + " 段第 " + (it.sent + 1) + " 句 · 点此跳到该句精读 →"; }
        function rootTags(it) {
          var rs = rootsForTerm(it.term, a.lang);
          if (!rs.length) return "";
          return '<span class="vocab-roots">' + rs.slice(0, 3).map(function (r) {
            return '<span class="vocab-root-tag" data-root-link="' + esc(r.f) + '" data-root-lang="' + a.lang + '" title="打开「词根词缀拓展」看这个条目">' + TYPE_LABEL[r.t] + " " + esc(r.f) + " · " + esc(r.sm) + "</span>";
          }).join("") + "</span>";
        }
        var html = '<section class="vocab-section" aria-label="生词与词组">';
        html += '<h2>生词与词组</h2>';
        html += '<p class="vocab-intro">本篇精读的重点词块汇总（共 ' + total + ' 个，去重后按出现顺序排列）。点任意词或词组，直接跳到它所在句子的精读解析；标「学过」的，是之前课程或词表里已经学过的。</p>';
        html += '<div class="vocab-grid">';
        html += '<div class="vocab-group"><h3>生词 <span class="vocab-count">（' + v.words.length + ' 个）</span></h3>';
        if (v.words.length) {
          v.words.forEach(function (it) {
            var entry = lookupWordEntry(it.term, a.lang);
            var extra = VOCAB_EXTRA[keyNorm(it.term)] || null;
            var phon = ((entry && entry.phon) || (extra && extra.phon) || "") + (entry && entry.pos ? " · " + entry.pos : "");
            var coll = (entry && entry.coll) || (extra && extra.coll) || it.usage;
            html += '<button class="vocab-item" type="button" data-vocab-jump="' + it.para + ':' + it.sent + '" lang="' + a.lang + '">' +
              '<span class="vocab-term">' + esc(it.term) + '</span>' + (it.learned ? '<span class="learned">学过</span>' : '') +
              (phon ? '<span class="vocab-phon">' + esc(phon) + '</span>' : '') +
              '<span class="vocab-zh">' + esc(it.meaning) + '</span>' +
              (coll ? '<span class="vocab-sub"><b>常用搭配：</b>' + esc(coll) + '</span>' : '') +
              rootTags(it) +
              '<span class="vocab-loc">' + loc(it) + '</span></button>';
          });
        } else {
          html += '<p class="vocab-empty">本篇没有单独的生词条目。</p>';
        }
        html += '</div>';
        html += '<div class="vocab-group"><h3>词组 <span class="vocab-count">（' + v.phrases.length + ' 个）</span></h3>';
        if (v.phrases.length) {
          v.phrases.forEach(function (it) {
            html += '<button class="vocab-item" type="button" data-vocab-jump="' + it.para + ':' + it.sent + '" lang="' + a.lang + '">' +
              '<span class="vocab-term">' + esc(it.term) + '</span>' + (it.learned ? '<span class="learned">学过</span>' : '') +
              '<span class="vocab-zh">' + esc(it.meaning) + '</span>' +
              (it.usage ? '<span class="vocab-sub"><b>在本句中的用法：</b>' + esc(it.usage) + '</span>' : '') +
              rootTags(it) +
              '<span class="vocab-loc">' + loc(it) + '</span></button>';
          });
        } else {
          html += '<p class="vocab-empty">本篇没有单独的词组条目。</p>';
        }
        html += '</div></div></section>';
        return html;
      }
      function jumpToSentBlock(pi, si) {
        function go() {
          var el = document.getElementById("sentblock-" + pi + "-" + si);
          if (!el) return;
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("jump-highlight");
          setTimeout(function () { el.classList.remove("jump-highlight"); }, 2600);
        }
        if (state.mode !== "study") {
          state.mode = "study";
          renderReader();
          setTimeout(go, 90);
        } else {
          go();
        }
      }


      /* ================= 原句标记：重点词组渐变底色 · 专名虚线下划线 =================
         词组标记用每句已有的重点词块数据在原句中匹配（含大小写/标点/词形变化处理）；
         专名标记用逐句审定的专名数据（人名/地名/机构名，含德语按实际专名判定、日/韩/俄逐句判定）。
         只用于逐句精读视图的原句；原文阅读视图不加标记。 */
      var MarkHL = (function () {
        var PROPER = {"aj-f16-hormuz":{"0-0":["United States","F-16","Strait of Hormuz","Oman"],"0-1":["Wall Street Journal","Wall Street"],"0-2":["US Air Force","US","Air Force"],"0-3":["US","Central Command"],"0-4":["Donald Trump"],"1-0":["Saronic","Corsair","Oman"],"1-1":["US","American"],"1-2":["New York Times","New York"],"1-3":["Corsair","US","Saronic"],"2-0":["Iran","F-16","Central Command"],"2-1":["Iran","Khatam","US"],"2-2":["United States","F-15E","Iran"],"3-0":["Strait of Hormuz"],"3-3":["Air Force"]},"it-inverno-neve":{"0-0":["Italia"],"1-2":["ECMWF"],"1-3":["Lazio","Campania","Calabria"],"2-1":["Mare del Nord","Mediterraneo"],"2-2":["Mediterraneo","Tirreno"],"2-3":["Italia"],"3-1":["Alpi"],"3-4":["Mediterraneo"]},"de-bahn-schnee":{"0-0":["Süddeutschland"],"0-1":["München"],"0-3":["Deutsche Bahn"]},"ko-bi-nalsi":{"0-0":["기상청"],"3-3":["기상청"]},"ja-jishin":{"0-0":["石川県","能登半島","能登"],"0-1":["輪島市","珠洲市"],"2-2":["輪島市"],"4-0":["能登"]},"ap-sarov-explosion":{"0-0":["Russia","Sarov"],"0-3":["Emergency Situations Ministry"],"1-0":["All-Russian Scientific Research Institute of Experimental Physics","Russian","Moscow"],"1-1":["Sarov","Russia","Nizhny Novgorod"],"1-2":["Sarov","Soviet","Cold War","Arzamas-16"],"1-3":["Andrei Sakharov","Soviet","Nobel Peace Prize"],"2-0":["International Atomic Energy Agency","Russian"],"2-1":["Rosatom","Alexei Likhachev"],"2-2":["Sarov","Arkhangelsk"],"3-0":["Russia"],"3-3":["Sarov"]},"es-elecciones-espana":{"0-0":["España"],"0-1":["Partido Popular","Alberto Núñez Feijóo","Feijóo"],"0-2":["Partido Socialista","Pedro Sánchez","Sánchez"],"0-3":["Vox","Santiago Abascal","Abascal"],"1-0":["Congreso","Feijóo","Vox"],"1-1":["España"],"1-3":["Feijóo","PP"],"2-0":["Sánchez"],"2-2":["Sánchez"],"3-0":["España"],"3-1":["Feijóo"],"3-2":["Ceuta","Marruecos","Policía Nacional"],"3-4":["Sánchez"],"3-5":["Vox","Sánchez"]},"it-ocse-economia":{"0-0":["OCSE","Italia"],"1-1":["PNRR"],"1-2":["OCSE"],"2-0":["Italia"],"2-3":["OCSE","Stefano Scarpetta","Scarpetta"],"3-0":["Scarpetta"],"3-1":["Italia"]},"ja-tenki-ame":{"0-0":["気象庁","北海道"],"0-2":["札幌市"],"0-3":["気象庁"],"1-0":["JR北海道","北海道"],"1-3":["北海道"],"3-0":["気象庁"]},"es-inmigrantes-espana":{"0-0":["Partido Popular","Vox"],"1-1":["Abascal","España"],"1-2":["España","Vox"],"1-3":["Feijóo"],"2-0":["Constitución"],"2-1":["Feijóo"],"2-2":["PP"],"2-4":["Vox"],"3-0":["Sánchez"],"3-3":["José María Aznar","PP"],"3-4":["España"]},"scmp-lagarde-wef":{"0-0":["World Economic Forum","European Central Bank","Christine Lagarde","Lagarde"],"0-1":["Davos"],"0-2":["Lagarde","ECB","Ethics Committee","Governing Council"],"0-3":["ECB"],"1-0":["Lagarde","French","International Monetary Fund"],"1-1":["Klaus Schwab","Schwab"],"1-2":["Schwab"],"2-0":["Lagarde"],"2-1":["WEF"],"2-2":["Lagarde","Baker McKenzie"],"2-3":["IMF"],"3-0":["Davos"],"3-1":["Davos","Washington","Beijing"],"3-2":["Lagarde"],"3-3":["Davos","Swiss"]},"es-cirugia-idiomas":{"0-0":["Camille Begin","Toronto"],"2-1":["Anna Piasecki","Universidad del Oeste de Inglaterra"],"3-3":["Barcelona","Gloria Villalba Martínez"]},"bbc-wallstreet":{"0-0":["US","Nasdaq"],"0-2":["NYSE","Lynn Martin","BBC"],"1-1":["US"],"2-0":["Nasdaq","Intercontinental Exchange","NYSE Arca","NYSE","Cboe EDGX","MEMX","24X"],"2-1":["Chuck Mack","Nasdaq","American"],"2-2":["US"],"2-3":["Robinhood","Charles Schwab","Schwab"],"2-4":["US"],"2-5":["Russ Mould","AJ Bell"],"3-0":["Wall Street"],"3-3":["Asian","US"]},"it-inflazione-euro":{"1-2":["Eurostat"],"2-0":["Italia"]},"de-solar-rekord":{"0-0":["Deutschland"],"2-2":["Deutschland"],"3-3":["Sonne"]},"es-ines-santos":{"0-0":["ONU","Acnur","Inés Santos","Inés","Santos","Premio Nansen","Américas"],"0-1":["Santos","Ecuador","Colombia","Venezuela"],"0-2":["Isla Trinitaria","Guayaquil"],"0-3":["Inés"],"1-3":["Inés"],"2-1":["Inés"],"2-2":["Nia Kali"],"3-0":["Allison","Inés"],"3-1":["Nia Kali"],"3-3":["Inés"]},"it-inapp-salari":{"0-0":["Inapp","Roma"],"0-2":["Istat","Inps","Inapp","Unioncamere"],"0-3":["Italia"],"3-2":["Mezzogiorno"]},"ko-robot-cafe":{"0-0":["서울"],"2-3":["서울"]},"it-pompei-guardaroba":{"0-0":["Pompei"],"0-1":["Vesuvio"],"2-2":["Romani"],"3-0":["Cornelius Maxium"],"3-2":["Pompei","Gabriel Zuchtriegel"]},"ko-gosok-yeolcha":{"0-0":["KTX-청룡","청룡"],"0-3":["서울","부산"],"1-0":["청룡"],"3-0":["서울","부산"],"3-1":["코레일"]},"bbc-billionaires":{"0-1":["Swiss","UBS"],"0-3":["Oxfam"],"1-1":["US","China"],"1-2":["Europe","Germany","Switzerland","UK"],"1-3":["UK"],"2-0":["UBS"],"2-1":["Elon Musk","SpaceX"],"2-2":["Amazon","Jeff Bezos","Larry Page","Sergey Brin","Meta","Mark Zuckerberg"],"2-3":["China"],"3-1":["UBS"]},"es-delfines-escocia":{"0-0":["Escocia"],"0-3":["Hébridas"],"1-1":["Hébridas","Escocia"],"2-3":["Escocia"]},"de-weihnachtsmarkt":{"0-0":["Deutschland"],"0-3":["Nürnberg","Dresden","Köln"],"1-2":["Deutschland"],"2-2":["Nikolaus"]},"fr-flotte-fantome":{"0-0":["Ukraine","Russie"],"0-1":["Moscou"],"0-2":["Russie"],"1-0":["Européens","Ukraine"],"1-1":["Kremlin"],"1-2":["Moscou","Européens","Ukraine"],"1-3":["Russes","Européens","Russie"],"3-0":["Russie"],"3-1":["Chine"]},"bbc-solar-rail":{"0-1":["Swiss","Sun-Ways"],"0-2":["Yasmin Morgan-Griffiths","Swiss","Buttes"],"1-0":["Buttes"],"2-2":["Switzerland"],"2-3":["France","SNCF"],"3-3":["Sun-Ways","Switzerland"]},"fr-hommage-trappes":{"0-0":["Trappes","La Verrière"],"0-1":["Invalides","Paris"],"0-2":["Pengo Bossio Wangi"],"2-2":["République"],"3-0":["France"],"3-2":["Pengo Bossio Wangi"]},"fr-oryx-arabie":{"0-0":["RFI"],"1-4":["Qatar"]},"tc-nvidia-hearing":{"0-0":["Nvidia","Jensen Huang","Huang"],"0-1":["Senate Banking Committee","Nvidia","China"],"0-2":["Huang","Tim Scott","Scott"],"0-3":["Scott","Huang"],"0-4":["Huang"],"1-0":["Huang","Nvidia"],"1-1":["Megaspeed","Nvidia","China","US"],"1-2":["Nvidia","Megaspeed"],"1-3":["Bloomberg","Nvidia Blackwell","Nvidia","Chinese","Megaspeed"],"2-0":["Pete Ricketts"],"2-1":["Huang","Nvidia"],"2-2":["Nvidia","US","China"],"3-0":["Washington","China"]},"reuters-el-nino":{"0-0":["El Niño","World Meteorological Organization"],"0-1":["UN","El Niño"],"0-3":["Pacific"],"0-4":["Pacific"],"1-0":["WMO","Celeste Saulo"],"1-1":["El Niño"],"1-3":["South America","Peru","Ecuador","Fiji","Colombia"],"2-0":["El Niño","UN","António Guterres"],"2-1":["East Africa","Africa","Central America","Caribbean","Amazon Basin","Amazon"],"2-2":["WMO","El Niño"],"2-3":["Australia","Southeast Asia"],"3-2":["El Niño"]},"it-gene-malaria":{"0-0":["Italia"],"0-1":["CNR","Sassari"],"0-2":["Nature"],"1-1":["SardiNIA","Ogliastra"],"3-0":["Francesco Cucca"],"3-1":["Sardegna"]},"es-venezolanos-regreso":{"0-0":["Venezuela"],"0-1":["Organización Internacional para las Migraciones","OIM"],"0-2":["OIM","Amy Pope","Pope","Venezuela","Delcy Rodríguez"],"1-0":["OIM"],"2-0":["OIM","Venezuela"],"2-3":["Reuters"],"3-0":["OIM"],"3-3":["Pope","La Guaira","OIM"]},"it-istat-lavoro":{"0-0":["Istat"],"0-1":["Italia"],"1-2":["Europa"]},"ko-dal-tamsa":{"0-0":["한국","다누리"],"0-1":["다누리"],"1-0":["다누리"],"3-0":["한국"],"3-1":["다누리"],"3-2":["다누리"],"3-3":["다누리","한국"]},"de-eauto-verkauf":{"0-0":["Deutschland"]},"es-ratas-minas":{"0-1":["Bart Weetjens","Weetjens"],"0-2":["Weetjens","Goldie"],"1-0":["Weetjens"],"1-1":["Diana","Angola"],"1-2":["Edimburgo"],"1-4":["Weetjens"],"3-0":["Bélgica","Tanzania","APOPO"],"3-1":["APOPO","Mozambique"],"3-2":["Mozambique"],"3-3":["Magawa","Camboya"],"3-4":["Magawa"],"3-5":["APOPO"]},"fr-gaza-inondations":{"0-0":["Gaza"]},"it-azzurrini-belgio":{"0-0":["Belgio","Mondiale","Qatar"],"0-1":["Doha"],"0-2":["Italia"],"0-3":["Azzurrini","Europa"],"1-0":["Azzurrini","Federico Croci","Croci"],"1-1":["Croci","Fiorentina"],"1-2":["Giampaolo Bonifazi","Bonifazi"],"1-3":["Bonifazi","Roma"],"2-0":["Belgio"],"2-1":["Italia"],"2-2":["Corigliano"],"2-3":["Corigliano"],"3-0":["Azzurrini","Brasile"],"3-1":["Brasile","Marocco"],"3-2":["Daniele Franceschini"],"3-3":["Italia"],"3-4":["Azzurrini","Belgio"]},"ja-ev-car":{"1-1":["徳島市"]},"de-wolf-wald":{"0-0":["Deutschland"],"0-3":["Brandenburg","Sachsen"],"1-0":["Deutschland"],"3-2":["Deutschland"]},"bbc-reading-pleasure":{"0-2":["Lucy Powell","Powell"],"0-3":["Powell"],"1-0":["Sue Wallman"],"2-0":["BBC"],"2-1":["England"],"2-2":["England"],"2-3":["English"]},"ja-kenko":{"0-2":["厚生労働省"]},"fr-armure-chine":{"0-0":["Chine"],"0-1":["Xi'an"],"0-2":["Qin Shi Huang"],"0-3":["Qin Shi Huang"],"3-2":["Xi'an"],"3-3":["Chine"]},"fr-marchand-natation":{"0-0":["Pékin"],"0-1":["Léon Marchand","Marchand"],"1-0":["Américains","Luca Urlando","Ilya Kharun"],"1-2":["Léon Marchand","Marchand"],"2-1":["Luca Urlando"],"2-3":["France Télévisions","France"],"3-1":["Marchand"],"3-3":["Pékin"]},"cnn-buffett-obituary":{"0-0":["Warren Buffett","Warren","Buffett","Omaha"],"0-1":["Berkshire Hathaway","Berkshire"],"0-2":["Berkshire","Buffett"],"0-3":["Warren","Greg Abel","Abel","Berkshire","Buffett"],"1-0":["Buffett","Howard"],"1-1":["Buffett"],"1-2":["Berkshire"],"1-3":["Abel","Berkshire","Buffett"],"2-0":["Omaha"],"2-1":["Giving Pledge","Bill Gates","Melinda French Gates","French"],"2-2":["Berkshire","GEICO","Burlington Northern Santa Fe","Dairy Queen"],"3-0":["Berkshire"],"3-1":["Omaha","Berkshire","Woodstock"],"3-2":["Buffett","Abel"],"3-3":["Omaha","Buffett"]},"aj-kim-state-visit":{"0-0":["North Korean","Korean","Kim Jong Un","Kim","Beijing","China","Kim Il Sung"],"0-1":["Kim","Ri Sol Ju","Kim Yo Jong"],"0-2":["Xi Jinping"],"0-3":["North Korea-China Friendship","North Korea","China","Korean","Chinese","Korean Central News Agency"],"0-4":["Kim","Beijing","Pyongyang","North Korean","Korean"],"1-1":["China","Kim"],"2-0":["Kim","China","Chinese","Pyongyang"],"2-1":["Kim","Beijing","North Korean","Korean"],"2-2":["Pyongyang","Beijing","China","North Korea"],"3-0":["Pyongyang","Moscow"],"3-1":["Beijing","Korean","Washington"],"3-2":["Chinese"],"3-3":["Kim","Beijing"]},"es-puente-pumas":{"0-0":["California"],"0-1":["Wallis Annenberg","Los Ángeles"],"1-0":["Santa Mónica"],"1-1":["Pacífico"],"2-0":["P-22"],"2-1":["P-22","Griffith Park","Los Ángeles"],"2-2":["P-22"],"2-3":["Wallis Annenberg"]},"it-robot-umanoidi":{"0-0":["Generative Bionics","Genova"],"1-0":["Daniele Pucci"],"1-3":["Genova"],"2-0":["Physical AI Data Factory"],"3-2":["Daniele Pucci"],"3-3":["Las Vegas"]},"it-lumio-luna":{"0-0":["Luna"],"0-1":["LUMIO","Agenzia Spaziale Europea"],"0-2":["Politecnico di Milano","Politecnico","Milano","DART"],"1-1":["Luna"],"1-2":["LUMIO-Cam","LUMIO"],"2-0":["GSTP","Agenzia Spaziale Europea"],"2-2":["Norvegia","Regno Unito","Svezia"],"2-3":["Argotec","Leonardo"],"3-2":["LUMIO","Politecnico","Francesco Topputo","Topputo"]},"es-gaia-datos":{"0-0":["Agencia Espacial Europea","Gaia"],"0-4":["Gaia"],"1-1":["Tierra"],"3-0":["Gaia"],"3-3":["Gaia","Tierra"]},"it-etna-aeroporto":{"0-1":["Nello Musumeci","Musumeci"],"0-2":["Musumeci","Catania","Etna"],"1-0":["Etna"],"3-1":["Vincenzo Bellini","Mezzogiorno"],"3-4":["Etna"]},"de-mieten-staedte":{"0-1":["München"]},"es-fotografa-oceanos":{"0-0":["Cristina Mittermeier","Mittermeier","Tierra"],"0-1":["ONU","Naciones Unidas"],"0-2":["Mittermeier"],"1-0":["Liga Internacional de Fotógrafos de Conservación"],"1-1":["Paul Nicklen","SeaLegacy"],"1-2":["Mittermeier"],"2-0":["Cristina Mittermeier","Mittermeier","Ciudad de México","Cuernavaca","Morelos"],"2-2":["National Geographic","TIME"],"2-3":["Instagram"],"3-0":["PNUMA"],"3-1":["Seychelles","Liga Mundial de Surf","Asha de Vos","Sri Lanka"],"3-4":["ONU"]},"fr-senegal-migration":{"0-0":["Sénégal"],"0-3":["Canaries","Espagne","Europe"],"1-0":["Sénégal","Bargny"],"1-2":["Bargny"],"2-0":["Africains","Europe"],"3-0":["Sénégal","Canaries"]},"fr-carpentier-coeur":{"0-0":["Alain Carpentier"],"1-1":["Paris"],"1-3":["France"],"3-0":["Alain Carpentier"],"3-3":["France"]},"ko-panda":{"0-0":["루이바오","후이바오","용인","에버랜드"],"0-1":["아이바오","러바오"],"2-0":["푸바오","중국"],"2-1":["푸바오"],"2-2":["푸바오","한국"],"2-3":["푸바오","중국"]},"ja-panda":{"0-0":["日本"]},"ko-jijin-yeonseup":{"2-1":["한국","경주","포항"]},"de-mond-esa":{"0-0":["ESA","Mond"],"0-1":["Mond"],"0-3":["Mond"],"1-1":["Mond"],"1-2":["Südpol"],"2-0":["ESA"],"2-1":["Erde"]},"it-argonaut-lander":{"0-0":["Europa","Luna"],"0-1":["Argonaut"],"0-3":["Luna"],"1-1":["Thales Alenia Space","Italia"],"2-0":["Argonaut"],"2-1":["Ariane"],"3-1":["Roma"],"3-3":["Argonaut"]},"es-palabra-ano":{"0-0":["Slopaganda","Universidad de Oxford","Oxford"],"0-3":["Oxford"],"1-0":["Slopaganda"],"2-0":["Oxford Languages","Oxford","Casper Grathwohl","Grathwohl"],"2-3":["Grathwohl"],"3-0":["Slopaganda"],"3-4":["Diccionario de Cambridge","Cambridge"]},"fr-estonie-frontiere":{"0-0":["Estonie","Russie"],"0-3":["Estonie","Russie"],"1-0":["Estonie","Europe"],"1-2":["Ukraine","Moscou"],"2-0":["Russie"],"3-0":["Narva"]},"it-azzurre-finlandia":{"0-0":["Italia","Finlandia"],"0-1":["Bolt Arena","Helsinki"],"0-2":["Finlandia"],"0-3":["Azzurre"],"1-0":["Lucia Di Guglielmo","Di Guglielmo"],"1-1":["Di Guglielmo"],"1-2":["Andrea Soncin"],"1-3":["Azzurre"],"2-0":["Iacovone","Taranto"],"2-1":["Azzurre","Mondiale"],"2-2":["Helsinki"],"2-3":["Italia","Bielorussia"],"3-0":["Coppa del Mondo","Brasile"],"3-2":["Italia","Mondiale"],"3-3":["Taranto"],"3-4":["Azzurre"]},"fr-voitures-electriques":{"0-0":["France","PFA"],"0-1":["France"],"0-2":["France"],"2-0":["Marie-Laure Nivot","AAA DATA"],"2-2":["Tesla Model Y","Renault 5","Renault","Renault Twingo IV","Peugeot"],"3-0":["Français"]},"de-studenten-ausland":{"0-2":["Indien","China","Türkei"],"0-3":["Deutsch"],"1-2":["Englisch"],"2-0":["Deutschland"]},"fr-sida-angola":{"0-1":["Angola"],"2-1":["Angola"],"3-0":["Angola"]},"ien-rubiks-robot":{"0-0":["Japan","Mitsubishi Electric","Mitsubishi","Guinness World Records"],"0-1":["Purdue University","Purdue","United States"],"0-3":["Mitsubishi Electric","Mitsubishi","Guinness World Records"],"1-2":["MELSEC MX Controller"],"2-0":["Mitsubishi","Purdue"],"2-2":["Geng Xuanyi","China"],"2-3":["Shigeo Amigasaya","Mitsubishi Electric","Mitsubishi","Nagoya Works"],"3-3":["Guinness World Records"]},"de-export-wirtschaft":{"1-0":["USA","Asien"],"1-1":["Deutschland"],"2-1":["Deutschland"],"2-2":["Asien"]},"fr-sarkozy-prison":{"0-0":["Nicolas Sarkozy"],"0-1":["Libye"],"0-2":["Nicolas Sarkozy"],"0-3":["Nicolas Sarkozy","République"],"0-4":["Libye"],"2-1":["France"],"3-0":["Nicolas Sarkozy"],"3-1":["Libye"],"3-2":["Libye","Mouammar Kadhafi"]},"fr-espagne-sanchez":{"0-0":["Pedro Sánchez"],"1-2":["Pedro Sánchez","PSOE"],"2-0":["Espagne"],"2-3":["Espagnols"],"3-0":["Pedro Sánchez","Espagnols"],"3-3":["Felipe VI"]},"es-autos-pequenos":{"0-0":["Selena Buse","Selena"],"0-1":["Citroën Ami"],"0-2":["Selena"],"1-0":["Francia"],"1-2":["Italia","Alemania","España"],"2-1":["Francia"],"2-2":["Europa"],"2-3":["Citroën Ami"],"3-0":["Marie-Laure Nivot"],"3-3":["Francia"],"3-4":["Aixam","Francia"]},"ja-sakura":{"0-0":["京都"],"2-0":["地球"],"2-2":["京都"],"2-3":["京都"],"3-2":["気象庁"]},"ko-gimjang":{"0-0":["한국"],"0-2":["유네스코"],"0-3":["한국"]},"ja-marason":{"0-0":["箱根駅伝","箱根"],"0-1":["東京","箱根"],"1-0":["箱根"],"1-2":["箱根"],"3-3":["箱根"]},"es-marquez-retiro":{"0-0":["Marc Márquez","Márquez","MotoGP"],"0-1":["Valencia"],"0-2":["Gran Premio de Valencia","Valencia","Circuito Ricardo Tormo"],"0-3":["Márquez"],"0-4":["Giacomo Agostini"],"1-1":["Márquez"],"1-3":["Ducati","Gran Premio de Valencia","Valencia"],"2-0":["Márquez","Ducati"],"2-3":["Gran Premio de Japón","Álex"],"3-0":["Márquez","MotoGP","Honda","Ducati"],"3-2":["Ducati"],"3-3":["Valencia"]},"de-alpen-winter":{"0-0":["Alpen"],"1-2":["Deutschland"],"2-0":["Bergwacht"],"2-2":["Bergwacht"]},"fr-france-economie":{"3-3":["Banque de France","France"]},"ja-robot-cafe":{"0-0":["東京","日本橋","日本"]},"ko-maraton":{"0-0":["서울마라톤","서울","아시아"],"0-1":["광화문","한강"]},"ja-shinkansen":{"0-0":["JR東日本","日本","東北新幹線","東北","E10系"],"0-1":["E5系"],"1-2":["東日本大震災","日本"],"3-1":["東北"]},"ko-gyoryu":{"0-0":["한국","일본"],"1-0":["한국","일본"],"1-1":["일본"],"2-0":["일본"],"2-1":["한국","일본"],"2-2":["한국","일본"]},"fr-thanksgiving-prix":{"0-0":["Américains","Thanksgiving"],"0-3":["Amérindiens"]},"bbc-cancer-drugs":{"0-1":["University of Cambridge","Cambridge"],"0-3":["Serena Nik-Zainal"],"1-1":["Cambridge","Early Cancer Institute"],"1-2":["UK","Genomes Project","Netherlands","Hartwig Medical Foundation"],"1-3":["US Food and Drug Administration","US"],"2-2":["NHS"]},"it-unicorn-colon":{"0-2":["UNICORN"],"0-3":["Nature Medicine","Nature"],"1-0":["Milano"],"2-3":["Filippo Pietrantonio"]},"ja-umi":{"0-0":["沖縄"],"1-0":["沖縄"],"1-1":["気象庁"]},"ja-tsuki":{"0-0":["日本","SLIM"],"0-1":["SLIM"],"0-3":["日本"],"3-0":["日本","インド"],"3-2":["地球"],"3-3":["日本"]},"it-pompei-cucina":{"0-0":["Pompei"],"0-1":["Casa della Regina Carolina"],"0-3":["Vesuvio"],"3-1":["Pompei"],"3-3":["Romani"]},"es-dormir-genes":{"0-0":["Aimee Pugh Bernard","Bernard"],"0-4":["Bernard"],"1-1":["Bernard"],"1-3":["FNSS"],"2-0":["FNSS"]},"bbc-bluefin-tuna":{"0-0":["British","UK"],"0-1":["WWF"],"0-2":["Living Planet Report"],"0-3":["Mike Barrett","WWF-UK","WWF","UK","BBC"],"1-0":["UK"],"2-0":["Zoological Society of London","London","WWF"],"2-3":["British"],"3-1":["Atlantic","Tokyo"]},"bbc-bayeux-tapestry":{"0-0":["British Museum","British","Bayeux Tapestry"],"0-1":["London"],"0-4":["Nicholas Cullinan","Cullinan","BBC"],"1-1":["Cullinan"],"2-1":["London"],"2-2":["Bayeux Tapestry","Norman","England","Battle of Hastings","Anglo-Saxon","Britain"],"3-0":["France","Britain"],"3-3":["Cullinan"]},"es-pinguino-nuevo":{"0-0":["Kerguelen","Índico"],"0-1":["Pygoscelis"],"1-4":["Kerguelen"],"2-2":["Frente Polar Antártico"],"3-0":["Communications Biology"],"3-2":["Daly Noll"],"3-3":["Rauri Bowie","Universidad de California en Berkeley","California","Berkeley"]},"bbc-roman-telescope":{"0-0":["Nasa","Florida"],"0-1":["Nasa"],"1-0":["Roman","Earth"],"1-1":["BBC","Moon","Earth"],"1-2":["Roman"],"1-3":["Roman"],"2-1":["Donald Trump"],"2-3":["Nancy Grace Roman","Roman","Nasa","Hubble Space Telescope","Hubble"],"3-0":["Roman","Hubble"],"3-1":["Hubble"],"3-2":["Roman"]},"ru-pogoda-sneg":{"0-0":["Гидрометцентра","Москву"],"1-0":["Москвы"],"3-2":["Москву"]},"ru-metro-poezd":{"0-0":["Замоскворецкой","Москва-2024","Москва"],"2-1":["Подмосковье"]},"ru-robot-cafe":{"0-0":["Казани"],"3-1":["Москвы","Санкт-Петербурга"]},"ru-elektromobili":{"0-0":["Автостат","России"],"3-0":["России"]},"ru-luna-stanciya":{"0-0":["России","Китая","Луне"],"0-1":["Луне","Луна-26","Луна","Луна-27"],"1-2":["Луны"],"1-3":["Землёй"],"2-3":["Луне"],"3-3":["Луну"]},"ru-panda-zoopark":{"0-0":["Московском","Катюша"],"0-1":["России"],"0-2":["Жуи","Диндин","Москву","Китая"],"0-3":["Китай","России"],"1-0":["Катюша"],"1-3":["Катюша"],"2-0":["Катюши"],"2-2":["Катюша"],"3-0":["Катюшу"],"3-3":["Катюша"]},"ru-shkolnye-obedy":{"0-0":["России"]},"ru-biblioteka-knigi":{"0-0":["России"]},"ru-marafon":{"0-0":["Москве"],"0-2":["Кремля","Москвы"]},"ru-ceny-produkty":{"0-0":["Росстата","России"]},"ru-volontery-reka":{"0-0":["России","Вода России"]},"ru-vrachi-zdorovie":{"0-0":["России"],"0-2":["Москве"]},"ru-fermery-urozhai":{"0-0":["России"],"3-1":["России"]},"ru-studenty-obmen":{"0-1":["Китая","Индии","Африки","Латинской Америки"],"3-0":["России"]},"ru-novyj-god":{"0-0":["Новый год","России"],"0-2":["Красной площади","Красной"],"1-0":["Деда Мороза"],"1-1":["Владивостока","Калининграда"],"1-2":["Деда Мороза"],"1-3":["Дед Мороз"],"2-0":["России","Новый год","Рождество"],"3-0":["Спасской","Кремля"]}};
        const ARTICLES_SET = {
          en: ['the', 'a', 'an'],
          fr: ['le', 'la', 'les', 'un', 'une', 'des', 'du', 'l', 'au', 'aux'],
          es: ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'del', 'al'],
          it: ['il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', 'del', 'dello', 'della', 'dei', 'degli', 'delle', 'nel', 'nello', 'nella', 'sul', 'sullo', 'sulla', 'al', 'allo', 'alla'],
          de: ['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines', 'am', 'im', 'ins', 'ans', 'zum', 'zur', 'beim', 'vom'],
          ru: [], ko: [], ja: []
        };
        const CLITICS = { fr: ['l', 'd', 'j', 'n', 's', 'qu', 'c', 'm', 't'], it: ['l'], es: [], en: [], de: [], ru: [], ko: [], ja: [] };
        // extra irregular equivalences (matcher-only): form -> lemma
        const EXTRA_IRREG = {
          en: { resold: 'resell', is: 'be', are: 'be', am: 'be', spent: 'spend', shot: 'shoot', slept: 'sleep', kept2: 'keep', dealt: 'deal', meant: 'mean', learnt: 'learn', burned: 'burn', dreamt: 'dream', wore2: 'wear', swore: 'swear', tore: 'tear', bore: 'bear', hid: 'hide', bit: 'bite', shook: 'shake', sank: 'sink', drank: 'drink', sang: 'sing', swam: 'swim', blew: 'blow', drew: 'draw', flew: 'fly', threw: 'throw', caught: 'catch', taught: 'teach', fought: 'fight', sought: 'seek', fed: 'feed', fled: 'flee', heard: 'hear', held2: 'hold', laid: 'lay', lain: 'lie', lay: 'lie', lied: 'lie', lit: 'light', rang: 'ring', rung: 'ring', shone: 'shine', shrank: 'shrink', spun: 'spin', stole: 'steal', stuck: 'stick', stung: 'sting', struck: 'strike', swung: 'swing', understood: 'understand', woke: 'wake', woken: 'wake', withdrew: 'withdraw', bound: 'bind', dug: 'dig', hung: 'hang', lent: 'lend', rent: 'rend', slid: 'slide', split2: 'split', spread2: 'spread', wound: 'wind' },
          de: { wurden: 'werden', wurde: 'werden', ist: 'sein', sind: 'sein', behoben: 'beheben', ausgestorben: 'aussterben', darf: 'durfen', gingen: 'gehen', hohen: 'hoch', hohe: 'hoch', hoher: 'hoch', hohem: 'hoch', hohes: 'hoch', hoehere: 'hoch', bat: 'bitten', will: 'wollen', wird: 'werden', kamen: 'kommen', hilft: 'helfen', gab: 'geben', gibt: 'geben', ging: 'gehen', kam: 'kommen', war: 'sein', waren: 'sein', nahm: 'nehmen', sah: 'sehen', stand: 'stehen', lag: 'liegen', lief: 'laufen', fuhr: 'fahren', flog: 'fliegen', trug: 'tragen', hielt: 'halten', begann: 'beginnen', bekam: 'bekommen', verstand: 'verstehen', schlug: 'schlagen', zog: 'ziehen', stieg: 'steigen', sank: 'sinken', wuchs: 'wachsen', verlor: 'verlieren', fand: 'finden', las: 'lesen', schrieb: 'schreiben', sprach: 'sprechen', traf: 'treffen', warf: 'werfen', blieb: 'bleiben', hiess: 'heissen', liess: 'lassen', fiel: 'fallen', fielen: 'fallen', sass: 'sitzen', ass: 'essen', trank: 'trinken', schlief: 'schlafen', stiess: 'stossen', schwamm: 'schwimmen', sang: 'singen', sprang: 'springen', gewann: 'gewinnen', half: 'helfen', starb: 'sterben', brach: 'brechen', lud: 'laden', betrug: 'betragen', entschied: 'entscheiden', verglich: 'vergleichen', empfahl: 'empfehlen', riet: 'raten', schrie: 'schreien', schwieg: 'schweigen', stritt: 'streiten', log: 'luegen', betrog: 'betruegen', fror: 'frieren', roch: 'riechen', schob: 'schieben', schnitt: 'schneiden', biss: 'beissen', griff: 'greifen', pfiff: 'pfeifen', ritt: 'reiten', strich: 'streichen', wich: 'weichen', band: 'binden', verschwand: 'verschwinden', zwang: 'zwingen' },
          es: { impuso: 'imponerse', impuso2: 'imponer', tuve: 'tener', muerto: 'morir', muere: 'morir', advirtio: 'advertir', obtuvo: 'obtener', consiguio: 'conseguir', impidio: 'impedir', surgio: 'surgir', convirtio: 'convertir', volvio: 'volver', pidio: 'pedir', sufrio: 'sufrir', tuvo: 'tener', hizo: 'hacer', puso: 'poner', dijo: 'decir', vino: 'venir', pudo: 'poder', quiso: 'querer', supo: 'saber', estuvo: 'estar', dio: 'dar', vio: 'ver', fue: 'ser', fueron: 'ser', produjo: 'producir', condujo: 'conducir', tradujo: 'traducir', trajo: 'traer', durmio: 'dormir', murio: 'morir', sintio: 'sentir', siguio: 'seguir', eligio: 'elegir', repitio: 'repetir', vistio: 'vestir', mintio: 'mentir', hirvio: 'hervir', frito: 'freir' },
          fr: { meurent: 'mourir', meurt: 'mourir', mourut: 'mourir', doivent: 'devoir', doit: 'devoir', devrai: 'devoir', pouvait: 'pouvoir', peuvent: 'pouvoir', peut: 'pouvoir', voulait: 'vouloir', veut: 'vouloir', veulent: 'vouloir', aille: 'aller', aillent: 'aller', va: 'aller', vont: 'aller', ira: 'aller', iront: 'aller', allez: 'aller', allons: 'aller', vient: 'venir', viennent: 'venir', craignent: 'craindre', craint: 'craindre', crains: 'craindre', font: 'faire', fais: 'faire', faites: 'faire', ferai: 'faire', fera: 'faire', feront: 'faire', prises: 'prendre', prend: 'prendre', prennent: 'prendre', a: 'avoir', ont: 'avoir', est: 'etre', sont: 'etre', fut: 'etre', ete: 'etre', fait: 'faire', dit: 'dire', mis: 'mettre', pris: 'prendre', vu: 'voir', pu: 'pouvoir', voulu: 'vouloir', su: 'savoir', venu: 'venir', devenu: 'devenir', tenu: 'tenir', ouvert: 'ouvrir', offert: 'offrir', ecrit: 'ecrire', lu: 'lire', recu: 'recevoir', repondu: 'repondre', connu: 'connaitre', cru: 'croire', bu: 'boire', conduit: 'conduire', produit: 'produire', traduit: 'traduire', permis: 'permettre', obtient: 'obtenir' },
          ru: {}, it: { terra: 'tenersi', terro: 'tenere', tengono: 'tenere', tiene: 'tenere', fanno: 'fare', fa: 'fare', fai: 'fare', fanno2: 'fare', vogliono: 'volere', vuole: 'volere', voglio: 'volere', prevarranno: 'prevalere', prevale: 'prevalere', scesa: 'scendere', sceso: 'scendere', rimasti: 'rimanere', rimasto: 'rimanere', rimasta: 'rimanere', potrebbero: 'potere', potrebbe: 'potere', possono: 'potere', puo: 'potere', diffuso: 'diffondere', diffusa: 'diffondere', avra: 'avere', saranno: 'essere', stato: 'essere', stata: 'essere', stati: 'essere', detto: 'dire', fatto: 'fare', dato: 'dare', andato: 'andare', venuto: 'venire', uscito: 'uscire', aperto: 'aprire', chiuso: 'chiudere', letto: 'leggere', scritto: 'scrivere', messo: 'mettere', preso: 'prendere', visto: 'vedere', chiesto: 'chiedere', risposto: 'rispondere', scelto: 'scegliere', corso: 'correre', vinto: 'vincere', perso: 'perdere', morto: 'morire', nato: 'nascere', cresciuto: 'crescere', diventato: 'diventare', riuscito: 'riuscire', potuto: 'potere', voluto: 'volere', dovuto: 'dovere', saputo: 'sapere', tenuto: 'tenere', ottenuto: 'ottenere' }, ko: {}, ja: {}
        };
        function commonPrefix(a, b) { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; }
        function stemRule(a, b) {
          const cp = commonPrefix(a, b), mn = Math.min(a.length, b.length);
          return (cp >= 4 && cp >= 0.6 * mn) || (cp >= 3 && cp >= 0.6 * mn && mn >= 4);
        }
        // Russian light stemmer
        function ruStem(w) {
          let s = w.replace(/ся$/, '').replace(/сь$/, '');
          const ends = ['иями', 'ями', 'ами', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'ом', 'ем', 'ой', 'ей', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ый', 'ий', 'ов', 'ев', 'ам', 'ям', 'ах', 'ях', 'ию', 'ией', 'ии', 'ией', 'ать', 'ять', 'еть', 'ить', 'ает', 'яет', 'еет', 'ит', 'ают', 'яют', 'еют', 'ут', 'ют', 'ешь', 'ешь', 'ет', 'ете', 'ем', 'у', 'ю', 'а', 'я', 'е', 'и', 'о', 'ы', 'й', 'ь', 'л', 'ла', 'ло', 'ли', 'ешь'];
          for (let k = 0; k < 3; k++) {
            let done = true;
            for (const e of ends) { if (s.length - e.length >= 3 && s.endsWith(e)) { if ((e === 'л' || e === 'ла' || e === 'ло' || e === 'ли') && s.length - e.length < 4) continue; if (e.length === 1 && s.length - 1 < 4) continue; s = s.slice(0, -e.length); done = false; break; } }
            if (done) break;
          }
          return s;
        }
        const RU_PAIRS = [['прийти', 'прид'], ['прийти', 'приш'], ['стать', 'стан'], ['лететь', 'лет'], ['лететь', 'полет'], ['смочь', 'смог'], ['прятать', 'пряч'], ['сон', 'сн'], ['сдаваться', 'сда'], ['угол', 'угл'], ['тихий', 'тиш'], ['конец', 'конц'], ['будущее', 'будущ'], ['оставаться', 'оста'], ['москва', 'москв'], ['россия', 'росси'], ['сыпать', 'сыпл'], ['вырасти', 'вырос'], ['искать', 'ищ'], ['пить', 'пь'], ['свой', 'сво'], ['печь', 'пек'], ['друг', 'друз'], ['есть', 'ест'], ['один', 'одн'], ['сегодня', 'сегодня']];
        function ruMatch(a, b) {
          if (a === b) return true;
          for (const pr of RU_PAIRS) {
            if ((a === pr[0] && b.indexOf(pr[1]) === 0) || (b === pr[0] && a.indexOf(pr[1]) === 0)) return true;
            const sa0 = ruStem(a), sb0 = ruStem(b);
            if ((sa0 === pr[0] && sb0.indexOf(pr[1]) === 0) || (sb0 === pr[0] && sa0.indexOf(pr[1]) === 0)) return true;
          }
          const sa = ruStem(a).replace(/ё/g, 'е'), sb = ruStem(b).replace(/ё/g, 'е');
          if (sa === sb) return true;
          if (sa.length >= 4 && sb.length >= 4 && (sa.indexOf(sb) >= 0 || sb.indexOf(sa) >= 0)) return true;
          if (sa.length >= 3 && sb.length >= 3 && (sa.indexOf(sb) === 0 || sb.indexOf(sa) === 0) && Math.max(sa.length, sb.length) <= 5) return true;
          const cp = commonPrefix(sa, sb);
          if (cp >= 4 && cp >= 0.6 * Math.min(sa.length, sb.length)) return true;
          // fleeting vowel: delete е/о in penultimate position
          const fl = w => w.length > 3 ? [w.slice(0, -2) + w.slice(-1)] : [];
          const va = [sa].concat(fl(sa)), vb = [sb].concat(fl(sb));
          for (const x of va) for (const y of vb) if (x === y) return true;
          return false;
        }
        // Korean candidate dictionary forms
        function hangulDecomp(ch) {
          if (!ch) return null;
          const code = ch.charCodeAt(0) - 0xAC00;
          if (code < 0 || code > 11171) return null;
          return { cho: Math.floor(code / 588), jung: Math.floor((code % 588) / 28), jong: code % 28 };
        }
        function hangulCompose(cho, jung, jong) { return String.fromCharCode(0xAC00 + (cho * 21 + jung) * 28 + jong); }
        function koStripJong(w, jongIdx) {
          if (!w) return w;
          const last = w[w.length - 1], d = hangulDecomp(last);
          if (!d || d.jong !== jongIdx) return w;
          return w.slice(0, -1) + hangulCompose(d.cho, d.jung, 0);
        }
        function koCandidates(w, depth) {
          const set = new Set([w]);
          if (!depth && w.length >= 3) {
            koCandidates(w.slice(0, -1), 1).forEach(v => set.add(v));
            if (w.length >= 4) koCandidates(w.slice(0, -2), 1).forEach(v => set.add(v));
          }
          tokenVariantSet(w, LANGS.ko.code).forEach(v => set.add(v));
          const add = x => { if (x && x.length >= 1) set.add(x); };
          let m;
          if ((m = w.match(/^(.*)(입니다|합니다|됩니다|습니다|ㅂ니다|니다)$/))) {
            let base = koStripJong(m[1], 17); // strip ㅂ jongseong
            add(base); add(base + '다'); add(base + '이다');
            // ㄹ-irregular verbs: 돕니다 -> 돌다 (stem regains ㄹ)
            if (base) {
              const dL = hangulDecomp(base[base.length - 1]);
              if (dL && dL.jong === 0) { const lb = base.slice(0, -1) + hangulCompose(dL.cho, dL.jung, 8); add(lb + '다'); add(lb); }
            }
            if (m[2] === '입니다') add(m[1] + '이다');
            if (m[2] === '합니다') add(m[1] + '하다');
            if (m[2] === '됩니다') add(m[1] + '되다');
          }
          if ((m = w.match(/^(.*)세요$/))) { add(m[1]); add(m[1] + '다'); }
          if ((m = w.match(/^(.*)요$/)) && w.length > 2) { add(m[1]); add(m[1] + '다'); }
          if ((m = w.match(/^(.*)(았|었|였)(다|습니다|어요)?$/))) { add(m[1] + '다'); add(m[1]); }
          // ㄹ jongseong (future/attributive): 그칠->그치다, 낼->내다, 열->열다 handled by prefix too
          const lstripped = koStripJong(w, 8);
          if (lstripped !== w) { add(lstripped + '다'); add(lstripped); }
          if (w.indexOf('해졌') >= 0) { add(w.replace(/해졌.*$/, '하다')); add(w.replace(/해졌.*$/, '해지다')); }
          if (w.indexOf('해지') >= 0) add(w.replace(/해지.*$/, '해지다'));
          if (/^(.*)하지$/.test(w)) add(w + '다');
          if ((m = w.match(/^(.*)(어서|아서|여서|고|며|면|지만|도록|려고|러|게|지|은|는|을|ㄴ|던)$/))) { add(m[1] + '다'); add(m[1]); const l2 = koStripJong(m[1], 8); if (l2 !== m[1]) add(l2 + '다'); const d0 = hangulDecomp(m[1][m[1].length - 1]); if (d0 && d0.jong === 0) { const bp = m[1].slice(0, -1) + hangulCompose(d0.cho, d0.jung, 17); add(bp + '다'); add(bp); const lp = m[1].slice(0, -1) + hangulCompose(d0.cho, d0.jung, 8); add(lp + '다'); add(lp); } }
          // syllable-level attributive endings: final ㄴ jongseong (다친->다치다, 깨끗해진->깨끗해지다)
          {
            const dN = hangulDecomp(w[w.length - 1]);
            if (dN && dN.jong === 4 && w.length >= 2) { const stem = koStripJong(w, 4); add(stem + '다'); add(stem); const dS = hangulDecomp(stem[stem.length - 1]); if (dS && dS.jong === 0) { add(stem.slice(0, -1) + hangulCompose(dS.cho, dS.jung, 8) + '다'); } }
            // plain present ㄴ다/는다: 한다->하다, 먹는다->먹다
            if (w.length >= 2 && w.endsWith('다')) { const pv = hangulDecomp(w[w.length - 2]); if (pv && pv.jong === 4) add(koStripJong(w.slice(0, -1), 4) + '다'); }
            // ㄷ-irregular: 들으면 -> 듣다
            if (/^들(으|었|어)/.test(w)) add('듣다');
            // 르-irregular past: 달랐다고 -> 다르다고 -> 다르다 (syllable-level: Xㄹ + 랐 -> X + 르)
            for (let i2 = 0; i2 + 1 < w.length; i2++) {
              const dA = hangulDecomp(w[i2]), dB = hangulDecomp(w[i2 + 1]);
              if (dA && dA.jong === 8 && dB && (w[i2 + 1] === '랐' || w[i2 + 1] === '렸')) {
                const t2 = w.slice(0, i2) + hangulCompose(dA.cho, dA.jung, 0) + hangulCompose(5, 18, 0) + w.slice(i2 + 2);
                add(t2);
                koCandidates(t2, 1).forEach(v => add(v));
                break;
              }
            }
            if (w.endsWith('는다') && w.length >= 3) add(w.slice(0, -2) + '다');
            // auxiliary 들 verbs: 줄어들다 -> 줄다
            if (/어들다$/.test(w)) add(w.replace(/어들다$/, '다'));
            if (/아들다$/.test(w)) add(w.replace(/아들다$/, '다'));
            // 아졌/어졌 contractions of 아지다/어지다
            if (w.indexOf('아졌') >= 0) add(w.replace(/아졌.*$/, '아지다'));
            if (w.indexOf('어졌') >= 0) add(w.replace(/어졌.*$/, '어지다'));
            // ㅂ-irregular adjectives: 어두운 -> 어둡다 (운 syllable reverses to ㅂ jongseong on previous syllable)
            if (w.length >= 2 && w[w.length - 1] === '운') {
              const dP = hangulDecomp(w[w.length - 2]);
              if (dP && dP.jong === 0) { add(w.slice(0, -2) + hangulCompose(dP.cho, dP.jung, 17) + '다'); }
            }
            // general 니다 ending at syllable level: 한다 -> 하다
            if (w.length >= 3 && w.endsWith('니다')) { const base2 = w.slice(0, -2); add(base2 + '다'); add(koStripJong(base2, 17) + '다'); add(base2); }
            // standalone 서 connective (나서->나다, 가서->가다)
            if (w.length <= 3 && w.endsWith('서') && w.length >= 2) { add(w.slice(0, -1) + '다'); }
            if (w.endsWith('나서')) add(w.slice(0, -2) + '나다');
            // 은 attributive syllable: 모은 -> 모으다/모다
            if (w.length >= 2 && w[w.length - 1] === '은') { const stem3 = w.slice(0, -1); add(stem3 + '으다'); add(stem3 + '다'); }
            // 려 contraction of 리+어: 밀려서 -> 밀리다
            if (w.indexOf('려') >= 0) { add(w.replace(/려서$/, '리다')); add(w.replace(/려$/, '리다')); add(w.replace(/려$/, '리')); }
            // 혀 = 히+어 contraction: 익혀 -> 익히다
            if (w.endsWith('혀')) { add(w.slice(0, -1) + '히다'); add(w.slice(0, -1) + '히'); }
          }
          if (w === '온') add('오다');
          if (w === '온다') add('오다');
          if (w === '와') add('오다');
          if (w === '간') add('가다');
          if (w === '된') add('되다');
          if (w === '할') add('하다');
          if (w === '한') add('하다');
          return set;
        }
        const KO_INIT_SWAPS = [['년', '연'], ['녀', '여'], ['뇨', '요'], ['뉴', '유'], ['니', '이'], ['라', '나'], ['로', '노'], ['루', '누'], ['력', '역'], ['례', '예'], ['량', '양'], ['령', '영'], ['련', '연'], ['률', '율'], ['림', '임'], ['랑', '앙']];
        function koMatch(a, b) {
          if (a !== b) {
            // strip leading numerals/latin from tokens (2030년대에 ~ 연대)
            const aH = a.replace(/^[^가-힣]+/, ''), bH = b.replace(/^[^가-힣]+/, '');
            if ((aH && aH !== a) || (bH && bH !== b)) { if (aH && bH && koMatch(aH, bH)) return true; }
            for (const sw of KO_INIT_SWAPS) {
              if (a[0] === sw[0] && b === sw[1] + a.slice(1)) return true;
              if (a[0] === sw[1] && b === sw[0] + a.slice(1)) return true;
              if (b[0] === sw[0] && a === sw[1] + b.slice(1)) return true;
              if (b[0] === sw[1] && a === sw[0] + b.slice(1)) return true;
            }
            // substring containment (particles/numerals attached in sentence tokens)
            if (a.length >= 1 && b.length > a.length && b.indexOf(a) >= 0) return true;
            if (b.length >= 1 && a.length > b.length && a.indexOf(b) >= 0) return true;
          }
          const ca = koCandidates(a), cb = koCandidates(b);
          for (const x of ca) if (cb.has(x)) return true;
          // initial-sound-law equivalence across candidate forms (년대에 -> 년대 ~ 연대)
          for (const x of ca) for (const y of cb) {
            if (x === y) return true;
            if (x.length === y.length && x.length >= 2) {
              for (const sw of KO_INIT_SWAPS) {
                if (x[0] === sw[0] && y === sw[1] + x.slice(1)) return true;
                if (x[0] === sw[1] && y === sw[0] + x.slice(1)) return true;
              }
            }
          }
          // stem containment: dictionary stem (minus 다/이다/하다 tail) as prefix
          const stem = t => t.replace(/(하다|이다|되다|다)$/, '');
          const sa = stem(a), sb = stem(b);
          if (sa && sb && (sa === sb)) return true;
          if (sa.length >= 2 && b.indexOf(sa) === 0) return true;
          if (sb.length >= 2 && a.indexOf(sb) === 0) return true;
          // 하->해 alternation
          if (sa.replace(/하$/, '해') === sb.replace(/하$/, '해') && sa.length >= 2) return true;
          return false;
        }
        // strict pass: exact form or paradigm-variant equality only (no stems/compounds)
        const FR_POSS_SET = ['mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'notre', 'nos', 'votre', 'vos', 'leur', 'leurs'];
        LANGS.fr.matchExtraStrict = function (a, b) {
          if (((a === 'au' || a === 'aux') && b === 'a') || ((b === 'au' || b === 'aux') && a === 'a')) return true;
          if (((a === 'du' || a === 'des') && b === 'de') || ((b === 'du' || b === 'des') && a === 'de')) return true;
          if ((a === 'd' && b === 'de') || (b === 'd' && a === 'de')) return true;
          if (FR_POSS_SET.indexOf(a) >= 0 && FR_POSS_SET.indexOf(b) >= 0) return true;
          return false;
        };
        LANGS.es.matchExtraStrict = function (a, b) { return (a === 'del' && b === 'de') || (a === 'de' && b === 'del') || (a === 'al' && b === 'a') || (a === 'a' && b === 'al'); };
        LANG_ORDER.forEach(function (c) { LANGS[c].articles = ARTICLES_SET[c] || []; LANGS[c].clitics = CLITICS[c] || []; LANGS[c].extraIrreg = EXTRA_IRREG[c] || {}; });
        const IT_CONTR_MAP = { del: 'di', dello: 'di', della: 'di', dei: 'di', degli: 'di', delle: 'di', al: 'a', allo: 'a', alla: 'a', ai: 'a', agli: 'a', alle: 'a', dal: 'da', dallo: 'da', dalla: 'da', dai: 'da', dagli: 'da', dalle: 'da', nel: 'in', nello: 'in', nella: 'in', nei: 'in', negli: 'in', nelle: 'in', sul: 'su', sullo: 'su', sulla: 'su', sui: 'su', sugli: 'su', sulle: 'su', ad: 'a', ed: 'e' };
        LANGS.fr.matchExtra = function (a, b) {
          if ((a === 'au' || a === 'aux') && b === 'a') return true;
          if ((b === 'au' || b === 'aux') && a === 'a') return true;
          if ((a === 'du' || a === 'des') && b === 'de') return true;
          if ((b === 'du' || b === 'des') && a === 'de') return true;
          if (a === 'd' && b === 'de') return true;
          if (b === 'd' && a === 'de') return true;
          // possessive determiners vary with the subject (sa chance / leur chance)
          if (FR_POSS_SET.indexOf(a) >= 0 && FR_POSS_SET.indexOf(b) >= 0) return true;
          return false;
        };
        LANGS.es.matchExtra = function (a, b) {
          if (a === 'del' && b === 'de') return true;
          if (b === 'del' && a === 'de') return true;
          if (a === 'al' && b === 'a') return true;
          if (b === 'al' && a === 'a') return true;
          return false;
        };
        LANGS.it.matchExtra = function (a, b) {
          if (IT_CONTR_MAP[a] && IT_CONTR_MAP[a] === b) return true;
          if (IT_CONTR_MAP[b] && IT_CONTR_MAP[b] === a) return true;
          // verb stem comparison: strip infinitive/ending suffixes
          const itStem = w => w.replace(/(arsi|ersi|irsi|are|ere|ire|ando|endo|ano|ono|ava|evo|erà|ara|ira|erai|erei|erei|ato|eto|ito|uto|a|e|i|o)$/, '');
          const sa = itStem(a), sb = itStem(b);
          if (sa && sa === sb && sa.length >= 3) return true;
          if (sa.length >= 3 && sb.length >= 3 && (sa.indexOf(sb) === 0 || sb.indexOf(sa) === 0)) return true;
          if (sa.length >= 4 && sb.length >= 4 && commonPrefix(sa, sb) >= 4 && commonPrefix(sa, sb) >= 0.7 * Math.min(sa.length, sb.length)) return true;
          // reflexive -si forms
          if (a.replace(/si$/, '') === b || b.replace(/si$/, '') === a) return true;
          return false;
        };
        LANGS.de.matchExtra = function (a, b) {
          // separable verb with zu infix: einzuplanen matches einplanen
          const prefs = ['aus', 'ein', 'an', 'ab', 'auf', 'mit', 'nach', 'vor', 'zu', 'um', 'weg', 'fort', 'los', 'bei', 'her', 'hin', 'fest', 'teil', 'statt', 'frei', 'bereit', 'sicher', 'weiter', 'zurück', 'zusammen', 'vorbei', 'entgegen', 'hinterher'];
          for (const pf of prefs) {
            if (b.indexOf(pf) === 0 && b.length > pf.length + 2 && a === pf + 'zu' + b.slice(pf.length)) return true;
            if (a.indexOf(pf) === 0 && a.length > pf.length + 2 && b === pf + 'zu' + a.slice(pf.length)) return true;
          }
          // compounds: Wintermonate contains monat
          if (a.length >= 4 && b.length >= 4 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)) return true;
          return false;
        };
        LANGS.it.matchIrregSi = true;
        LANGS.ru.matchOverride = ruMatch;
        LANGS.ko.matchOverride = koMatch;
        LANGS.it.matchExtraStrict = function (a, b) { const ia = IT_CONTR_MAP[a], ib = IT_CONTR_MAP[b]; if (ia && ia === b) return true; if (ib && ib === a) return true; return false; };
        function tokenMatchStrict(a, b, lang) {
          if (a === b) return true;
          const sa = tokenVariantSet(a, lang), sb = tokenVariantSet(b, lang);
          for (const v of sa) if (sb.indexOf(v) >= 0) return true;
          const ir = (LANGS[lang] && LANGS[lang].extraIrreg) || {};
          if (ir[a] && (ir[a] === b || sb.indexOf(ir[a]) >= 0)) return true;
          if (ir[b] && (ir[b] === a || sa.indexOf(ir[b]) >= 0)) return true;
          if (ir[a] && ir[b] && ir[a] === ir[b]) return true;
          var strictHook = LANGS[lang] && LANGS[lang].matchExtraStrict;
          if (strictHook && strictHook(a, b)) return true;
          return false;
        }
        function tokenMatch(a, b, lang) {
          if (a === b) return true;
          const va = tokenVariantSet(a, lang), vb = tokenVariantSet(b, lang);
          for (const x of va) if (vb.indexOf(x) >= 0) return true;
          const ir = (LANGS[lang] && LANGS[lang].extraIrreg) || {};
          if (ir[a] && (ir[a] === b || vb.indexOf(ir[a]) >= 0)) return true;
          if (ir[b] && (ir[b] === a || va.indexOf(ir[b]) >= 0)) return true;
          if (ir[a] && ir[b] && ir[a] === ir[b]) return true;
          var langEntry = LANGS[lang];
          if (langEntry && langEntry.matchIrregSi && ir[a] && ir[a] === (b || '').replace(/si$/, '')) return true;
          if (langEntry && langEntry.matchOverride) return langEntry.matchOverride(a, b);
          if (langEntry && langEntry.matchExtra && langEntry.matchExtra(a, b)) return true;



          if (stemRule(a, b)) return true;
          return false;
        }
        
        const TOKRE = /[0-9A-Za-z\u00C0-\u024F\u1E00-\u1EFF\u0400-\u04FF\u1100-\u11FF\u3040-\u30FF\uAC00-\uD7A3\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]+/g;
        function tokenize(text) {
          const toks = []; let m; TOKRE.lastIndex = 0;
          while ((m = TOKRE.exec(text))) {
            keyNorm(m[0]).split(' ').filter(Boolean).forEach(nt => toks.push({ raw: m[0], norm: nt, start: m.index, end: m.index + m[0].length }));
          }
          return toks;
        }
        function normJoinMap(text) {
          let joined = '', map = [];
          for (let i = 0; i < text.length; i++) {
            const c = keyNorm(text[i]).replace(/ /g, '');
            for (const ch of c) { joined += ch; map.push(i); }
          }
          return { joined, map };
        }
        function buildPattern(phrase, lang) {
          let ptoks = tokensOf(phrase);
          const hasAB = /(^|\s)[AB](\s|$)/.test(phrase); // "turn A into B" style placeholders
          if (hasAB) {
            const pat = [];
            ptoks.forEach(t => {
              if (t === 'a' || t === 'b') { pat.push({ type: 'anyN' }); return; }
              pat.push({ type: 'tok', tok: t });
            });
            return { pat, hadArticle: false };
          }
          // drop tokens inside parentheses in the raw phrase (context hints like "(news)")
          const parenMatch = phrase.match(/\(([^)]*)\)/);
          let parenToks = [];
          if (parenMatch) parenToks = tokensOf(parenMatch[1]);
          const pat = [];
          let hadArticle = false;
          ptoks.forEach((t, i) => {
            if (/[\u3400-\u4dbf\u4e00-\u9fff]/.test(t)) return; // CJK pattern annotations like 时间
            if (parenToks.indexOf(t) >= 0 && parenMatch) { parenToks.splice(parenToks.indexOf(t), 1); return; }
            if (i === 0 && ptoks.length > 1 && ((LANGS[lang] && LANGS[lang].articles) || []).indexOf(t) >= 0) { hadArticle = true; return; }
            if (i === 0 && ptoks.length > 1 && ((LANGS[lang] && LANGS[lang].clitics) || []).indexOf(t) >= 0) { hadArticle = true; return; }
            if (i === 0 && ptoks.length > 1 && LANGS[lang] && (LANGS[lang].patternDropFirst || []).indexOf(t) >= 0) { hadArticle = true; return; }
            if (t === 'sb' || t === 'qqn' || t === 'qn' || t === 'qch' || t === 'qqch' || t === 'qc') { pat.push({ type: 'any1' }); return; }
            if (t === 'sth' || t === 'qqch' || t === 'qc') { pat.push({ type: 'anyN' }); return; }
            if (t === 'one' && i + 1 < ptoks.length && ptoks[i + 1] === 's') { pat.push({ type: 'any1' }); ptoks[i + 1] = '__skip__'; return; }
            if (t === '__skip__') return;
            if ((t === 'do' || t === 'doing') && i + 1 < ptoks.length && (ptoks[i + 1] === 'sth' || ptoks[i + 1] === 'qqch')) return; // merged into anyN at sth
            pat.push({ type: 'tok', tok: t });
          });
          // trailing generic placeholder verb -> any verb (registered per language)
          if (LANGS[lang] && LANGS[lang].patternTrailingAny1 && pat.length >= 2 && pat[pat.length - 1].type === 'tok' && pat[pat.length - 1].tok === LANGS[lang].patternTrailingAny1) {
            pat[pat.length - 1] = { type: 'any1' };
          }
          return { pat, hadArticle };
        }
        let ACTIVE_TM = null;
        function tmMatch(a, b, lang) { return (ACTIVE_TM || tokenMatch)(a, b, lang); }
        function matchPattern(hay, pat, lang, maxGap) {
          const clit = (LANGS[lang] && LANGS[lang].clitics) || [];
          const art = (LANGS[lang] && LANGS[lang].articles) || [];
          // recursive backtracking
          function rec(pi, hi, gapUsed) {
            if (pi === pat.length) return hi;
            const m = pat[pi];
            if (m.type === 'tok') {
              // option: match here (clitics in hay may themselves be the target, e.g. fr de vs d')
              if (hi < hay.length && tmMatch(hay[hi].norm, m.tok, lang)) {
                const r = rec(pi + 1, hi + 1, 0);
                if (r !== null) return r;
              }
              // option: skip a clitic in hay for free (l', d', s' elisions carry no pattern token)
              if (hi < hay.length && clit.indexOf(hay[hi].norm) >= 0) {
                const r = rec(pi, hi + 1, gapUsed);
                if (r !== null) return r;
              }
              // option: skip this pattern token if it's an article/determiner
              if (art.indexOf(m.tok) >= 0 || m.tok === 'a' || m.tok === 'the') {
                const r = rec(pi + 1, hi, 0);
                if (r !== null) return r;
              }
              // option: gap — skip hay tokens (not before first matched token); last pattern token may search further
              const lim = (pi === pat.length - 1) ? Math.max(maxGap, 6) : maxGap;
              if (pi > 0 && gapUsed < lim && hi < hay.length) {
                const r = rec(pi, hi + 1, gapUsed + 1);
                if (r !== null) return r;
              }
              return null;
            }
            if (m.type === 'any1') {
              for (const take of [1, 0]) {
                if (hi + take <= hay.length) { const r = rec(pi + 1, hi + take, 0); if (r !== null) return r; }
              }
              return null;
            }
            // anyN
            for (let take = 1; take <= 6; take++) {
              if (hi + take > hay.length) break;
              const r = rec(pi + 1, hi + take, 0);
              if (r !== null) return r;
            }
            if (pi === pat.length - 1) { // trailing anyN may take the rest (bounded)
              return hay.length;
            }
            return null;
          }
          for (let s = 0; s < hay.length; s++) {
            const end = rec(0, s, 0);
            if (end !== null && end > s) return [s, end];
          }
          return null;
        }
        function findPhraseSpans(sentText, phrase, lang) {
          // slash alternation phrases ("opening / closing", "faux / fausse"): match each alternative separately
          if (/ \/ /.test(phrase) && !langOf(lang).charTokens) {
            const alts = phrase.split(' / ').map(x => x.trim()).filter(Boolean);
            if (alts.length >= 2 && alts.every(x => tokensOf(x).length <= 3)) {
              const spans = [];
              alts.forEach(al => { const s = findPhraseSpan1(sentText, al, lang); if (s) spans.push(s); });
              return spans.length ? spans : null;
            }
          }
          const s = findPhraseSpan1(sentText, phrase, lang);
          if (s) return [s];
          // discontinuous fallback (German split verbs/passives, French passive reorder):
          // all content tokens of the phrase occur within a short window, in any order -> highlight each part
          if (!langOf(lang).charTokens) {
            const hay = tokenize(sentText);
            const built = buildPattern(phrase, lang);
            const FUNC = new Set(['um', 'a', 'de', 'di', 'da', 'in', 'su', 'con', 'per', 'tra', 'fra', 'zu', 'an', 'am', 'im', 'von', 'vom', 'zum', 'zur', 'bei', 'nach', 'vor', 'mit', 'ohne', 'fur', 'en', 'el', 'la', 'le', 'les', 'il', 'lo', 'gli', 'un', 'una', 'the', 'of', 'to', 'se', 'si', 'sich', 'au', 'aux', 'du', 'des', 'del', 'della', 'delle', 'al', 'alla', 'e', 'y', 'o', 'u', 'et', 'und', 'oder', 'que', 'che', 'par', 'pour', 'sur', 'dans', 'avec', 'sans', 'sous', 'vers', 'chez']);
            const content = built.pat.filter(m => m.type === 'tok' && !FUNC.has(m.tok));
            if (content.length >= 2 && content.length <= 4) {
              const pos = [];
              let okAll = true;
              content.forEach(m => {
                let found = -1;
                hay.forEach((h, i) => { if (found < 0 && tokenMatch(h.norm, m.tok, lang)) found = i; });
                if (found < 0) okAll = false; else pos.push(found);
              });
              if (okAll && Math.max.apply(null, pos) - Math.min.apply(null, pos) <= 9) {
                return pos.sort((x, y) => x - y).map(i => [hay[i].start, hay[i].end]);
              }
            }
          }
          return null;
        }
        function findPhraseSpan(sentText, phrase, lang) { const r = findPhraseSpans(sentText, phrase, lang); return r ? r[0] : null; }
        function findPhraseSpan1(sentText, phrase, lang) {
          if (LANGS[lang] && LANGS[lang].phraseSpan) return LANGS[lang].phraseSpan(sentText, phrase);
          const hay = tokenize(sentText);
          let built = buildPattern(phrase, lang);
          let pat = built.pat, hadArticle = built.hadArticle;
          if (!pat.length || !hay.length) return null;
          const hasEllipsis = /…|\.\.\./.test(phrase);
          ACTIVE_TM = tokenMatchStrict;
          let r = matchPattern(hay, pat, lang, hasEllipsis ? 4 : 2);
          ACTIVE_TM = null;
          if (!r) r = matchPattern(hay, pat, lang, hasEllipsis ? 4 : 2);
          if (!r && LANGS[lang] && LANGS[lang].phraseRetry) r = LANGS[lang].phraseRetry(hay, pat, lang);
          if (!r && pat.length >= 2 && pat[0].type === 'tok' && ['have', 'be', 'etre', 'avoir', 'sein', 'haben', 'werden', 'ser', 'estar', 'essere', 'avere'].indexOf(pat[0].tok) >= 0) {
            r = matchPattern(hay, pat.slice(1), lang, 2); // light-verb dropped in sentence (nominal style)
          }
          if (!r && pat.length >= 2 && pat[pat.length - 1].type === 'tok' && ['de', 'a', 'di', 'da', 'in', 'con', 'per', 'su', 'of', 'to', 'von', 'zu', 'an', 'am', 'im', 'bei', 'en', 'y', 'e', 'o', 'u', 'et', 'und', 'que', 'che', 'pour', 'par', 'sur', 'dans', 'avec', 'se', 'le', 'la', 'the'].indexOf(pat[pat.length - 1].tok) >= 0) {
            r = matchPattern(hay, pat.slice(0, -1), lang, 2); // trailing function word absent in sentence (à bord de -> à bord)
          }
          if (!r && /…$|\.\.\.$/.test(phrase.trim()) && pat.length >= 2) {
            // trailing ellipsis: the last pattern token(s) may be absent in the sentence
            for (let cut = pat.length - 1; cut >= 1 && !r; cut--) r = matchPattern(hay, pat.slice(0, cut), lang, 2);
          }
          if (!r && pat.length === 2 && pat[0].type === 'tok' && pat[1].type === 'tok' && ['time', 'money'].indexOf(pat[1].tok) >= 0) {
            r = matchPattern(hay, pat.slice(0, 1), lang, 0); // "spend time" -> highlight the verb alone
          }
          if (!r) {
            if (LANGS[lang] && LANGS[lang].phraseFallback) return LANGS[lang].phraseFallback(hay, pat, phrase, lang);
            return null;
          }
          let [ts, te] = r;
          // extend left to include an article/clitic if the phrase originally had a leading article
          if (hadArticle && ts > 0) {
            const prev = hay[ts - 1].norm;
            if (((LANGS[lang] && LANGS[lang].articles) || []).indexOf(prev) >= 0 || ((LANGS[lang] && LANGS[lang].clitics) || []).indexOf(prev) >= 0) ts--;
          }
          return [hay[ts].start, hay[te - 1].end];
        }
        LANGS.ja.phraseSpan = findJaSpan;
        LANGS.de.phraseRetry = function (hay, pat, lang) {
          if (pat.length >= 2 && pat[0].type === 'tok' && pat[0].tok === 'sich') {
            // reflexive order swap: "Kinder freuen sich" for pattern "sich freuen"
            const swapped = [pat[1], pat[0]].concat(pat.slice(2));
            return matchPattern(hay, swapped, lang, 2);
          }
          return null;
        };
        LANGS.de.phraseFallback = function (hay, pat, phrase, lang) {
          // de separable verb special-case: single token like ausfallen -> prefix token + stem token anywhere
          if (pat.length === 1 && pat[0].type === 'tok') {
            const prefs = ['aus', 'ein', 'an', 'ab', 'auf', 'mit', 'nach', 'vor', 'zu', 'um', 'weg', 'fort', 'los', 'bei', 'her', 'hin'];
            for (const pf of prefs) {
              if (pat[0].tok.indexOf(pf) === 0 && pat[0].tok.length > pf.length + 3) {
                const rest = pat[0].tok.slice(pf.length);
                let iPf = -1, iRest = -1;
                hay.forEach((h, i) => { if (h.norm === pf) iPf = i; if (tokenMatch(h.norm, rest, lang)) iRest = i; });
                if (iPf >= 0 && iRest >= 0) { const a = Math.min(iPf, iRest), b = Math.max(iPf, iRest); return [hay[a].start, hay[b].end]; }
              }
            }
          }
          if (keyNorm(phrase) === 'es gibt') {
            let iEs = -1, iG = -1;
            hay.forEach((h, i) => { if (h.norm === 'es') iEs = i; if (tokenMatch(h.norm, 'geben', lang)) iG = i; });
            if (iEs >= 0 && iG >= 0 && Math.abs(iEs - iG) <= 2) { const a = Math.min(iEs, iG), b = Math.max(iEs, iG); return [hay[a].start, hay[b].end]; }
            return null;
          }
          return null;
        };
        function findJaSpan(sentText, phrase) {
          const { joined, map } = normJoinMap(sentText);
          let needle = keyNorm(phrase).replace(/ /g, '');
          if (!needle) return null;
          const tryNeedle = n => {
            if (!n) return null;
            const idx = joined.indexOf(n);
            return idx >= 0 ? [map[idx], map[idx + n.length - 1] + 1] : null;
          };
          let r = tryNeedle(needle);
          if (r) return r;
          // 〜 pattern phrases: use core after 〜
          let core = needle;
          if (phrase.indexOf('〜') >= 0 || phrase.indexOf('～') >= 0) core = needle.replace(/^[^ぁ-んァ-ヶ一-龥]+/, '');
          r = tryNeedle(core); if (r) return r;
          // lemma variants of the core
          const vars = lemmaVariantsJA(core);
          for (const v of vars) { r = tryNeedle(v); if (r) return r; }
          // voicing variants: て->で after ん (死んでしまう), てくる->てき (てきました)
          if (core.indexOf('て') === 0) { r = tryNeedle('で' + core.slice(1)); if (r) return r; }
          if (core === 'てくる' || core === 'でくる') { r = tryNeedle('てき'); if (r) return r; r = tryNeedle('でき'); if (r) return r; }
          if (core === 'ていく') { r = tryNeedle('ていっ'); if (r) return r; r = tryNeedle('てき'); if (r) return r; }
          // conjugation stems: for verb-final cores, generate stem forms
          const stems = new Set();
          const lastCh = core[core.length - 1];
          if ('るうくぐすつぬぶむ'.indexOf(lastCh) >= 0) {
            stems.add(core.slice(0, -1));
            // ichidan: stem + た/て/ます etc are covered by stem containment
          }
          if (core.endsWith('な') || core.endsWith('い')) stems.add(core.slice(0, -1));
          for (const st of stems) { if (st.length >= 2) { r = tryNeedle(st); if (r) return r; } }
          // progressive prefix shortening (longest first), min length 2 (1 if single kanji core of len<=2)
          for (let L = core.length - 1; L >= 2; L--) { r = tryNeedle(core.slice(0, L)); if (r) return r; }
          if (core.length <= 2 && core.length >= 1 && /[一-龥]/.test(core[0])) { r = tryNeedle(core.slice(0, 1)); if (r) return r; }
          return null;
        }
        
        
        function findNameSpans(text, name, lang) {
          var cased = langOf(lang).casedNames !== false;
          var LETTER = /[A-Za-zÀ-ɏḀ-ỿЀ-ӿ0-9]/;
          var out = [], idx = 0;
          while (true) {
            var i = text.indexOf(name, idx);
            if (i < 0) break;
            if (cased) {
              var before = i > 0 ? text[i - 1] : '';
              var after = i + name.length < text.length ? text[i + name.length] : '';
              if ((before && LETTER.test(before)) || (after && LETTER.test(after))) { idx = i + 1; continue; }
            }
            out.push([i, i + name.length]);
            idx = i + 1;
          }
          return out;
        }
        function highlightSentenceHtml(sentObj, article, pi, si) {
          var text = sentObj.t, lang = article.lang;
          var marks = [];
          (sentObj.phrases || []).forEach(function (ph) {
            var spans = findPhraseSpans(text, ph[0], lang);
            if (spans) spans.forEach(function (sp) { marks.push({ start: sp[0], end: sp[1], ph: ph[0], nm: false }); });
          });
          var names = (PROPER[article.id] || {})[pi + '-' + si] || [];
          names.forEach(function (nm) {
            findNameSpans(text, nm, lang).forEach(function (sp) { marks.push({ start: sp[0], end: sp[1], ph: null, nm: true }); });
          });
          if (!marks.length) return esc(text);
          return FLROSE_UI.mark.boundaryHtml(text, marks);
        }
        return { highlightSentenceHtml: highlightSentenceHtml };
      })();

      function renderReader() {
        var a = state.article;
        var el = $("#reader-article");
        var html = "";
        html += '<div class="reader-meta"><span class="src">' + esc(a.source) + '</span>' +
          '<span class="langtag">' + langKicker(a.lang) + '</span>' +
          '<span>' + esc(a.date) + '</span><span>难度 ' + esc(a.level) + '</span></div>';
        html += '<h1>' + esc(a.title) + '</h1>';
        html += '<p class="zh-title">' + esc(a.zhTitle) + '</p>';
        html += '<p class="standfirst">' + esc(a.lede) + '</p>';
        html += '<p class="standfirst">' + esc(a.sourceNote) + ' · <a class="src-link" href="' + esc(a.sourceUrl) + '" target="_blank" rel="noopener">' + esc(a.sourceUrlLabel) + '</a>' +
          (a.sourceUrl2 ? ' · <a class="src-link" href="' + esc(a.sourceUrl2) + '" target="_blank" rel="noopener">' + esc(a.sourceUrl2Label) + '</a>' : '') + '</p>';

        html += '<div class="toolbar">' +
          '<span class="seg" role="group" aria-label="阅读模式">' +
            '<button type="button" data-mode="read" aria-pressed="' + (state.mode === "read") + '">原文阅读</button>' +
            '<button type="button" data-mode="study" aria-pressed="' + (state.mode === "study") + '">逐句精读</button>' +
          '</span>' +
          '<button class="toolbtn" id="btn-playall" type="button">▶ 朗读全文</button>' +
          '<label style="font-size:13.5px;color:var(--ink-2)">语速 <select id="sel-rate" aria-label="朗读语速">' +
            '<option value="0.8">0.8× 慢</option><option value="1">1.0× 正常</option><option value="1.2">1.2× 快</option>' +
          '</select></label></div>';
        html += '<p class="hint">划词看解析：选中正文里的单词、词组或句子，松手即弹出本地解析，可朗读。</p>';
        if (state.mode === 'study') html += '<p class="mark-legend"><span class="lg-ph">渐变底色</span>＝重点词组 · <span class="lg-nm">虚线</span>＝人名 / 地名 / 机构名</p>';

        a.paras.forEach(function (p, pi) {
          html += '<section class="para" data-para="' + pi + '">';
          html += '<div class="para-bar"><span class="para-no">第 ' + (pi + 1) + ' 段</span>' +
            '<button class="playbtn" type="button" data-play-para="' + pi + '">▶ 朗读本段</button></div>';
          if (p.note) html += '<p class="para-note"><b>本段难点：</b>' + esc(p.note) + '</p>';
          if (state.mode === "read") {
            html += '<p class="para-text" lang="' + a.lang + '">' + p.sents.map(function (s) {
              return '<span class="sent">' + esc(s.t) + '</span>';
            }).join(" ") + '</p>';
          } else {
            p.sents.forEach(function (s, si) {
              html += '<div class="sent-block" id="sentblock-' + pi + '-' + si + '" data-para="' + pi + '" data-sent="' + si + '"><p class="sent-orig" lang="' + a.lang + '"><span class="n">' + (si + 1) + '.</span>' +
                '<span class="sent">' + MarkHL.highlightSentenceHtml(s, a, pi, si) + '</span>' +
                '<button class="mini-play" type="button" data-play-sent="' + pi + ':' + si + '" aria-label="朗读这一句">🔊</button></p>';
              html += '<div class="ana">';
              if (s.chunks && s.chunks.length) {
                html += '<h4>意群拆解</h4><div class="chunks">' + s.chunks.map(function (c, ci) {
                  return (ci ? '<span class="chunk-sep">/</span>' : '') +
                    '<span class="chunk"><span class="cf">' + esc(c[0]) + '</span><span class="cz">' + esc(c[1]) + '</span></span>';
                }).join("") + '</div>';
              }
              if (s.structure) html += '<h4>结构</h4><p class="struct">' + esc(s.structure) + '</p>';
              if (s.phrases && s.phrases.length) {
                html += '<h4>重点词块</h4><ul class="phrases">' + s.phrases.map(function (ph) {
                  return '<li><span class="p">' + esc(ph[0]) + '</span> — <span class="m">' + esc(ph[1]) + '</span>' +
                    (ph[3] ? '<span class="learned">学过</span>' : '') +
                    (ph[2] ? '<span class="u">' + esc(ph[2]) + '</span>' : '') + '</li>';
                }).join("") + '</ul>';
              }
              if (s.trans) html += '<h4>整句翻译</h4><p class="fulltrans">' + esc(s.trans) + '</p>';
              html += '</div></div>';
            });
          }
          html += '</section>';
        });
        /* 整篇文章的逐句精读（整句翻译）之后、文末：生词与词组汇总 */
        html += renderVocabSection(a);
        el.innerHTML = html;

        el.querySelector("#sel-rate").value = String(state.rate);
        el.querySelector("#sel-rate").addEventListener("change", function (e) { state.rate = parseFloat(e.target.value); });
        el.querySelectorAll("[data-mode]").forEach(function (b) {
          b.addEventListener("click", function () { state.mode = b.getAttribute("data-mode"); stopSpeak(); renderReader(); });
        });
        el.querySelector("#btn-playall").addEventListener("click", function () {
          speakText(a.paras.map(paraText).join(" "), a, this);
        });
        el.querySelectorAll("[data-play-para]").forEach(function (b) {
          b.addEventListener("click", function () {
            var p = a.paras[parseInt(b.getAttribute("data-play-para"), 10)];
            speakText(paraText(p), a, b, b.closest(".para"));
          });
        });
        el.querySelectorAll("[data-play-sent]").forEach(function (b) {
          b.addEventListener("click", function () {
            var parts = b.getAttribute("data-play-sent").split(":");
            speakText(a.paras[+parts[0]].sents[+parts[1]].t, a, b);
          });
        });
        el.querySelectorAll(".mk-ph").forEach(function (sp) {
          FLROSE_UI.bindActivate(sp, function () {
            var selObj = window.getSelection();
            if (selObj && !selObj.isCollapsed && selObj.toString().trim()) return; /* 有划词选区时不抢占，交给划词解析 */
            var phrase = sp.getAttribute("data-ph");
            if (!phrase) return;
            var r = sp.getBoundingClientRect();
            sel.text = phrase; sel.article = a;
            sel.rect = { left: r.left, top: r.top, bottom: r.bottom, width: r.width };
            lastLookupKey = phrase + "|" + a.id;
            doLookup(phrase, a);
          }, { keys: [] });
        });
        el.querySelectorAll("[data-vocab-jump]").forEach(function (b) {
          b.addEventListener("click", function (e) {
            var tag = e.target && e.target.closest ? e.target.closest("[data-root-link]") : null;
            if (tag) { showRootsView(tag.getAttribute("data-root-link"), tag.getAttribute("data-root-lang") || undefined); return; }
            var parts = b.getAttribute("data-vocab-jump").split(":");
            hideLookup(); hideSelbar();
            jumpToSentBlock(+parts[0], +parts[1]);
          });
        });
      }

      /* ================= SPEECH（走共享 TTS 服务） ================= */
      function stopSpeak() { FLROSE_UI.tts.stop({ clearUi: true }); }
      /* failEl：朗读失败时把明确提示写到这个元素里（可选） */
      function speakText(text, article, btn, paraEl, failEl) {
        var langName = langNameZh(article.lang);
        function fail(msg) { if (failEl) { failEl.textContent = msg; } }
        FLROSE_UI.tts.speak({
          text: text, voiceCode: article.voice, rate: state.rate, btn: btn, paraEl: paraEl,
          trackUi: true, toggle: true, resume: true, clearUiOnStop: true, pickVoice: true,
          onUnsupported: function () {
            fail("朗读失败：这个浏览器不支持语音合成，换 Chrome 或 Edge 打开即可听。");
            if (!failEl) showLookupText(text, article, "朗读失败：这个浏览器不支持语音朗读，换 Chrome 或 Edge 打开即可听。");
          },
          onUtteranceError: function (code) {
            fail("朗读失败" + (code ? "（" + code + "）" : "") + "：没能用" + langName + "语音读出。请确认设备没有静音、音量已开；若仍失败，换 Chrome 或 Edge 打开再试。");
          },
          onSpeakError: function () { fail("朗读失败：浏览器语音合成调用出错，换 Chrome 或 Edge 打开再试。"); }
        });
      }

      /* ================= SELECTION LOOKUP ================= */
      var sel = { text: "", article: null, rect: null };
      var lookup = $("#lookup");

      /* 选区工具栏已取消：选中文字直接打开解析弹窗。hideSelbar 保留为空操作，兼容视图切换处的旧调用。 */
      function hideSelbar() {}
      var articlePopup = FLROSE_UI.popup.create({
        box: lookup, handle: document.getElementById("lk-handle"), closeBtn: $("#lk-close"),
        dragMode: "window", outsideEvent: "pointerdown"
      });
      function hideLookup() { articlePopup.hide(); }
      /* 弹窗位置跟随选区：优先放在选区下方，放不下则放到上方，并夹在视口内，避免遮挡正文 */
      function positionLookup() { articlePopup.positionNear(sel.rect); }

      function currentSelection() {
        var s = window.getSelection();
        if (!s || s.isCollapsed || !state.article) return null;
        var text = s.toString().trim().replace(/\s+/g, " ");
        if (!text || text.length > 400) return null;
        var node = s.anchorNode;
        var inReader = false;
        while (node) { if (node.id === "reader-article") { inReader = true; break; } node = node.parentNode; }
        if (!inReader) return null;
        return { text: text, range: s.getRangeAt(0) };
      }
      /* 选中即解析：没有中间工具栏。在正文里选中非空文字后直接打开本地解析弹窗。
         currentSelection() 已把关：选区必须落在文章正文 #reader-article 内、文本非空，
         所以点空白、单纯单击（无选区）、在正文外选字都不会触发。
         触发时机：按下鼠标/手指期间（拖选中、拖动选区手柄中）绝不触发；松开后等选区
         稳定 350ms（触摸 400ms）再打开；等待期间选区再变则重新计时、取消则放弃；
         同一段文字且弹窗已打开时不重复打开，避免闪烁。 */
      var lastLookupKey = "";
      function maybeAutoLookup() {
        if (articleTrigger.isPtrDown()) return;
        var c = currentSelection();
        if (!c) return;
        var key = c.text + "|" + (state.article ? state.article.id : "");
        if (key === lastLookupKey && articlePopup.isOpen()) return;
        sel.text = c.text; sel.article = state.article;
        var r = c.range.getBoundingClientRect();
        sel.rect = { left: r.left, top: r.top, bottom: r.bottom, width: r.width };
        lastLookupKey = key;
        doLookup(c.text, sel.article);
      }
      var articleTrigger = FLROSE_UI.selection.createTrigger({
        tryOpen: function () { maybeAutoLookup(); },
        onSelectionChange: function (t) { return t.isPtrDown() ? "clear" : "schedule"; }
      });
      function scheduleAutoLookup() { articleTrigger.schedule(); }
      $("#lk-speak").addEventListener("click", function () {
        var note = $("#lk-speak-note"); if (note) note.textContent = "";
        if (sel.text) speakText(sel.text, sel.article || state.article, null, null, note);
      });
      $("#lk-copy").addEventListener("click", function () {
        if (!sel.text) return;
        var okEl = $("#lk-copy-ok");
        var done = function () { if (okEl) okEl.textContent = "已复制"; setTimeout(function () { if (okEl) okEl.textContent = ""; }, 2200); };
        FLROSE_UI.copyText(sel.text, done, { fallbackStyle: "offscreen" });
      });

      function findBakedSentence(text) {
        if (!state.article) return null;
        var norm = function (x) { return x.toLowerCase().replace(/[^a-zà-ÿ0-9\u1100-\u11ff\u3040-\u30ff\uac00-\ud7a3\u3400-\u4dbf\u4e00-\u9fff]+/gi, " ").trim(); };
        var nt = norm(text);
        if (!nt) return null;
        for (var i = 0; i < state.article.paras.length; i++) {
          var ss = state.article.paras[i].sents;
          for (var j = 0; j < ss.length; j++) {
            var ns = norm(ss[j].t);
            if (ns === nt || ns.indexOf(nt) >= 0 || nt.indexOf(ns) >= 0) return ss[j];
          }
        }
        return null;
      }
      function findBakedSentenceInAll(text) {
        var norm = function (x) { return x.toLowerCase().replace(/[^a-zà-ÿ0-9\u1100-\u11ff\u3040-\u30ff\uac00-\ud7a3\u3400-\u4dbf\u4e00-\u9fff]+/gi, " ").trim(); };
        var nt = norm(text);
        if (!nt) return null;
        for (var ai = 0; ai < ARTICLES.length; ai++) {
          for (var i = 0; i < ARTICLES[ai].paras.length; i++) {
            var ss = ARTICLES[ai].paras[i].sents;
            for (var j = 0; j < ss.length; j++) {
              var ns = norm(ss[j].t);
              if (ns === nt || ns.indexOf(nt) >= 0 || nt.indexOf(ns) >= 0) return ss[j];
            }
          }
        }
        return null;
      }

      function showLookupText(orig, article, note) {
        sel.text = orig; sel.article = article;
        $("#lk-orig").textContent = orig;
        $("#lk-phon").textContent = "";
        var okEl = $("#lk-copy-ok"); if (okEl) okEl.textContent = "";
        var spEl = $("#lk-speak-note"); if (spEl) spEl.textContent = "";
        $("#lk-body").innerHTML = note ? '<p class="lk-note">' + esc(note) + '</p>' : "";
        var scEl = $("#lk-scroll"); if (scEl) scEl.scrollTop = 0;
        articlePopup.show();
        positionLookup();
      }

      /* ---------- 站内词表：由各篇文章重点词块汇总 + 发音/搭配 ---------- */
      /* 结构： key（去重音小写）: [发音, 中文意思, 常用搭配] */
      /*1a-shard:WORD_TABLE*/

      /* ---------- 按语言拆分词表：查词必须按文章语言查对应词表，英法同形词不得串表 ---------- */
      /*1a-shard:FR_KEYS*/
      /*1a-shard:WORD_TABLE_EN+WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_EN+WORD_TABLE_FR*/
      /* 法语补充词条（高频功能词，含截图中的 un） */
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /* 2026 年 12 月更新 3 篇法语新篇（RFI）的生词补充词条：发音为方括号近似读音 + 汉字近似音 */
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /* 2026-12 补法语 11 篇（RFI 简易法语）的生词补充词条 */
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /* 2026-12 法语新篇用词全覆盖补充（常用词与内容词） */
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      langWordTable(LANGS.fr.code)["reculer"] = langWordTable(LANGS.fr.code)["reculer"] || ["/ʁə.ky.le/", "下滑；后退", "L'économie recule. 经济下滑"];
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /* 英语补充词条 */
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /* 新增 5 篇（2026 年 12 月期）的生词补充词条 */
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /* 2026 年 12 月新增 8 篇英语新闻的生词补充词条 */
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/

      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /* ===== 全文词表补齐（第一批）：覆盖全部文章正文实词与功能词，词条含音标、语境义、搭配、词性 ===== */
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /* ===== 全文词表补齐（第二批） ===== */
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /* ===== 全文词表补齐（第三批） ===== */
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /* ===== 法语词表补齐：覆盖 4 篇法语文章全部实词与功能词 ===== */
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /* ===== 全文词表补齐（第四批）：专有名词、剩余高频词与法语收尾 ===== */
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /* ===== 全文词表补齐（第五批）：剩余常用词 ===== */
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /* ===== 全文词表补齐（第六批）：收尾（人名地名、数字单位与剩余词） ===== */
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /* ===== 英法加长（2026-12）新增词条：覆盖加长部分的全部新用词 ===== */
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
/* ===== 日语站内词表（读音为假名） ===== */
/*1a-shard:WORD_TABLE_JA*/

/*1a-shard:WORD_TABLE_KO*/
/*1a-shard:WORD_TABLE_KO2*/
/*1a-shard:WORD_TABLE_KO3*/
/*1a-shard:WORD_TABLE_KO*/

/*1a-shard:WORD_TABLE_KO4*/
/*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO5*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO6*/
      /*1a-shard:WORD_TABLE_KO*/

/*1a-shard:WORD_TABLE_ES*/

/*1a-shard:WORD_TABLE_IT*/

/*1a-shard:WORD_TABLE_DE*/

/*1a-shard:WORD_TABLE_RU*/
/*1a-shard:WORD_TABLE_RU2*/
/*1a-shard:WORD_TABLE_RU3*/
/*1a-shard:WORD_TABLE_RU*/
/*1a-shard:WORD_TABLE_RU4*/
/*1a-shard:WORD_TABLE_RU*/
/*1a-shard:WORD_TABLE_RU5*/
/*1a-shard:WORD_TABLE_RU*/
/*1a-shard:WORD_TABLE_RU6*/
/*1a-shard:WORD_TABLE_RU6*/
/*1a-shard:WORD_TABLE_RU6*/
/*1a-shard:WORD_TABLE_RU*/
/*1a-shard:WORD_TABLE_RU*/





      function keyNorm(s) {
        /* 俄语 ё/й 在 NFD 下会被拆成「字母＋附加符号」而误删：先用私用区占位符保护、归一化后再还原（其他语言文本不含这两个字母，不受影响） */
        try {
          return s.toLowerCase().replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/ё/g, "\ue000").replace(/й/g, "\ue001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\u0400-\u04ff\u1100-\u11ff\u3040-\u30ff\uac00-\ud7a3\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\ue000\ue001]+/gi, " ").trim().replace(/\s+/g, " ").normalize("NFC").replace(/\ue000/g, "ё").replace(/\ue001/g, "й");
        } catch (e) {
          return s.toLowerCase().replace(/[^a-z0-9\u0400-\u04ff\u1100-\u11ff\u3040-\u30ff\uac00-\ud7a3\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]+/gi, " ").trim();
        }
      }
      function allPhrases(lang) {
        var list = [];
        ARTICLES.forEach(function (a) {
          if (lang && a.lang !== lang) return;
          a.paras.forEach(function (p) {
            p.sents.forEach(function (s) {
              (s.phrases || []).forEach(function (ph) { list.push(ph); });
            });
          });
        });
        return list;
      }
      function tokensOf(s) { return keyNorm(s).split(" ").filter(function (x) { return !!x; }); }
      /* 日语无空格分词：按归一化后的整串包含判断，供查词、意群、原句定位共用 */
      function jaTextHas(text, kw) {
        if (!text || !kw) return false;
        var a = keyNorm(text).replace(/ /g, ""), b = keyNorm(kw).replace(/ /g, "");
        return !!b && a.indexOf(b) >= 0;
      }
      /* 词组包含判断：按完整词元（token）连续匹配，绝不用子串——避免法语 un 命中英语 round */
      function containsSeq(hay, needle) {
        if (hay.length && needle.length && /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]/.test(hay.join("") + needle.join(""))) return hay.join("").indexOf(needle.join("")) >= 0;
        if (!needle.length || needle.length > hay.length) return false;
        for (var i = 0; i + needle.length <= hay.length; i++) {
          var ok = true;
          for (var j = 0; j < needle.length; j++) { if (hay[i + j] !== needle[j]) { ok = false; break; } }
          if (ok) return true;
        }
        return false;
      }
      function findPhraseMatch(text, lang) {
        var tt = tokensOf(text);
        if (!tt.length) return null;
        var list = allPhrases(lang);
        var i, ph, pt;
        for (i = 0; i < list.length; i++) {
          ph = list[i]; pt = tokensOf(ph[0]);
          if (pt.length === tt.length && containsSeq(pt, tt)) return ph;
        }
        for (i = 0; i < list.length; i++) {
          ph = list[i]; pt = tokensOf(ph[0]);
          if (containsSeq(pt, tt) || containsSeq(tt, pt)) return ph;
        }
        return null;
      }
      function findRelatedPhraseForWord(word, lang) {
        var kw = keyNorm(word);
        if (!kw) return null;
        var list = allPhrases(lang);
        for (var i = 0; i < list.length; i++) {
          if (tokensOf(list[i][0]).indexOf(kw) >= 0) return list[i];
        }
        return null;
      }
      /* 只查指定语言的词表：lang 为 "fr" 查法语表，"en" 查英语表；同形词按传入语言区分 */
      /* 不规则词形 → 原形（选中屈折形式时也能命中原形词条） */
      /*1a-shard:IRREG_EN*/
      function lemmaVariantsEN(w) {
        var out = [];
        function push(x) { if (x && out.indexOf(x) < 0) out.push(x); }
        if (IRREG_EN[w]) push(IRREG_EN[w]);
        if (w.length > 4 && w.slice(-3) === "ies") push(w.slice(0, -3) + "y");
        if (w.length > 4 && w.slice(-3) === "ied") push(w.slice(0, -3) + "y");
        if (w.length > 4 && w.slice(-3) === "ing") {
          var b = w.slice(0, -3); push(b); push(b + "e");
          if (b.length > 2 && b.charAt(b.length - 1) === b.charAt(b.length - 2)) push(b.slice(0, -1));
        }
        if (w.length > 4 && w.slice(-2) === "ed") {
          var b2 = w.slice(0, -2); push(b2); push(w.slice(0, -1));
          if (b2.length > 2 && b2.charAt(b2.length - 1) === b2.charAt(b2.length - 2)) push(b2.slice(0, -1));
        }
        if (w.length > 4 && w.slice(-2) === "es") push(w.slice(0, -2));
        if (w.length > 3 && w.slice(-1) === "s" && w.slice(-2) !== "ss") push(w.slice(0, -1));
        if (w.length > 5 && w.slice(-3) === "ily") push(w.slice(0, -3) + "y");
        if (w.length > 4 && w.slice(-2) === "ly") { push(w.slice(0, -2)); push(w.slice(0, -2) + "e"); }
        if (w.length > 5 && w.slice(-3) === "est") { var b3 = w.slice(0, -3); push(b3); push(b3 + "e"); if (b3.length > 2 && b3.charAt(b3.length - 1) === b3.charAt(b3.length - 2)) push(b3.slice(0, -1)); }
        if (w.length > 4 && w.slice(-2) === "er") { push(w.slice(0, -2)); push(w.slice(0, -1)); }
        return out;
      }
      function lemmaVariantsFR(w) {
        var out = [];
        function push(x) { if (x && out.indexOf(x) < 0) out.push(x); }
        if (w.length > 4 && w.slice(-4) === "eaux") push(w.slice(0, -1));
        if (w.length > 4 && w.slice(-3) === "aux") push(w.slice(0, -3) + "al");
        if (w.length > 4 && w.slice(-3) === "ees") { push(w.slice(0, -2)); push(w.slice(0, -3) + "er"); }
        if (w.length > 3 && w.slice(-2) === "ee") { push(w.slice(0, -1)); push(w.slice(0, -2) + "er"); }
        if (w.length > 3 && w.slice(-2) === "es") push(w.slice(0, -2));
        if (w.length > 2 && w.slice(-1) === "s") push(w.slice(0, -1));
        if (w.length > 2 && w.slice(-1) === "x") push(w.slice(0, -1));
        return out;
      }
      /* 日语词形还原（轻量）：ます形・た形・ない形・たい形 → 辞书形候选，仍只查日语表 */
      function lemmaVariantsJA(w) {
        var out = [];
        function push(x) { if (x && out.indexOf(x) < 0) out.push(x); }
        var m = w.match(/^(.*?)(ました|ません|ます|たい|ない|たら|れば|た|て)$/);
        if (m && m[1]) {
          var stem = m[1], suf = m[2];
          push(stem);
          push(stem + "る");
          var last = stem.charAt(stem.length - 1);
          var mapI = { "き": "く", "ぎ": "ぐ", "し": "す", "ち": "つ", "に": "ぬ", "び": "ぶ", "み": "む", "り": "る", "い": "う" };
          if (mapI[last]) push(stem.slice(0, -1) + mapI[last]);
          if (suf === "た" || suf === "て" || suf === "たら") {
            var mapT = { "い": "く", "ち": "つ", "り": "る", "し": "す", "き": "く", "ぎ": "ぐ" };
            if (mapT[last]) push(stem.slice(0, -1) + mapT[last]);
            if (last === "ん") { push(stem.slice(0, -1) + "む"); push(stem.slice(0, -1) + "ぶ"); push(stem.slice(0, -1) + "ぬ"); }
          }
          if (suf === "れば" && last === "れ") push(stem.slice(0, -1) + "る");
        }
        if (w.length > 3 && w.slice(-3) === "くない") push(w.slice(0, -3) + "い");
        if (w.length > 3 && w.slice(-3) === "かった") push(w.slice(0, -3) + "い");
        if (w.length > 2 && w.slice(-2) === "くて") push(w.slice(0, -2) + "い");
        return out;
      }
      /* 韩语词形还原（轻量）：助词剥离 + 句末结尾/连体形 → 辞书形候选，仍只查韩语表；
         规则对生成的候选再跑一轮（二步还原），覆盖「내린다고→내린→내리다」这类链式变形 */
      /*1a-shard:IRREG_KO*/
/*1a-shard:IRREG_KO*/
      function koDecontract(s, push) {
        /* 过去时收缩音节还原：발표했→발표하다、많아졌→많아지다、올랐→오르다、됐→되다、먹었→먹다、모였→모이다 */
        if (/했$/.test(s)) push(s.slice(0, -1) + "하다");
        if (/졌$/.test(s)) push(s.slice(0, -1) + "지다");
        if (/됐$/.test(s)) push(s.slice(0, -1) + "되다");
        if (/갔$/.test(s)) push(s.slice(0, -1) + "가다");
        if (/났$/.test(s)) push(s.slice(0, -1) + "나다");
        if (/왔$/.test(s)) push(s.slice(0, -1) + "오다");
        if (/랐$/.test(s)) { push(s.slice(0, -1) + "르다"); push(s.slice(0, -1) + "라다"); }
        if (/렸$/.test(s)) push(s.slice(0, -1) + "리다");
        if (/겼$/.test(s)) push(s.slice(0, -1) + "기다");
        if (/았$/.test(s) || /었$/.test(s)) push(s.slice(0, -1) + "다");
        if (/였$/.test(s)) { push(s.slice(0, -1)); push(s.slice(0, -1) + "이다"); }
        if (/이었$/.test(s)) push(s.slice(0, -2));
        if (/쁩$/.test(s)) push(s.slice(0, -1) + "쁘다");
        if (/큽$/.test(s)) push(s.slice(0, -1) + "크다");
        if (/줍$/.test(s)) push(s.slice(0, -1) + "주다");
        if (/옵$/.test(s)) push(s.slice(0, -1) + "오다");
        if (/립$/.test(s)) push(s.slice(0, -1) + "리다");
        if (/랍$/.test(s)) push(s.slice(0, -1) + "라다");
        if (/릅$/.test(s)) push(s.slice(0, -1) + "르다");
        if (/깁$/.test(s)) push(s.slice(0, -1) + "기다");
        if (/듭$/.test(s)) push(s.slice(0, -1) + "들다");
      }
      function koVariantsOnce(w, push) {
        var m;
        if (IRREG_KO[w]) push(IRREG_KO[w]);
        if ((m = w.match(/^(.*)입니다$/))) { push("이다"); push(m[1]); }
        else if ((m = w.match(/^(.*)합니다$/))) { push(m[1] + "하다"); push(m[1]); }
        else if ((m = w.match(/^(.*)됩니다$/))) { push(m[1] + "되다"); push(m[1] + "다"); }
        else if ((m = w.match(/^(.*)(습니다|ㅂ니다)$/))) { push(m[1] + "다"); push(m[1]); if (IRREG_KO[m[1]]) push(IRREG_KO[m[1]]); koDecontract(m[1], push); }
        else if ((m = w.match(/^(.*)니다$/)) && w.length > 2) { push(m[1] + "다"); push(m[1]); if (IRREG_KO[m[1]]) push(IRREG_KO[m[1]]); koDecontract(m[1], push); }
        if ((m = w.match(/^(.*)(았습니다|었습니다|였습니다)$/))) { push(m[1] + "다"); push(m[1]); koDecontract(m[1] + "었", push); koDecontract(m[1] + "았", push); }
        else if ((m = w.match(/^(.*)(았|었|였)다$/))) { push(m[1] + "다"); push(m[1]); }
        if ((m = w.match(/^(.*)집니다$/))) push(m[1] + "지다");
        if ((m = w.match(/^(.*)(습니까|입니까)$/))) { push(m[1]); push(m[1] + "다"); }
        if ((m = w.match(/^(.*)세요$/))) { push(m[1]); push(m[1] + "다"); }
        if ((m = w.match(/^(.*)지만$/))) { push(m[1]); }
        if ((m = w.match(/^(.*)(으면서|면서)$/))) { push(m[1] + "다"); push(m[1] + "하다"); if (/으$/.test(m[1])) { push(m[1].slice(0, -1) + "다"); push(m[1].slice(0, -1)); } }
        if ((m = w.match(/^(.*)다고$/))) { push(m[1]); push(m[1] + "다"); }
        if ((m = w.match(/^(.*)여서$/))) { push(m[1] + "이다"); push(m[1] + "다"); }
        else if ((m = w.match(/^(.*)해서$/))) { push(m[1] + "하다"); push(m[1]); }
        else if ((m = w.match(/^(.*)나서$/))) { push(m[1] + "다"); push(m[1]); }
        else if ((m = w.match(/^(.*)어서$/))) { push(m[1]); if (/아$/.test(m[1])) push(m[1].slice(0, -1) + "다"); if (/어$/.test(m[1])) push(m[1].slice(0, -1) + "다"); push(m[1] + "다"); }
        else if ((m = w.match(/^(.*)아서$/))) { push(m[1]); push(m[1] + "다"); }
        else if ((m = w.match(/^(.*)여$/))) { push(m[1] + "이다"); }
        else if ((m = w.match(/^(.*)서$/)) && w.length > 2) { push(m[1]); }
        if ((m = w.match(/^(.*)져서$/))) push(m[1] + "지다");
        if ((m = w.match(/^(.*)해야$/))) push(m[1] + "하다");
        else if ((m = w.match(/^(.*)어야$/))) { push(m[1] + "다"); push(m[1] + "리다"); }
        else if ((m = w.match(/^(.*)여야$/))) { push(m[1] + "다"); push(m[1] + "리다"); }
        if ((m = w.match(/^(.*)기로$/))) push(m[1] + "다");
        else if ((m = w.match(/^(.*)기를$/))) push(m[1] + "다");
        else if ((m = w.match(/^(.*)기$/)) && w.length > 1) push(m[1] + "다");
        if ((m = w.match(/^(.*)할$/)) && w.length > 1) push(m[1] + "하다");
        if ((m = w.match(/^(.*)릴$/))) push(m[1] + "리다");
        if ((m = w.match(/^(.*)를$/)) && w.length > 1) push(m[1]);
        if ((m = w.match(/^(.*)해$/)) && w.length > 1) { push(m[1] + "하다"); push(m[1]); }
        if ((m = w.match(/^(.*)(은데|는데)$/))) { push(m[1] + "다"); push(m[1]); }
        if ((m = w.match(/^(.*)른$/))) push(m[1] + "르다");
        if ((m = w.match(/^(.*)린$/))) push(m[1] + "리다");
        if ((m = w.match(/^(.*)난$/))) push(m[1] + "나다");
        if ((m = w.match(/^(.*)춘$/))) push(m[1] + "추다");
        if ((m = w.match(/^(.*)출$/))) push(m[1] + "추다");
        if ((m = w.match(/^(.*)플$/))) push(m[1] + "프다");
        if ((m = w.match(/^(.*)될$/))) push(m[1] + "되다");
        if ((m = w.match(/^(.*)질$/))) push(m[1] + "지다");
        if ((m = w.match(/^(.*)면$/))) { push(m[1] + "다"); push(m[1]); if (/으$/.test(m[1])) { push(m[1].slice(0, -1) + "다"); push(m[1].slice(0, -1)); } }
        if ((m = w.match(/^(.*)고$/)) && w.length > 1) push(m[1] + "다");
        if ((m = w.match(/^(.*)게$/))) { push(m[1] + "다"); push(m[1] + "하다"); }
        if ((m = w.match(/^(.*)히$/))) push(m[1] + "하다");
        if ((m = w.match(/^(.*)이$/)) && w.length > 2) push(m[1] + "하다");
        if ((m = w.match(/^(.*)지$/)) && w.length > 1) { push(m[1] + "다"); push(m[1]); }
        if ((m = w.match(/^(.*)러$/))) push(m[1] + "다");
        if ((m = w.match(/^(.*)어$/)) && w.length > 1) push(m[1] + "다");
        if ((m = w.match(/^(.*)을$/)) && w.length > 1) push(m[1] + "다");
        if ((m = w.match(/^(.*)한$/)) && w.length > 2) push(m[1] + "하다");
        var particles = ["에서는", "에서", "에게", "한테", "으로", "까지", "부터", "처럼", "보다", "께서", "이나", "마다", "쯤", "씩", "은", "는", "이", "가", "을", "를", "에", "와", "과", "도", "만", "의", "로", "나"];
        for (var pi = 0; pi < particles.length; pi++) {
          var p = particles[pi];
          if (w.length > p.length && w.slice(-p.length) === p) {
            var stem = w.slice(0, w.length - p.length);
            push(stem); push(stem + "다"); push(stem + "하다");
            if (IRREG_KO[stem]) push(IRREG_KO[stem]);
          }
        }
        if (w.length > 1 && w.slice(-1) === "들") push(w.slice(0, -1));
      }
      function lemmaVariantsKO(w) {
        var out = [];
        function push(x) { if (x && x !== w && out.indexOf(x) < 0 && out.length < 48) out.push(x); }
        koVariantsOnce(w, push);
        var first = out.slice();
        for (var i = 0; i < first.length; i++) koVariantsOnce(first[i], push);
        var second = out.slice();
        for (var j = 0; j < second.length; j++) koVariantsOnce(second[j], push);
        return out;
      }


      /* ===== 全面自查补齐（2026-12）：英法韩词表缺口补录——正文实词与功能词，划词/搜词均可查 ===== */
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_EN*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_FR*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /*1a-shard:WORD_TABLE_KO*/
      /* ===== 记词规则加工：按各语言特点给词条补信息（英语可数性/复数 · 法语冠词/性/复数 · 韩语汉字词汉字） =====
         在 lookupWordEntry 的唯一出口加工，弹窗、搜词、文末生词汇总三处同时生效。 */
      var EN_UNCOUNT = {};
      "information advice equipment research evidence knowledge progress traffic furniture luggage baggage news money water air music homework machinery scenery poetry software hardware weather health wealth anger beauty courage education electricity energy power gas oil rice bread milk tea coffee wine beer sugar salt flour gold silver iron steel wood paper smoke dust rain snow ice fire light sound oxygen nitrogen carbon".split(" ").forEach(function (w) { EN_UNCOUNT[w] = 1; });
      /*1a-shard:EN_IRREG_PL*/
      function enPlural(w) {
        if (EN_IRREG_PL[w]) return EN_IRREG_PL[w];
        if (/(s|x|z|ch|sh)$/.test(w)) return w + "es";
        if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ies";
        if (/o$/.test(w)) return w + "s";
        if (/fe?$/.test(w)) return w + "s";
        return w + "s";
      }
      var FR_GENDER = {};
      (function () {
        var M = "achat:m acier:m adversaire:m aliment:m allie:m animal:m appel:m archeologue:m atelier:m attentat:m auteur:m avenir:m bassin:m budget:m camion:m centieme:m chauffage:m chercheur:m chiffre:m chirurgien:m chomage:m chrono:m coeur:m confrere:m danger:m desert:m diplomate:m empereur:m emploi:m espoir:m fer:m ferment:m gouvernement:m habitant:m hommage:m kilo:m livre:m marche:m mausolee:m modele:m mois:m moment:m monument:m petrole:m petrolier:m pionnier:m poids:m president:m proces:m professeur:m quart:m quartier:m racisme:m rapport:m recul:m rechauffement:m secret:m secteur:m sida:m sort:m statut:m survivant:m syndicat:m titre:m traitement:m travailleur:m trimestre:m vehicule:m vetement:m virus:m voisin:m million:m partisan:m patient:m secouriste:m etoffement:m particulier:m";
        var F = "agence:f allocution:f annee:f antilope:f armee:f armure:f arrivee:f association:f attention:f avance:f baisse:f caisse:f captivite:f ceremonie:f chance:f chasse:f consequence:f conservation:f consommation:f constitution:f cooperation:f corne:f couleur:f couverture:f crise:f decennie:f decision:f decouverte:f demission:f dignite:f dinde:f ecaille:f election:f emigration:f emotion:f enquete:f espece:f essence:f extinction:f fabrication:f flotte:f fois:f fonte:f frontiere:f hausse:f immatriculation:f incitation:f independance:f inondation:f interruption:f invention:f justice:f liste:f manifestation:f mesure:f medaille:f natation:f negociation:f nouvelle:f occasion:f opposition:f organisation:f participation:f peninsule:f personne:f planete:f plaque:f poitrine:f presence:f production:f progression:f promotion:f protection:f prouesse:f recolte:f reduction:f reintroduction:f relation:f reproduction:f sanction:f sante:f science:f seconde:f serie:f situation:f tente:f tension:f tete:f tombe:f urne:f vente:f version:f victime:f voiture:f nage:f dynamique:f mort:f";
        (M + " " + F).split(/\s+/).forEach(function (pair) { var i = pair.lastIndexOf(":"); if (i > 0) FR_GENDER[pair.slice(0, i)] = pair.slice(i + 1); });
      })();
      "banque:f catastrophe:f queue:f facon:f maison:f creme:f puree:f farce:f television:f vanille:f photo:f matin:m silence:m souvenir:m pain:m rayon:m relais:m jeu:m voyage:m bonus:m signe:m siecle:m colon:m dessert:m haricot:m employe:m kilometre:m village:m champion:m public:m manifestant:m homme:m".split(/\s+/).forEach(function (pair) { var i = pair.lastIndexOf(":"); if (i > 0) FR_GENDER[pair.slice(0, i)] = pair.slice(i + 1); });
      function frGenderGuess(w) {
        if (/(tion|sion|té|ité|ure|ie|ence|ance|ée|ette|esse|ade|ine|ère|euse)$/.test(w)) return "f";
        if (/(age|eau|isme|ier|et|ot|ail|ège|ème|acle|al)$/.test(w)) return "m";
        if (/eur$/.test(w)) return "m";
        return null;
      }
      function frPlural(w) {
        if (/(s|x|z)$/.test(w)) return w;
        if (/(eau|au|eu)$/.test(w)) return /^(pneu|bleu|landau)$/.test(w) ? w + "s" : w + "x";
        if (/al$/.test(w)) return /^(bal|carnaval|festival|recital|regal|chacal|pal)$/.test(w) ? w + "s" : w.slice(0, -2) + "aux";
        if (/ail$/.test(w)) return /^(travail|corail|vitrail|email|soupirail|vantail|bail)$/.test(w) ? w.slice(0, -3) + "aux" : w + "s";
        if (/ou$/.test(w)) return /^(bijou|caillou|chou|genou|hibou|joujou|pou)$/.test(w) ? w + "x" : w + "s";
        return w + "s";
      }
      function frSingular(w) {
        if (/aux$/.test(w)) { var a = w.slice(0, -3) + "al"; if (langWordTable(LANGS.fr.code)[a]) return a; var b = w.slice(0, -3) + "ail"; if (langWordTable(LANGS.fr.code)[b]) return b; return null; }
        if (/eaux$/.test(w)) { var c = w.slice(0, -1); return langWordTable(LANGS.fr.code)[c] ? c : null; }
        if (/s$/.test(w)) { var d = w.slice(0, -1); return langWordTable(LANGS.fr.code)[d] ? d : null; }
        if (/x$/.test(w)) { var e = w.slice(0, -1); return langWordTable(LANGS.fr.code)[e] ? e : null; }
        return null;
      }
      /* 俄语词形还原：去掉格/数/时态词尾回到词典形（名词主格单数、动词不定式），ё/е 互换也作候选 */
      function lemmaVariantsRU(w) {
        var out = [];
        function push(x) { if (x && x !== w && x.length >= 2 && out.indexOf(x) < 0 && out.length < 48) out.push(x); }
        if (w.indexOf("ё") >= 0) push(w.replace(/ё/g, "е"));
        if (w.indexOf("е") >= 0) push(w.replace(/е/g, "ё"));
        var core = w;
        if (/ся$/.test(core)) { core = core.slice(0, -2); push(core); }
        var ends = ["иями", "ыми", "ими", "ями", "ами", "ого", "его", "ому", "ему", "аться", "иться", "ешься", "ется", "емся", "етесь", "утся", "ются", "ала", "али", "ало", "ила", "или", "ило", "ела", "ели", "ов", "ев", "ей", "ой", "ал", "ил", "ел", "ит", "ат", "ят", "ешь", "ете", "ет", "ем", "ут", "ют", "ть", "ти", "а", "я", "у", "ю", "е", "и", "ы", "о", "м", "х", "л", "ла", "ло", "ли"];
        for (var i = 0; i < ends.length; i++) {
          var e = ends[i];
          if (core.length > e.length + 1 && core.slice(-e.length) === e) {
            var stem = core.slice(0, -e.length);
            push(stem);
            push(stem + "а"); push(stem + "я"); push(stem + "о"); push(stem + "е");
            push(stem + "ть"); push(stem + "ти"); push(stem + "ать"); push(stem + "ить"); push(stem + "еть"); push(stem + "ый"); push(stem + "ая"); push(stem + "ое"); push(stem + "й");
            push(stem + "ь");
          }
        }
        /* 形容词词尾归一：任意格/性/数形式 → 主格单数阳性 -ый/-ой/-ий */
        var adjEnds = ["ыми", "ими", "ого", "его", "ому", "ему", "ая", "яя", "ое", "ее", "ые", "ие", "ой", "ый", "ий", "ым", "ом", "ей", "ую", "юю", "ых", "их"];
        for (var j = 0; j < adjEnds.length; j++) {
          var ae = adjEnds[j];
          if (core.length > ae.length + 1 && core.slice(-ae.length) === ae) {
            var as = core.slice(0, -ae.length);
            push(as + "ый"); push(as + "ой"); push(as + "ий"); push(as + "ая"); push(as + "ое");
          }
        }
        /* 属格复数零词尾（книг→книга）与 беглый гласный（ошибок→ошибка） */
        push(core + "а"); push(core + "я");
        if (/ок$/.test(core)) push(core.slice(0, -2) + "ка");
        if (/ей$/.test(core)) push(core.slice(0, -2) + "ь");
        if (/ов$/.test(core)) push(core.slice(0, -2));
        return out;
      }


function lemmaVariantsES(w) {
  var out = [];
  function push(x) { if (x && x !== w && x.length >= 2 && out.indexOf(x) < 0 && out.length < 48) out.push(x); }
  var core = w;
  /* 反身动词：先剥 -se（levantarse→levantar 的屈折形如 levantan→levanta… 由后续规则处理；此处处理带 se 的原形/分词） */
  if (/se$/.test(core) && core.length > 4) { core = core.slice(0, -2); push(core); }
  /* -mente 副词 → 形容词阴性/阳性 */
  if (/mente$/.test(core) && core.length > 6) { var adv = core.slice(0, -5); push(adv); push(adv.slice(0, -1) + "o"); }
  /* 复数 → 单数 */
  if (/ces$/.test(core)) { push(core.slice(0, -3) + "z"); push(core.slice(0, -2)); }
  if (/es$/.test(core) && core.length > 4) { var s1 = core.slice(0, -2); push(s1); if (/c$/.test(s1)) push(s1.slice(0, -1) + "z"); }
  if (/s$/.test(core) && core.length > 3) push(core.slice(0, -1));
  /* 形容词/名词阴性、复数 → 阳性单数 */
  if (/as$/.test(core)) push(core.slice(0, -2) + "o");
  if (/os$/.test(core)) push(core.slice(0, -2) + "o");
  if (/a$/.test(core) && core.length > 3) push(core.slice(0, -1) + "o");
  /* 不规则分词 -ierto → -rir（abierto→abrir, descubierto→descubrir） */
  if (/ierto$/.test(core)) push(core.slice(0, -5) + "rir");
  /* 动词屈折 → 不定式：剥词尾得词干，再接 -ar/-er/-ir，并处理茎变 e→ie、o→ue、e→i 与 g 硬音 */
  var ends = ["abamos", "abais", "aban", "abas", "asteis", "ando", "iendo", "ados", "adas", "idos", "idas", "ado", "ido", "ada", "ida", "aron", "aste", "aba", "aria", "arias", "arian", "are", "ares", "aran", "aras", "aremos", "amos", "emos", "imos", "eis", "ais", "is", "an", "en", "as", "es", "ia", "ias", "ian", "a", "e", "o"];
  for (var i = 0; i < ends.length; i++) {
    var e = ends[i];
    if (core.length > e.length + 1 && core.slice(-e.length) === e) {
      var stem = core.slice(0, -e.length);
      push(stem + "ar"); push(stem + "er"); push(stem + "ir");
      var stIe = stem.replace("ie", "e"); if (stIe !== stem) { push(stIe + "ar"); push(stIe + "er"); push(stIe + "ir"); }
      var stUe = stem.replace("ue", "o"); if (stUe !== stem) { push(stUe + "ar"); push(stUe + "er"); push(stUe + "ir"); }
      var stI = stem.replace(/i([^i]*)$/, "e$1"); if (stI !== stem) { push(stI + "ir"); push(stI + "uir"); }
      if (/g$/.test(stem)) { push(stem + "uir"); }
      if (/c$/.test(stem)) { push(stem.slice(0, -1) + "cer"); push(stem.slice(0, -1) + "cir"); }
    }
  }
  return out;
}

function lemmaVariantsIT(w) {
  var out = [];
  function push(x) { if (x && x !== w && x.length >= 2 && out.indexOf(x) < 0 && out.length < 60) out.push(x); }
  var core = w;
  /* 反身不定式：avvicinarsi → avvicinare */
  if (/(arsi|ersi|irsi)$/.test(core) && core.length > 5) push(core.slice(0, -2) + "e");
  if (/si$/.test(core) && core.length > 4) push(core.slice(0, -2));
  /* -mente 副词 → 形容词 */
  if (/mente$/.test(core) && core.length > 7) { var adv = core.slice(0, -5); push(adv); if (/a$/.test(adv)) push(adv.slice(0, -1) + "o"); }
  /* 最高级 -issimo → 形容词原级 */
  var sup = ["issima", "issime", "issimo", "issimi"];
  for (var si2 = 0; si2 < sup.length; si2++) { if (core.slice(-sup[si2].length) === sup[si2]) { var bs = core.slice(0, -sup[si2].length); push(bs + "o"); push(bs + "a"); push(bs + "e"); } }
  /* 阴性职业 -trice → -tore */
  if (/trice$/.test(core)) push(core.slice(0, -5) + "tore");
  /* 复数/阴性 → 阳性单数：处理 -che/-ghe/-chi/-ghi/-ci/-gi 的硬音拼写 */
  if (/che$/.test(core)) push(core.slice(0, -3) + "ca");
  if (/ghe$/.test(core)) push(core.slice(0, -3) + "ga");
  if (/chi$/.test(core)) push(core.slice(0, -3) + "co");
  if (/ghi$/.test(core)) push(core.slice(0, -3) + "go");
  if (/ci$/.test(core) && core.length > 3) { push(core.slice(0, -2) + "co"); push(core.slice(0, -2) + "ce"); }
  if (/gi$/.test(core) && core.length > 3) { push(core.slice(0, -2) + "go"); push(core.slice(0, -2) + "ge"); }
  if (/ii$/.test(core)) push(core.slice(0, -2) + "io");
  if (/i$/.test(core) && core.length > 2) { push(core.slice(0, -1) + "o"); push(core.slice(0, -1) + "e"); push(core.slice(0, -1) + "a"); }
  if (/e$/.test(core) && core.length > 3) { push(core.slice(0, -1) + "a"); push(core.slice(0, -1) + "o"); }
  if (/a$/.test(core) && core.length > 3) push(core.slice(0, -1) + "o");
  /* 动词屈折 → 不定式：剥词尾得词干，再接 -are/-er/-ire，并处理茎变 ie→e、uo→o 与 g/c 硬音 */
  var ends = ["eranno", "erebbe", "erei", "erai", "eremo", "erete", "arono", "avamo", "avate", "avano", "evamo", "evate", "evano", "ivamo", "ivate", "ivano", "ando", "endo", "ato", "uto", "ito", "ata", "uta", "ita", "ati", "uti", "iti", "ate", "ete", "ite", "avo", "evo", "ivo", "ava", "eva", "iva", "avi", "evi", "ivi", "ano", "ono", "iamo", "iate", "are", "ere", "ire", "ò", "é", "ì", "a", "e", "i", "o"];
  for (var i = 0; i < ends.length; i++) {
    var e = ends[i];
    if (core.length > e.length + 1 && core.slice(-e.length) === e) {
      var stem = core.slice(0, -e.length);
      push(stem + "are"); push(stem + "ere"); push(stem + "ire");
      if (stem.indexOf("ie") >= 0) { var stIe = stem.replace("ie", "e"); push(stIe + "are"); push(stIe + "ere"); push(stIe + "ire"); }
      if (stem.indexOf("uo") >= 0) { var stUo = stem.replace("uo", "o"); push(stUo + "are"); push(stUo + "ere"); push(stUo + "ire"); }
      if (/g$/.test(stem)) push(stem + "gere");
      if (/c$/.test(stem)) push(stem + "cere");
    }
  }
  return out;
}


      /*1a-shard:IRREG_DE*/
      delete IRREG_DE["gestorben2"];
      /* 德语词形还原（轻量）：复数（-e/-er/-en/-s 与变音复数查 IRREG）、形容词变格词尾、动词变位（-t/-st/-te 过去时）、ge- 分词与可分动词 ge- 中缀（aus-ge-storben），仍只查德语表 */
      function lemmaVariantsDE(w) {
        var out = [];
        function push(x) { if (x && x !== w && x.length >= 2 && out.indexOf(x) < 0 && out.length < 60) out.push(x); }
        if (IRREG_DE[w]) push(IRREG_DE[w]);
        var core = w;
        /* ge- 开头的过去分词 → 不定式候选 */
        if (core.indexOf("ge") === 0 && core.length > 5) {
          var rest = core.slice(2);
          if (/t$/.test(rest)) { push(rest.slice(0, -1) + "en"); push(rest.slice(0, -2) + "en"); }
          if (/en$/.test(rest)) push(rest);
        }
        /* 可分动词 ge- 中缀分词：ausgestorben → aussterben、eingestellt → einstellen */
        var seps = ["zusammen", "weiter", "bereit", "aus", "auf", "ein", "an", "ab", "vor", "nach", "mit", "dazu", "zuruck", "teil", "statt", "weg", "bei", "her", "hin", "los"];
        for (var si = 0; si < seps.length; si++) {
          var sep = seps[si];
          if (core.indexOf(sep + "ge") === 0 && core.length > sep.length + 4) {
            var r2 = core.slice(sep.length + 2);
            push(sep + r2);
            if (/t$/.test(r2)) push(sep + r2.slice(0, -1) + "en");
            if (/en$/.test(r2)) push(sep + r2);
          }
        }
        /* 弱变化过去时 -te / -ete → 不定式 */
        if (/ete$/.test(core)) push(core.slice(0, -3) + "en");
        if (/te$/.test(core)) push(core.slice(0, -2) + "en");
        /* 三单 -t、二单 -st → 不定式 */
        if (/t$/.test(core) && core.length > 3) { push(core + "en"); push(core.slice(0, -1) + "en"); }
        if (/st$/.test(core)) push(core.slice(0, -2) + "en");
        /* 复数与形容词变格词尾 → 原形候选 */
        if (/ern$/.test(core)) push(core.slice(0, -1));
        if (/en$/.test(core)) { push(core.slice(0, -2)); push(core.slice(0, -2) + "e"); }
        if (/es$/.test(core)) push(core.slice(0, -2));
        if (/em$/.test(core)) push(core.slice(0, -2));
        if (/er$/.test(core)) push(core.slice(0, -2));
        if (/e$/.test(core)) { push(core.slice(0, -1)); push(core + "n"); push(core + "en"); }
        if (/s$/.test(core)) push(core.slice(0, -1));
        if (/n$/.test(core)) push(core.slice(0, -1));
        return out;
      }
      var KO_HANJA = {};
      (function () {
        var H = "가격:價格 가정:家庭 가족:家族 강:江 건강:健康 결과:結果 경보:警報 계획:計劃 고속열차:高速列車 공기:空氣 공부:工夫 과학:科學 과학자:科學者 관심:關心 광장:廣場 교실:敎室 권:卷 근처:近處 금요일:金曜日 급식:給食 기분:氣分 기상청:氣象廳 기술:技術 대피:待避 대회:大會 동물:動物 문제:問題 문화:文化 미래:未來 반찬:飯饌 발사장:發射場 방:房 배추:白菜 부담:負擔 부모님:父母 비료:肥料 사진:寫眞 생활:生活 선생님:先生 세계:世界 시간:時間 시장:市場 시험:試驗 십일월:十一月 안전:安全 열차:列車 영양사:營養師 예정:豫定 오전:午前 오후:午後 우산:雨傘 우유:牛乳 운동장:運動場 운전:運轉 의사:醫師 이동:移動 이유:理由 이주일:二週日 일본:日本 일요일:日曜日 자기:自己 자동차:自動車 작년:昨年 재료:材料 전국:全國 전기:電氣 전문가:專門家 점심:點心 정보:情報 정부:政府 제일:第一 주말:週末 주인:主人 주차장:駐車場 준비:準備 직원:職員 질문:質問 질서:秩序 채소:菜蔬 책:冊 책상:冊床 초등학생:初等學生 학교:學校 학생:學生 한국:韓國 화면:畫面 회사:會社 후:後 게시판:揭示板 도시:都市 도서관:圖書館 도심:都心 명:名 자원봉사자:自願奉仕者 참가자:參加者 창고:倉庫 충전:充電 탐사선:探査船 번:番 부산:釜山 주위:周圍 영상:映像 모양:模樣 공부하다:工夫 대답하다:對答 대피하다:待避 등록하다:登錄 발표하다:發表 보호하다:保護 분리하다:分離 사용하다:使用 소개하다:紹介 시험하다:試驗 안전하다:安全 약속하다:約束 이동하다:移動 정하다:定 조심하다:操心 질문하다:質問 참가하다:參加 충전하다:充電 확인하다:確認 준비하다:準備 인사하다:人事 여행하다:旅行 건강하다:健康 중요하다:重要 지원하다:支援 계속되다:繼續 위험하다:危險 예정이다:豫定 음료수:飮料水 연기:煙 연구:硏究 연구하다:硏究 여행:旅行 지진:地震 연습:練習 지하철:地下鐵 동물원:動物園 위해:爲 십:十";
        H.split(/\s+/).forEach(function (pair) { var i = pair.lastIndexOf(":"); if (i > 0) KO_HANJA[pair.slice(0, i)] = pair.slice(i + 1); });
      })();
      "지역:地域 봉사:奉仕 경제:經濟 시대:時代 활동:活動 언어:言語 영화:映畵 인기:人氣 필요:必要 응원:應援 단위:單位 문화유산:文化遺産 고속도로:高速道路 특보:特報 남부:南部 호우:豪雨 유리:琉璃 생강:生薑 기억:記憶 운동:運動 신문:新聞 거실:居室 인상:印象 목표:目標 지난해:昨年 휴게:休憩 한국인:韓國人".split(/\s+/).forEach(function (pair) { var i = pair.lastIndexOf(":"); if (i > 0) KO_HANJA[pair.slice(0, i)] = pair.slice(i + 1); });
      function enrichEn(ent, k) {
        if (posKindOf(ent.pos) !== "n") return;
        var sing = null;
        if (/ies$/.test(k)) sing = k.slice(0, -3) + "y"; else if (/(ses|xes|zes|ches|shes)$/.test(k)) sing = k.slice(0, -2); else if (/s$/.test(k) && !/(ss|us|is)$/.test(k)) sing = k.slice(0, -1);
        if (sing && sing !== k && langWordTable(LANGS.en.code)[sing]) ent.pos += " · 复数形式（单数 " + sing + "）";
        else if (EN_UNCOUNT[k]) ent.pos += " · 不可数名词（无复数形式）";
        else ent.pos += " · 可数 · 复数 " + enPlural(k);
      }
      function enrichFr(ent, k) {
        if (posKindOf(ent.pos) !== "n") return;
        var g = FR_GENDER[k] || null, base = k;
        if (!g) { var sg = frSingular(k); if (sg) { base = sg; g = FR_GENDER[sg] || frGenderGuess(sg); if (g) ent.pos += " · 复数形式（单数 " + (g === "f" ? "la " : "le ") + sg + "）"; } }
        if (g && base === k) ent.pos += " · " + (g === "f" ? "阴性" : "阳性") + " · 带冠词记：" + (g === "f" ? "la " : "le ") + k + " · 复数 les " + frPlural(k);
        else if (!g) { var g2 = frGenderGuess(k); if (g2) ent.pos += " · " + (g2 === "f" ? "阴性" : "阳性") + " · 带冠词记：" + (g2 === "f" ? "la " : "le ") + k + " · 复数 les " + frPlural(k); }
      }
      function enrichKo(ent, k) {
        if (KO_HANJA[k]) ent.zh += "（汉字：" + KO_HANJA[k] + "）";
      }
      function enrichEntry(ent, k, lang) {
        if (!ent || !ent.pos) return;
        var f = LANGS[lang] && LANGS[lang].enrich;
        if (f) f(ent, k);
      }
      function lookupWordEntry(word, lang) {
        var kw = keyNorm(word);
        if (!kw || !lang) return null;
        var table = langWordTable(lang);
        function fromTable(k) {
          if (table[k]) { var e = table[k]; var ent = { phon: e[0], zh: e[1], coll: e[2], pos: e[3] || posOf(k, lang), base: k }; enrichEntry(ent, k, lang); return ent; }
          return null;
        }
        var hit = fromTable(kw);
        if (hit) return hit;
        /* 词形还原：复数、动词屈折、副词 -ly、比较级/最高级、法语阴阳性与复数（仍只在本语言表内） */
        var variants = langOf(lang).lemma(kw);
        for (var v = 0; v < variants.length; v++) {
          hit = fromTable(variants[v]);
          if (hit) return hit;
        }
        return null;
      }
      /* 词性：新词条自带第 4 项；旧词条查 POS 表；再兜底按构词推断（标注为推断） */
      var POS_MAP_EN = {}, POS_MAP_FR = {};
      function posOf(k, lang) {
        var m = window[langOf(lang).posMap] || POS_MAP_EN;
        if (m[k]) return m[k];
        return inferPOS(k, lang);
      }
      function inferPOSJa(w) { return "词性见词条（日语）"; }
      function inferPOSKo(w) { if (/하다$/.test(w)) return "动词 v.（하다 型）"; if (/다$/.test(w)) return "动词/形容词 v./adj."; return "词性见词条（韩语）"; }
      function inferPOSRu(w) {
        if (/^(в|на|из|к|с|по|для|от|у|за|о|об|около|после|перед|между|через|до|без|над|под|про|при)$/.test(w)) return "介词 prép.";
        if (/^(и|а|но|что|чтобы|если|или|когда|потому)$/.test(w)) return "连词 conj.";
        if (/(ость|ение|ание|ство|тель|ник|ка|ок|ец|ица)$/.test(w)) return "名词 n.";
        if (/(ый|ая|ое|ые|ой|ий|ого|его|ому|ему|ым|ом|ей|ую|юю)$/.test(w)) return "形容词 adj.";
        if (/(ать|ять|ить|еть|аться|иться|еться)$/.test(w)) return "动词 v.（不定式）";
        if (/(о|е)$/.test(w) && w.length > 3) return "词性待定（结合原句推断）";
        return "词性待定（结合原句推断）";
      }
      function inferPOSEs(w) {
        if (/^(el|la|los|las|un|una|unos|unas)$/.test(w)) return "冠词 dét.";
        if (/^(de|a|en|con|para|por|sin|sobre|entre|hasta|desde|tras|ante|bajo|hacia)$/.test(w)) return "介词 prép.";
        if (/^(que|y|e|o|u|pero|sino|si|porque|aunque|cuando|mientras)$/.test(w)) return "连词 conj.";
        if (/(cion|sion|dad|tad|miento|aje|ez|eza)$/.test(w)) return "名词 n.";
        if (/(mente)$/.test(w)) return "副词 adv.";
        if (/(ar|er|ir)$/.test(w)) return "动词 v.（不定式）";
        if (/(oso|osa|able|ible|al|ico|ica|ivo|iva|ario|aria|nte)$/.test(w)) return "形容词 adj.";
        return "词性待定（结合原句推断）";
      }
      function inferPOSIt(w) {
        if (/^(il|lo|la|i|gli|le|un|uno|una)$/.test(w)) return "冠词 dét.";
        if (/^(di|a|da|in|con|su|per|tra|fra|del|dello|della|nel|nello|nella|sul|sullo|sulla|al|allo|alla|dal|dallo|dalla)$/.test(w)) return "介词 prép.";
        if (/^(che|e|o|ma|se|perche|mentre|quando|come)$/.test(w)) return "连词 conj.";
        if (/(zione|zioni|sione|mento|ezza|ismo|eria|ista|tore|trice)$/.test(w)) return "名词 n.";
        if (/(mente)$/.test(w)) return "副词 adv.";
        if (/(are|ere|ire)$/.test(w)) return "动词 v.（不定式）";
        if (/(oso|osa|abile|ibile|ico|ica|ario|aria|ivo|iva|ale|nte)$/.test(w)) return "形容词 adj.";
        return "词性待定（结合原句推断）";
      }
      function inferPOSDe(w) {
        if (/^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|jeder|jede|jeden|jedem|jedes)$/.test(w)) return "冠词 dét.";
        if (/^(in|an|auf|aus|von|zu|mit|fur|bei|nach|vor|uber|unter|zwischen|gegen|ohne|um|durch|seit|wegen|trotz|innerhalb|rund|per)$/.test(w)) return "介词 prép.";
        if (/^(und|oder|aber|denn|dass|wenn|ob|weil|damit|als|bis)$/.test(w)) return "连词 conj.";
        if (/^(ich|er|sie|es|wir|man|wer|sich|ihnen|ihn|uns|mir|dir)$/.test(w)) return "代词 pron.";
        if (/(ung|heit|keit|schaft|nis|tat)$/.test(w)) return "名词 n.";
        if (/(lich|isch|ig|bar|los|sam|haft)$/.test(w)) return "形容词 adj.";
        if (/(en|ern|eln)$/.test(w) && w.length > 3) return "动词 v.（不定式）";
        if (/(st|t)$/.test(w) && w.length > 3) return "动词 v.（变位形式，结合原句推断）";
        return "词性待定（结合原句推断）";
      }
      function inferPOSFr(w) {
        if (/^(le|la|les|un|une|des|du|au|aux|ce|cette|ces)$/.test(w)) return "冠词 dét.";
        if (/(tion|sion|té|age|ment|ance|ence|ité|eur|euse|iste)$/.test(w)) return "名词 n.";
        if (/(er|ir|re|oir)$/.test(w)) return "动词 v.（不定式）";
        if (/(ment)$/.test(w)) return "副词 adv.";
        if (/(eux|euse|if|ive|able|ible|al|ale|ique|aire|ois|oise)$/.test(w)) return "形容词 adj.";
        return "词性待定（结合原句推断）";
      }
      function inferPOSEn(w) {
        if (/^(the|a|an)$/.test(w)) return "冠词 art.";
        if (/(ly)$/.test(w) && !/^(fly|reply|apply|supply|imply)$/.test(w)) return "副词 adv.";
        if (/(tion|sion|ness|ity|ment|ance|ence|er|or|ist|ism|ship|age|dom|cy)$/.test(w)) return "名词 n.";
        if (/(ous|ive|al|ic|ful|less|able|ible|ent|ant|ary|ory|ish|ese)$/.test(w)) return "形容词 adj.";
        if (/(ise|ize|ify|ate|en)$/.test(w)) return "动词 v.";
        if (/(ing)$/.test(w)) return "动词 v.（-ing 形式）";
        if (/(ed)$/.test(w)) return "动词 v.（过去式/过去分词）";
        return "词性待定（结合原句推断）";
      }
      function inferPOS(w, lang) {
        var f = langOf(lang).inferPos;
        return f ? f(w) : inferPOSEn(w);
      }
      /* ===== 旧词条词性补录（紧凑编码：N 名词 V 动词 A 形容词 D 副词 P 介词 R 冠词/限定词 J 代词 C 连词 X 专名/其他） ===== */
      (function () {
        var LABEL = { N: "名词 n.", V: "动词 v.", A: "形容词 adj.", D: "副词 adv.", P: "介词 prép.", R: "冠词/限定词 dét.", J: "代词 pron.", C: "连词 conj.", X: "专有名词/缩略" };
        function fill(map, str) {
          str.split(/\s+/).forEach(function (pair) {
            var i = pair.lastIndexOf(":");
            if (i > 0) map[pair.slice(0, i)] = LABEL[pair.slice(i + 1)] || pair.slice(i + 1);
          });
        }
        fill(POS_MAP_EN, "a:R access:N adopt:V alleged:A allocated:V alongside:P amid:P approach:N aviator:N backlog:N behaviour:N billionaire:N billionaires:N birthplace:N blockbuster:N bulletproof:A campaigner:N carbon:N certificate:N certified:A combined:A compared:V compliance:N compromise:V confirm:V conglomerate:N consummate:A coordinate:V core:N credibility:N critical:A crucial:A decade:N demand:N demonstrate:V depict:V depicts:V difference:N disclose:V disrupt:V disrupts:V distribute:V diversified:A divert:V donate:V double:A doubled:V downgrade:V durable:A emission:N emissions:N engage:V entire:A equatorial:A equitably:D equities:N equity:N everlasting:A exceed:V exceeding:V excellence:N exoplanet:N exoplanets:N extended:A extinguish:V extinguished:V extraordinary:A facility:N fisheries:N flow:N fluently:D forecast:N former:A gateway:N giant:N gunpowder:N habitable:A habitat:N habitats:N herald:V heralds:V highlight:V highlighted:V honoured:A hub:N inertia:N infrared:A infrastructure:N initial:A inspect:V installing:V institute:N institution:N insurer:N intended:V investor:N investors:N involve:V ipo:X itinerary:N lengthy:A librarian:N lifelong:A liquidity:N literacy:N literature:N maintenance:N malfunction:N metastatic:A minimise:V minimize:V misidentification:N mistakenly:D monitored:A observable:A occur:V once:D orbit:N outgoing:A outpace:V outpaced:V outstanding:A overcrowding:N overfishing:N overseas:D oversight:N overtake:V panel:N panels:N patriotism:N persist:V phenomenon:N philanthropist:N pilot:N pomp:N praise:V precision:N predatory:A probability:N prolong:V prosperity:N rattled:A receive:V reclaim:V reclaiming:V record:N recover:V removable:A renewable:A resist:V restore:V revolutionise:V ripple:N ripples:N rotate:V roughly:D scathing:A screen:V signage:N slot:N smuggle:V solar:A species:N stability:N star:N startup:N stay:V stipulate:V strain:V strategic:A striking:A surge:N surging:A synchronise:V synchronised:V the:R torque:N total:N totals:V track:V trading:N tumour:N tumours:N unmanned:A unused:A urge:V urgent:A veteran:N vision:N volatility:N warn:V wealth:N whenever:C wrongdoing:N co:X hand:X picked:A split:X second:N next:A generation:N");
        fill(POS_MAP_FR, "achat:N acier:N americain:A americaine:A americains:A animal:N animaux:N annee:N ans:N antilope:N appartenir:V apres:P archeologue:N archeologues:N armee:N armure:N arrivee:N assembler:V atelier:N au:R autrefois:D aux:R baisse:N bassin:N blanc:A blanche:A captivite:N celebre:A centieme:N centiemes:N chasse:N chercheur:N chercheurs:N chez:P chiffre:N chiffres:N chrono:N concerne:A concernee:A concernees:A confrere:N connait:V connaitre:V consacrer:V contre:P corne:N cornes:N danger:N davantage:D decennie:N decouverte:N decouvrir:V dernier:A derniere:A des:R desert:N deserts:N devant:P disparaitre:V disparue:V donc:C du:R dynamique:N ecaille:N ecailles:N effile:A effilee:A effilees:A electrique:A electriques:A elever:V empocher:V en:P entier:A entiere:A espece:N est:V estime:A eteint:A eteinte:A etoffement:N fabrication:N fer:N fin:A fine:A fines:A fois:N fonte:N forger:V funeraire:A hausse:N haussiere:A hybrides:N immatriculation:N immatriculations:N immense:A incitation:N incontrole:A incontrolee:A jamais:D kilo:N kilos:N la:R le:R les:R librement:D liste:N livre:N livrer:V marche:N mausolee:N mauvais:A mauvaise:A medaille:N medailles:N menace:A menacee:A modele:N mois:N mondiaux:N monument:N mort:N nage:N nages:N natation:N neuf:A neuve:A neuves:A occasion:N officiellement:D onze:X parcourir:V particulier:N particuliers:N patiemment:D peninsule:N perdre:V perforer:V planete:N plaque:N plaques:N poids:N portent:V porter:V poursuit:V poursuivre:V premier:A premiere:A pres:P prouesse:N publier:V quart:N rapport:N reconstitue:V reconstituee:V reconstituer:V reculer:V regulierement:D reintroduction:N relativement:D remporter:V reproduction:N reste:V rester:V retour:N sacre:A sante:N sauvage:A seconde:N secondes:N secret:N secrets:N selon:P serie:N seulement:D specialise:A statut:N technique:A tendance:N tete:N thermique:A titre:N tombe:N tombes:N un:R une:R vehicules:N vendus:A ventes:N victime:N vieille:A vieux:A voire:D voiture:N voitures:N");
      })();
      POS_MAP_EN["co found"] = "动词 v."; POS_MAP_EN["hand picked"] = "形容词 adj."; POS_MAP_EN["split second"] = "名词 n.（短语）"; POS_MAP_EN["next generation"] = "名词 n.（短语）";
      /* 2026-12 法语新篇词性补录 */
      (function () { var M = { sanction:"N", sanctions:"N", allie:"N", allies:"N", flotte:"N", fantome:"N", petrole:"N", petrolier:"N", petroliers:"N", diplomate:"N", diplomates:"N", caisse:"N", caisses:"N", renflouer:"V", negociation:"N", negociations:"N", avenir:"N", kremlin:"X", sort:"N", hommage:"N", attentat:"N", ceremonie:"N", dignite:"N", emotion:"N", enquete:"N", racisme:"N", inondation:"N", inondations:"N", tente:"N", tentes:"N", deplace:"A", deplacee:"A", deplacees:"A", matelas:"N", couverture:"N", couvertures:"N", mouille:"A", potable:"A", quartier:"N", quartiers:"N", humanitaire:"A", secouriste:"N", secouristes:"N", pirogue:"N", survivant:"N", survivants:"N", emigration:"N", nouvelle:"N", nouvelles:"N", chirurgien:"N", pionnier:"N", artificiel:"A", poitrine:"N", patient:"N", espoir:"N", malade:"A", malades:"N", frontiere:"N", camion:"N", camions:"N", gouvernement:"N", habitant:"N", habitants:"N", voisin:"N", otan:"X", tendu:"A", tendues:"A", sida:"N", virus:"N", traitement:"N", traitements:"N", medicament:"N", medicaments:"N", depister:"V", onusida:"X", condamne:"A", innocent:"A", appel:"N", proces:"N", partisan:"N", partisans:"N", adversaire:"N", adversaires:"N", justice:"N", demission:"N", allocution:"N", crise:"N", manifestation:"N", manifestations:"N", opposition:"N", urne:"N", urnes:"N", provisoire:"A", trimestre:"N", recul:"N", consommation:"N", menage:"N", menages:"N", emploi:"N", chomage:"N", syndicat:"N", syndicats:"N", mesure:"N", mesures:"N", impot:"N", impots:"N", thanksgiving:"X", dinde:"N", aliment:"N", recolte:"N", recoltes:"N", promotion:"N", promotions:"N", modeste:"A", budget:"N", depuis:"P", pendant:"P", etre:"V", personne:"N", personnes:"N", million:"N", millions:"N", president:"N" };
        var LABEL = { N: "名词 n.", V: "动词 v.", A: "形容词 adj.", D: "副词 adv.", P: "介词 prép.", R: "冠词/限定词 dét.", J: "代词 pron.", C: "连词 conj.", X: "专有名词/缩略" };
        Object.keys(M).forEach(function (k) { POS_MAP_FR[k] = LABEL[M[k]] || M[k]; });
      })();
      /* 兜底解析：词不在词表时，用所在意群的释义 + 词性推断给出上下文解析，绝不只报「不在词表」 */
      function chunkContextFor(word, sentObj) {
        if (!sentObj || !sentObj.chunks) return null;
        var kw = keyNorm(word);
        for (var i = 0; i < sentObj.chunks.length; i++) {
          if (tokensOf(sentObj.chunks[i][0]).indexOf(kw) >= 0 || jaTextHas(sentObj.chunks[i][0], kw)) return { en: sentObj.chunks[i][0], zh: sentObj.chunks[i][1] };
        }
        return null;
      }
      /* 在指定文章里找包含该词（按完整词元）的句子，用于上下文解析 */
      function findContextSentence(word, article) {
        if (!article) return null;
        var kw = keyNorm(word);
        if (!kw) return null;
        for (var i = 0; i < article.paras.length; i++) {
          var ss = article.paras[i].sents;
          for (var j = 0; j < ss.length; j++) {
            if (tokensOf(ss[j].t).indexOf(kw) >= 0 || jaTextHas(ss[j].t, kw)) return { sent: ss[j], para: i, idx: j };
          }
        }
        return null;
      }
      /* 说明选中词在本句中的语法作用：先查限定词/功能词表，再看它所属的本文词块 */
      /*1a-shard:FR_ROLE*/
      /*1a-shard:EN_ROLE*/
      /*1a-shard:KO_ROLE*/

      /*1a-shard:RU_ROLE*/


/*1a-shard:ES_ROLE*/

/*1a-shard:IT_ROLE*/


      /*1a-shard:DE_ROLE*/
      function contextRole(word, lang, sentObj) {
        var kw = keyNorm(word);
        var table = window[langOf(lang).roleTable] || EN_ROLE;
        if (table[kw]) return table[kw];
        if (sentObj && sentObj.phrases) {
          for (var i = 0; i < sentObj.phrases.length; i++) {
            if (tokensOf(sentObj.phrases[i][0]).indexOf(kw) >= 0 || jaTextHas(sentObj.phrases[i][0], word)) {
              return "它是词块「" + sentObj.phrases[i][0] + "」的组成部分，整个词块在本句中表示「" + sentObj.phrases[i][1] + "」，不能逐词拆开理解。";
            }
          }
        }
        return "";
      }
      /* 本句中的具体意思：优先取本句词块里对该词/词组的说明，其次取词表义项 */
      function contextMeaning(word, sentObj, entry) {
        var kw = keyNorm(word);
        if (sentObj && sentObj.phrases) {
          for (var i = 0; i < sentObj.phrases.length; i++) {
            if (tokensOf(sentObj.phrases[i][0]).indexOf(kw) >= 0 || jaTextHas(sentObj.phrases[i][0], word)) {
              return "在词块「" + sentObj.phrases[i][0] + "」里：" + sentObj.phrases[i][1] + (sentObj.phrases[i][2] ? " " + sentObj.phrases[i][2] : "");
            }
          }
        }
        return entry ? entry.zh : "";
      }

      /* ============ 词组「为什么可以这样用」数据 ============
         只收录词组、习语和熟词偏义的条目：组成词都眼熟、合起来的意思却不常见。
         每条讲清三件事：字面意思、出处或引申过程、在本文语境里为什么是这个意思。
         普通单个生词不配这一节。键在载入时用 keyNorm 归一化，与词组原文对应。 */
      var PHRASE_WHY = {};
      [
        ["pull no punches", "字面是「出拳不收力」。源自拳击：pull a punch 指拳头临击中前收住势头、手下留情；pull no punches 就是一拳都不收。引申到言论上，就是批评时毫不留情、直话直说。本文里参议员们质询黄仁勋毫不客气，所以用它形容「火力全开」。"],
        ["round the clock", "字面是「绕着时钟走满一圈」：时针走满 12 小时、昼夜两圈就是一整天。由此引申为「24 小时不停地」。本文说交易所将全天候交易，round the clock trading 就是全天不间断的交易。"],
        ["kick off", "字面是「把球踢出去」，源自足球、橄榄球的开球动作：一场比赛由开球正式开始。引申后，会议、活动、项目「开始、启动」都可以说 kick off。本文的交易时段改革本周日启动，正是这个用法。"],
        ["tech-heavy", "heavy 在这里不是「重」，而是「占比大、偏重于……」，就像投资组合 heavy in tech 表示科技股仓位重。tech-heavy 指科技股占比特别高，纳斯达克正是科技股云集，所以这样形容它。"],
        ["make a difference", "difference 字面是「差别」，但 make a difference 是固定说法：做出的事「造成了不同」，即起了作用、产生了影响。本文说新规对早已用平台交易的散户「不会有太大影响」，用的就是这个引申义。"],
        ["hit a record high", "hit 在这里不是「打」，而是「达到（某个数值或水平）」，如 hit 100 degrees（温度达到 100 度）。价格、人数「创下历史新高」，就是数值一路冲到并触及了纪录线：hit a record high。"],
        ["banking giant", "giant 字面是「巨人」，引申为某个行业里体量庞大、举足轻重的机构，即「巨头」。UBS 是全球最大的财富管理机构之一，报道称它 banking giant（银行业巨头），取的正是「巨人般庞大」这层比喻。"],
        ["blast off", "blast 是「爆炸、喷射」，off 表示「脱离（地面）」。火箭点火时靠尾部喷出的气流冲离发射台，所以升空就叫 blast off。本文望远镜随火箭发射升空，正是这个字面场景。"],
        ["a giant leap forward", "leap 是「跳跃」，a giant leap 是「一大步跨越」。这个说法因 1969 年阿姆斯特朗登月时那句「这是我个人的一小步，却是人类的一大步」（one giant leap for mankind）而广为人知，后来泛指任何巨大的进步。本文形容新望远镜将带来认识上的飞跃。"],
        ["blockbuster", "源自二战：blockbuster 本是英军一种能炸毁整个街区（block）的巨型炸弹。战后好莱坞借它形容「轰动全城」的卖座大片，后来泛指任何现象级的热门事物。本文说的是重磅展览，取「轰动效应」之义。"],
        ["turn away", "字面是「转身走开」，但 turn sb away 是「把来人打发得转身离开」，即拒绝入内、拒之门外。博物馆人满为患时把排队的观众劝退，用的就是这个引申义：不是观众自己转身，而是馆方让人转身离开。"],
        ["go on sale", "sale 在这里不是「降价促销」，而是「出售、发售」本身。商品 go on sale 是「开始上市销售」，tickets go on sale 就是「门票开售」。本文门票 7 月开售首日卖出 10 万张，用的是「上市」而非「打折」。"],
        ["in huge numbers", "number 在这里不是「数字、号码」，而是「数量、人数」。in huge numbers 就是「以巨大的数量、大批地」。本文说蓝鳍金枪鱼大批重返这片海域，强调的是数量之多。"],
        ["prey on", "prey 作名词是「猎物」，作动词 prey on 就是「捕食……」。捕食者盯着猎物下手，所以这个短语专指（动物）以……为食。本文大型掠食鱼类捕食小型鱼群，正是字面的捕食关系。"],
        ["in pursuit of", "pursuit 来自动词 pursue（追赶、追逐），字面是「在追逐……的过程中」。追的目标从具体的人、猎物引申到抽象的利润、幸福：in pursuit of profits 就是「一心追逐利润」，in pursuit of happiness（追求幸福）出自美国《独立宣言》。本文批评英伟达「只顾追逐利润」，取的正是这个引申义。"],
        ["centre on", "centre 是「中心」，centre on 就是「以……为中心、围绕……展开」：像圆心一样，所有内容都朝它聚拢。本文听证会围绕芯片是否被转运到中国这一核心问题展开，所以用 centre on。"],
        ["cover-up", "cover 是「盖住」，up 加强「盖严实」。把丑事像盖东西一样捂住，就是 cover-up「掩盖、瞒报」。本文议员警告黄仁勋：他要么是帮忙清理问题的人（clean-up crew），要么是帮忙掩盖问题的人（cover-up crew）——用的是后者。"],
        ["at the centre of", "字面是「在……的中心」，引申为「处于（事件、调查）的核心、焦点位置」：所有线索都指向中心的那一点。本文涉案公司正处于联邦调查的中心，所以用 at the centre of the investigation。"],
        ["the Oracle of Omaha", "Oracle（神谕）是古希腊神庙里传达神意的人，借指能预知未来、说话如预言般应验的智者。巴菲特投资眼光极准、又住在内布拉斯加州的奥马哈，华尔街便尊称他 the Oracle of Omaha——「奥马哈的先知」，是敬称而非迷信。"],
        ["at the helm", "helm 是船的「舵」。at the helm 字面是「站在舵位上掌舵」，船往哪开全看掌舵的人。由此引申为「执掌、领导（公司或机构）」。巴菲特执掌伯克希尔近六十年，正是这艘大船的掌舵人，所以用 at the helm。"],
        ["hand-picked", "字面是「用手一个个挑出来的」，像挑水果那样逐个甄选。引申为「精心挑选的、钦点的」。巴菲特的继任者是他亲自千挑万选的人，所以说 hand-picked successor（钦点接班人）。"],
        ["give away", "away 是「离开（自己）」，give away 就是把东西送得离自己远远的、不再属于自己，即「赠送、捐出」。巴菲特说服其他富豪捐出大半身家，用的就是这个意思；它和「泄露（秘密）」是同一个短语的另一个义项，要看语境。"],
        ["death toll", "toll 的老义是教堂为死者敲的「丧钟」，也指按数收取的量。death toll 就是事故、战争中「被点数出来的死亡人数」。本文用它报告爆炸的死亡人数为 5 人，语气正式、克制，是新闻报道的固定说法。"],
        ["put … at …", "put 在这里不是「放」，而是「估计、定为」：把数字「放」在某个位置上。put the death toll at five 就是官方「将死亡人数定为 5 人」。新闻里报告初步统计时常用这个说法，暗示数字来自估算、可能还会修正。"],
        ["go down", "飞机、飞行器 go down 就是字面的「掉下去」，引申为「坠毁、被击落」。本文说这架 F-16 在海峡上空坠落，美方用 went down 陈述事实；伊朗方面则声称是被击落（downed），用词差异正反映立场不同。"],
        ["friendly fire", "fire 在军事语境里是「炮火、射击」。friendly fire 字面「友好的炮火」实为反讽：打来的炮火来自「自己人」（friendly forces），即误击己方。本文伊朗称这架 F-16 是被另一架 F-16 误击，正是这个军事术语。"],
        ["for one's part", "part 在这里是「（某人）这一方、这一份」。for one's part 就是「就某人这一方而言、至于某人」。本文习近平「就中方而言」作出承诺，与前文金正恩的表态形成对照，所以用 for his part 切换立场。"],
        ["on record", "record 是「记录、档案」。on record 指「有记录可查的」，the strongest on record 就是「有记录以来最强的」——言下之意是和档案里的历史数据比出来的。本文最强厄尔尼诺用的正是这个限定：有据可查。"],
        ["pressure cooker", "pressure cooker 是「高压锅」：密闭加热，内部压力不断累积。把它比作世界，就是热量（高温）和压力（极端天气）同时被闷在锅里、无处释放。本文古特雷斯用它形容厄尔尼诺把本已过热的地球变成高压锅，是形象比喻。"],
        ["stand down", "字面是「站下来、退下」，源自军队、值勤岗位上的「解除岗位」。引申到政坛商界，就是「卸任、退位」。本文拉加德将卸任欧洲央行行长、施瓦布此前已辞任论坛主席，都用 stand down，比 resign 更带「交棒」的意味。"],
        ["herald", "herald 本是古代王室的「传令官」，负责在重大人物到来前高声宣告。作动词就是「预告、标志着……的到来」：新任命 heralds a new start，即像传令官报信一样，宣告论坛新阶段的开启。本文用它点出人事变动的象征意义。"],
        ["front", "front 的本义是「前线、战线」（如 the Western Front 西线）。打仗要分几条战线，处理问题也一样：on geopolitical, economic and climatic fronts 就是「在地缘政治、经济、气候这几条战线上」，即「在这些方面、领域」。本文拉加德列举论坛面临的多方面挑战，用的正是这个军事比喻。"],
        ["split second", "split 是「劈开、分割」，把一秒再劈开，就是「转瞬、一刹那」。split-second 作形容词表示「瞬间发生的、精确到分秒的」。本文机器人靠可视化这些转瞬即逝的动作来优化操作，用的正是「把一秒劈开」的夸张说法。"],
        ["stand at", "stand 在这里不是「站立」，而是数值「处于、停留在（某水平）」：像人站定在一个位置上不动。the human record stands at 2.51 seconds 就是「人类纪录目前为 2.51 秒」。报道统计数据时常用 stand at，比 is 更有「截至目前」的意味。"],
        ["pilot project", "pilot 在这里不是「飞行员」，而是「试点的、先行的」：像领航员先探路一样，先小规模试行、验证可行再推广。pilot project 就是「试点项目」。本文太阳能板先在 100 米轨道上试点三年，正是这个用法；同理 pilot episode 是电视剧的试播集。"],
        ["in action", "action 在这里是「运转、行动的状态」。see sth in action 就是「看它实际运作起来的样子」，而不是看图纸或样品。本文记者去现场看试点项目「实地运行」，用的就是这个意思。"],
        ["make time", "时间不能真造出来，make time 是「硬挤出时间」：从排满的日程里腾挪出一块。学校每周专门「留出时间」让学生阅读，用的就是这个说法——强调时间是刻意安排出来的，不是本来就有空。"],
        ["gateway", "gate 是「大门」，gateway 字面是「门道、出入口」。走进一扇门就进入新世界，所以 gateway 引申为「通向……的门径、入门途径」。本文说流利阅读是通往终身阅读习惯的「大门」，取的正是这个引申义。"],
        ["screen", "screen 作动词源自「用筛子（screen）过一遍」：把不符合的滤掉、把要找的留下。医学和科研里 screen 就是「筛查、逐一检查」。本文团队逐个筛查 17,000 个肿瘤基因组，找可匹配的疗法，用的正是「过筛子」这层意思；它和「屏幕」同形，但来源是筛子。"],
        ["be targeted with", "target 是「靶子」，targeted 就是「瞄准靶子的、定向的」。targeted therapy（靶向治疗）像射箭对准靶心一样，只攻击带特定基因突变的癌细胞。本文说五分之一癌症的 DNA 变化「可以用现有靶向疗法对付」，取的正是「瞄准」之义。"],
        ["striking", "strike 是「击打」，striking 的字面效果是「一下打中你的注意力」，所以引申为「显著的、引人注目的」。本文开篇说研究结果 striking（令人瞩目），不是「罢工」也不是「打击」，而是数据一出来就抓住眼球。"],
        ["genomic make-up", "make-up 在这里不是「化妆」，而是 make（构成）+ up 的名词化：「由什么构成、组成结构」。一个人的 make-up 是其性格构成，基因组的 make-up 就是 DNA 的整体构成。本文说癌症的基因构成可与现有疗法匹配，取的是「构成」义。"],
        ["concerted", "concert 是「音乐会」，源自拉丁语「共同协作」。concerted effort 就是像乐队合奏一样「各方协调一致、齐心协力」的努力。本文金枪鱼数量恢复靠的是各国、消费者、厨师、零售商共同行动，正是这个「合奏」之义。"],
        ["spawning grounds", "spawn 是鱼类「产卵」，spawning grounds 就是鱼群洄游产卵的「产卵场」。保护产卵场等于护住下一代的源头，所以本文把划定产卵保护区列为金枪鱼恢复的关键措施之一。"],
        ["outpace", "pace 是「步速」，out- 表示「超过」：outpace 就是「步速快过对方」，即在增长、发展上「跑赢、超过」。本文巴菲特的投资回报长期跑赢标普 500 指数，用的正是赛跑的比喻。"],
        ["conventional weapons", "conventional 在这里不是「传统的、习俗的」，而是军事术语「常规的」：与核、生、化等大规模杀伤性武器相对，指普通枪炮炸药。本文爆炸发生在制造常规武器的车间，所以报道特意说明没有辐射泄漏。"],
        ["ties", "tie 作名词本是「绳结、纽带」，把两样东西系在一起。国家之间的 ties 就是被「系」起来的联系，即「关系」。developing ties with Beijing（发展与北京的关系）用的正是这个比喻；领带也叫 tie，是同一个词的另一义项。"],
        ["chair", "chair 字面是「椅子」，但主持会议的人坐主位的那把椅子，久而久之 chair 就代指「主席、主持人」这个职位本身。拉加德将出任世界经济论坛主席，chair 取的是职位义，与家具无关。"],
        ["outgoing", "go out 除了「出去」，还有「离任、下台」之义（如 outgoing government 卸任政府）。outgoing chair 就是「即将离任的主席」。本文论坛现任主席即将交棒，所以 outgoing 修饰的是任期状态，不是性格「外向」——那是这个词的另一个义项，要靠语境区分。"],
        ["veteran", "veteran 本指「退伍老兵」，在军队里待久了、经验足。引申到任何行业，就是「资深的、经验丰富的（人）」。本文施瓦布创办论坛半个多世纪，是 veteran chair（资深主席），取的是「久经沙场」这层引申义。"],
        ["subject to", "subject 本义是「臣民、受支配者」。subject to approval 就是「受……支配、须经……批准」：事情还没定，要等上级点头。本文拉加德接受任命的前提是欧洲央行伦理委员会批准，所以用 subject to 点明这个附带条件。"],
        ["up to", "up to 字面是「向上一直到……」，数数数到某个数为止，引申为「多达、至多」。waits of up to two hours 就是排队「长达两小时」——上限是两小时。新闻里报告最大值、容量时常用这个说法。"],
        ["divert", "vert 是「转」，di- 是「分开」：divert 字面是「使转向、改道」，河水、车辆改道都用它。引申到物资，就是「把本该去 A 的东西转运到 B」，即挪用、转运。本文芯片经第三国被「转运」到中国，用的正是「改道」这层意思。"],
        ["acute food insecurity", "acute 本义是「尖锐的」（如 acute angle 锐角）。医学上病情来得急、势头猛叫「急性的」；引申到社会问题，acute food insecurity 就是「严重到紧急程度的」粮食不安全。本文数千万人面临的不是慢性短缺，而是急剧恶化的危机。"],
        ["ripple", "ripple 是水面「涟漪」：一块石头激起的波纹一圈圈扩散。引申为事件的「连锁影响、波及效应」：一个地方的气候异常像涟漪一样扩散到全球粮食市场。本文厄尔尼诺的影响层层外扩，用的正是这个比喻。"],
        ["hub", "hub 本是车轮的「轮毂」，所有辐条都汇聚到轮毂上。引申为交通、信息、产业的「枢纽、中心」。本文萨罗夫是俄罗斯核研究的中枢之地，serve as a hub 取的正是「辐条汇聚之处」这层意思。"],
        ["bulletproof", "proof 在这里不是「证明」，而是「防得住的」（如 waterproof 防水、fireproof 防火）。bulletproof train 就是「防弹列车」。本文金正恩乘专列访华，列车的防护规格正是报道的细节之一。"],
        ["passer en tête", "tête 是「头」，passer en tête 字面是「走到最前面、用头领先」，就像赛跑时头部率先过线。引申为「升至第一、占据榜首」。本文电动车销量首次超过混动车、登上第一，用的正是这个体育式的说法。"],
        ["porter", "porter 的基本义是「携带、穿戴」（porter un sac 背包、porter une robe 穿裙子）。抽象化之后，porter une dynamique 就是「承载并带动一股势头」，即推动、拉动。本文个人消费者「撑起了」电动车的增长势头，porter 取的是「扛起、带动」之义。"],
        ["faire son retour", "retour 是「返回」，faire son retour 就是「完成自己的回归」，即重新出现、卷土重来。物种在野外消失 50 年后重新繁衍，就是它的 retour。本文大羚羊重返阿拉伯沙漠，用的正是这个说法，比 revenir 更带「隆重回归」的色彩。"],
        ["venir de + 不定式", "venir 是「来」，venir de faire 字面是「刚刚从做某事（的状态）中来」，所以表示「刚刚做完……」——人从刚结束的动作里走出来，事情还热乎着。这是法语的最近过去时。本文 Marchand「刚刚又夺了一个冠军」，用的就是这个结构，不要按字面理解成「来自」。"],
        ["empocher", "poche 是「口袋」，empocher 字面是「装进口袋」。把奖牌、奖金装进自己口袋，就是「赢得、收入囊中」。本文说 Marchand 此行有望再「揽下」一串奖牌，empocher 带一点志在必得的口吻。"],
        ["s'offrir", "offrir 是「赠送」，s'offrir 字面是「送给自己一份……」。运动员靠实力为自己「赢下一份」纪录，就是 s'offrir un record。本文 Marchand 以破纪录成绩夺冠，如同给自己送上一份礼物，这个反身用法比 gagner 更生动。"],
        ["relever de…", "relever 的基本义是「抬起、重新站起」，但 relever de 是固定搭配：「归属于、堪称」。一件事「被归到」某个范畴之下，就是 relever de la prouesse（堪称壮举）。本文铁甲的工艺之精 relève de la prouesse technique，即属于「技术壮举」这一档，不要按字面拆解。"],
        ["en petit bassin", "bassin 本义是「盆、水池」，游泳比赛里指「泳池」。petit bassin 是 25 米的「短池」，与 50 米的 grand bassin（长池）相对。本文世锦赛在短池举行，所以特意标注 en petit bassin——这是游泳报道的固定术语。"],
        ["porter ses fruits", "字面是「（树）结出它的果实」。一棵树种下、浇水、等待，最后结果；政策和努力也一样：投入之后慢慢见效，就叫 porter ses fruits。本文购车补贴、车型变多这些措施「结出果实」，就是电动车销量登顶这个结果。"],
        ["au coude-à-coude", "coude 是「手肘」。两名选手并排游、肘碰着肘，谁也甩不开谁，就是 au coude-à-coude，相当于英语的 neck and neck（并驾齐驱）。本文 Marchand 与 Urlando 全程贴身缠斗，用的正是这个画面。"],
        ["fix the roof while the sun is shining", "字面是「趁太阳还照着的时候修屋顶」：等漏雨了再修就来不及了。拉加德在 IMF 时用它告诫各国政府：经济形势好的时候就要整顿财政、推进改革，不要等危机来了才动手。这是她的标志性说法，相当于中文的「未雨绸缪」。"],
        ["account for", "account 的基本义是「账目、说明」。account for 有两个常见义：一是「解释（原因）」，二是数据报道里的「占（比例）」——一笔账在总账里占多少，就是 account for 98.2%。本文中国占朝鲜外贸的 98.2%，用的是后一个意思，不能理解成「解释」。"],
        ["in freefall", "freefall 是跳伞时不开伞的「自由落体」。数量、状况像自由落体一样失控下滑，就是 in freefall。本文说自然界 remains in freefall，指野生动物数量仍在急剧下跌、刹不住车。"],
        ["rise through the ranks", "ranks 是军队、组织里的「等级行列」。rise through the ranks 就是从最底层一排一排往上升，即「从基层一路晋升」。本文拉加德在律所从普通律师升到首位女性主席，用的正是这个说法。"],
        ["go down", "down 是「向下」。飞机、船只失事沉没、坠毁，英语习惯说 go down，而不是 fall 或 crash 的直白说法。本文 F-16 went down，就是「坠落了」；太阳下山、价格下跌也用 go down，看语境。"],
      ].forEach(function (pair) { PHRASE_WHY[keyNorm(pair[0])] = pair[1]; });
      function phraseWhy(text) { return PHRASE_WHY[keyNorm(text)] || ""; }
      function whySectionHtml(phraseText) {
        var w = phraseWhy(phraseText);
        return w ? '<p class="lk-sec">为什么可以这样用</p><p class="lk-def">' + esc(w) + '</p>' : "";
      }
      /* 在指定文章里找包含该词组的原句（按完整词元连续匹配），用于弹窗展示上下文 */
      function findPhraseContext(phraseText, article) {
        if (!article) return null;
        var pt = tokensOf(phraseText);
        if (!pt.length) return null;
        for (var i = 0; i < article.paras.length; i++) {
          var ss = article.paras[i].sents;
          for (var j = 0; j < ss.length; j++) {
            if (containsSeq(tokensOf(ss[j].t), pt)) return ss[j];
          }
        }
        return null;
      }

      /* ============ 通用词组解析 ============
         任意多词选区都当场生成解析，绝不以「是否预收录」为前提：
         整体意思（优先已有词组数据，其次用所在意群译文印证逐词组合的推导）、
         语法作用、逐词拆解（站内词表）、组合来历；整句精读只作后面的补充。 */
      /*1a-shard:KIND_NAME*/
      function posKindOf(pos) {
        pos = pos || "";
        if (pos.indexOf("名词") >= 0) return "n";
        if (pos.indexOf("形容词") >= 0) return "adj";
        if (pos.indexOf("动词") >= 0) return "v";
        if (pos.indexOf("副词") >= 0) return "adv";
        if (pos.indexOf("介词") >= 0) return "prep";
        if (pos.indexOf("冠词") >= 0 || pos.indexOf("限定词") >= 0) return "det";
        if (pos.indexOf("代词") >= 0) return "pron";
        if (pos.indexOf("连词") >= 0) return "conj";
        if (pos.indexOf("数词") >= 0 || pos.indexOf("序数") >= 0) return "num";
        return "x";
      }
      /* 词条中文义项的「首要义」：取第一义项、去掉括号注与并列项，供词组意思组合推导 */
      function shortGloss(zh) {
        if (!zh) return "";
        var s = String(zh).split(/[；;]/)[0];
        s = s.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "");
        s = s.split(/[、，,：:]/)[0];
        return s.trim();
      }
      /* 找包含该词组（按词元连续匹配）的原句：先传入文章，再当前文章，再全部文章 */
      function findPhraseSentence(phraseText, article) {
        var pt = tokensOf(phraseText);
        if (!pt.length) return null;
        function scan(a) {
          if (!a) return null;
          for (var i = 0; i < a.paras.length; i++) {
            var ss = a.paras[i].sents;
            for (var j = 0; j < ss.length; j++) {
              if (containsSeq(tokensOf(ss[j].t), pt)) return ss[j];
            }
          }
          return null;
        }
        var r = scan(article) || scan(state.article);
        if (r) return r;
        for (var k = 0; k < ARTICLES.length; k++) { r = scan(ARTICLES[k]); if (r) return r; }
        return null;
      }
      /* 词组命中的意群：完整包含该词组的意群优先，其余按出现顺序返回有重叠的意群 */
      function chunksForPhrase(phraseText, sentObj) {
        if (!sentObj || !sentObj.chunks) return [];
        var pt = tokensOf(phraseText);
        var out = [];
        sentObj.chunks.forEach(function (c, ci) {
          var ct = tokensOf(c[0]);
          if (containsSeq(ct, pt)) { out.push({ en: c[0], zh: c[1], idx: ci, full: true }); return; }
          var hit = false;
          for (var i = 0; i < pt.length; i++) { if (ct.indexOf(pt[i]) >= 0) { hit = true; break; } }
          if (hit) out.push({ en: c[0], zh: c[1], idx: ci, full: false });
        });
        return out;
      }
      /* 把选区拆成单词，逐个查站内词表（按本文语言）；整词查不到时再按撇号/连字符拆开查 */
      function phraseWordItems(phraseText, lang) {
        var rawTokens = String(phraseText).trim().split(/\s+/).filter(Boolean);
        var items = [];
        function pushItem(raw, entry) {
          items.push({
            raw: raw, entry: entry || null,
            kind: entry ? posKindOf(entry.pos) : posKindOf(inferPOS(keyNorm(raw), lang)),
            gloss: entry ? shortGloss(entry.zh) : ""
          });
        }
        rawTokens.forEach(function (rt) {
          var clean = rt.replace(/^[^A-Za-zÀ-ÿ0-9\u0400-\u04FF\uAC00-\uD7A3]+|[^A-Za-zÀ-ÿ0-9\u0400-\u04FF\uAC00-\uD7A3'’-]+$/g, "") || rt;
          var entry = lookupWordEntry(clean, lang);
          if (!entry && /['’-]/.test(clean)) {
            var subs = clean.split(/['’-]/).filter(Boolean);
            var any = false;
            subs.forEach(function (st) { if (lookupWordEntry(st, lang)) any = true; });
            if (subs.length > 1 && any) {
              subs.forEach(function (st) {
                var skE = LANGS[lang];
                if (skE && skE.skipSubLower && skE.skipSubLower.indexOf(st.toLowerCase()) >= 0) return; /* 所有格 's 不单列 */
                if (skE && skE.skipSubRe && skE.skipSubRe.test(st)) return; /* 省音冠词/代词不单列 */
                pushItem(st, lookupWordEntry(st, lang));
              });
              return;
            }
          }
          pushItem(clean, entry);
        });
        return items;
      }
      /* 中心词位置：动词开头的选区按动词短语处理；名词短语英语取最后一个名词、法语取第一个名词 */
      function phraseHeadIndex(items, lang) {
        var i, firstN = -1, lastN = -1, firstContent = -1;
        for (i = 0; i < items.length; i++) {
          if (items[i].kind === "n") { if (firstN < 0) firstN = i; lastN = i; }
          if (firstContent < 0 && items[i].kind !== "det" && items[i].kind !== "prep") firstContent = i;
        }
        if (firstContent >= 0 && items[firstContent].kind === "v") return firstContent;
        if (langOf(lang).adjPostposed) return firstN >= 0 ? firstN : (firstContent >= 0 ? firstContent : 0);
        return lastN >= 0 ? lastN : items.length - 1;
      }
      function phraseTypeName(items, headIdx) {
        if (items[0] && items[0].kind === "prep" && headIdx !== 0) return "介词短语";
        return { n: "名词短语", v: "动词短语", adj: "形容词短语", adv: "副词短语" }[items[headIdx].kind] || "短语";
      }
      /* 逐词义项组合成词组整体义：英语「修饰在前、中心在后」按原序；
         法语名词短语的后置修饰（形容词、de 短语）在中文里要提到中心词前面，按逆序前置 */
      function composePhraseGloss(items, lang, headIdx) {
        function part(it, isHead) {
          if (!it || !it.gloss) return "";
          if (it.kind === "det" || it.kind === "pron" || it.kind === "conj" || it.kind === "prep") return "";
          var g = it.gloss;
          if (!isHead && (it.kind === "adj" || it.kind === "n")) g = g.replace(/的$/, "");
          if (it.kind === "n" && items.some(function (x) { return x.kind === "num"; })) g = g.replace(/们$/, ""); /* 有数词时不用「人们」这类复数说法：five people → 五人 */
          return g;
        }
        var head = items[headIdx], parts = [], i;
        if (head && head.kind === "n" && langOf(lang).adjPostposed) {
          var post = [];
          for (i = headIdx + 1; i < items.length; i++) post.push(part(items[i], false));
          post.reverse();
          parts = parts.concat(post);
          parts.push(part(head, true));
          for (i = 0; i < headIdx; i++) parts.push(part(items[i], false));
          return parts.filter(Boolean).join("");
        }
        for (i = 0; i < items.length; i++) parts.push(part(items[i], i === headIdx));
        return parts.filter(Boolean).join("");
      }
      /* 语法作用：先定短语类型与中心词，再结合所在意群看它在句中的位置 */
      function phraseRoleText(items, headIdx, lang, chunks, phraseText) {
        var head = items[headIdx], s = "";
        if (items[0] && items[0].kind === "prep" && headIdx !== 0) {
          s = "介词短语：由介词「" + items[0].raw + "」引出，核心是「" + head.raw + "」" + (head.gloss ? "（" + head.gloss + "）" : "") + "，整个短语在句中作状语或定语，修饰主干的动作或名词。";
        } else {
          s = phraseTypeName(items, headIdx) + "：中心词是「" + head.raw + "」" + (head.gloss ? "（" + head.gloss + "，" + (KIND_NAME[head.kind] || "词") + "）" : "") + "。";
          var mods = [];
          items.forEach(function (it, i) {
            if (i !== headIdx && (it.kind === "adj" || it.kind === "n") && it.gloss) mods.push("「" + it.raw + "」（" + it.gloss + "）");
          });
          if (mods.length && head.kind === "n") {
            s += (langOf(lang).adjPostposed
          ? "其中 " + mods.join("、") + " 是修饰成分，在" + langNameZh(lang) + "里多放在中心词后面或用 de 连接，译成中文时要提到中心词前面。"
              : "其中 " + mods.join("、") + " 是修饰成分，放在中心词前面作定语，逐层限定中心词的范围。");
          } else if (mods.length && head.kind === "v") {
            s += "其中 " + mods.join("、") + " 是这个动作涉及的对象或补充成分，跟动词连成一个整体来理解。";
          }
        }
        var main = null;
        for (var ci = 0; ci < chunks.length; ci++) { if (chunks[ci].full) { main = chunks[ci]; break; } }
        if (main) {
          var low = main.en.toLowerCase().replace(/\s+/g, " ");
          var needle = String(phraseText).trim().toLowerCase().replace(/\s+/g, " ").replace(/[.,;:!?]+$/, "");
          var at = needle ? low.indexOf(needle) : -1;
          var firstTok = tokensOf(main.en)[0];
          var fe = firstTok ? lookupWordEntry(firstTok, lang) : null;
          var chunkIsPrep = fe ? posKindOf(fe.pos) === "prep" : false;
          if (at >= 0) {
            var after = main.en.slice(at + needle.length).replace(/^[\s,;:()"“”]+/, "").trim();
            if (after) {
              var aw = after.split(/\s+/).slice(0, 4).join(" ");
              var afFirst = aw.split(" ")[0].replace(/^[^A-Za-zÀ-ÿ0-9\u0400-\u04FF\uAC00-\uD7A3]+|[^A-Za-zÀ-ÿ0-9\u0400-\u04FF\uAC00-\uD7A3'’-]+$/g, "");
              var afe = afFirst ? lookupWordEntry(afFirst, lang) : null;
              var afKind = afe ? posKindOf(afe.pos) : "x";
              if (afKind === "n" || afKind === "adj") {
                s += "在意群「" + main.en + "」里，它后面紧跟「" + aw + "」，所以它在这里作定语，修饰后面的成分；整个意群译为「" + main.zh + "」";
              } else {
                s += "在意群「" + main.en + "」（译为「" + main.zh + "」）里，它后面紧接「" + aw + "」，要连起来读";
              }
              if (chunkIsPrep) s += "；这个意群以介词开头，整体在句中作状语，补充说明主干";
              s += "。";
            } else if (chunkIsPrep) {
              s += "所在意群「" + main.en + "」以介词开头，是介词短语，在句中作状语（译为「" + main.zh + "」）。";
            } else {
              s += "它所在的意群「" + main.en + "」译为「" + main.zh + "」，在句中按这个意群的整体意思理解。";
            }
          }
        }
        return s;
      }
      /* 组合来历：逐词义排成链，再说明按哪种词序规则合成整体义，并用意群译文印证；
         已有词组数据的（固定说法/习语）不按字面相加，整体义以词组解析为准 */
      function phraseCombineText(items, headIdx, lang, composed, chunks, recorded, confirmed, phraseText) {
        var head = items[headIdx];
        var chain = items.map(function (it) {
          return "「" + it.raw + "」" + (it.gloss ? "＝" + it.gloss : "（无独立词条，结合上下文）");
        }).join(" + ");
        var s = "先看每个词的意思：" + chain + "。";
        if (recorded) {
          s += "不过这个词组是固定说法，整体意思不是逐词相加的结果，要以上方「词组解析」给出的整体义为准";
          s += phraseWhy(phraseText) ? "；它为什么能这样用，见上方「为什么可以这样用」一节。" : "。";
          return s;
        }
        if (composed) {
          if (head.kind === "n") {
            var ne = langOf(lang);
            if (ne.nounNote) s += ne.nounNote.replace("{c}", function () { return composed; });
            else s += (ne.nounNotePrefix || LANG_DEFAULT.nounNotePrefix) + head.raw + "」的范围，合起来就是「" + composed + "」";
          } else if (head.kind === "v") {
            s += "这是一个动词短语：以动词「" + head.raw + "」为核心，后面的成分是它的宾语或补充，整段连起来理解为「" + composed + "」";
          } else {
            s += "按各词的词义和词序连起来，整体就是「" + composed + "」";
          }
          var main = null;
          for (var i = 0; i < chunks.length; i++) { if (chunks[i].full) { main = chunks[i]; break; } }
          if (main && confirmed) s += "。所在意群「" + main.en + "」译为「" + main.zh + "」，把「" + composed + "」放回去正好对得上。";
          else if (main) s += "。所在意群「" + main.en + "」译为「" + main.zh + "」，把这个整体义放回意群里连起来读，就能确定它在句中的意思。";
          else s += "。";
        } else {
          s += "把每个词的意思按词序连起来，再对照所在意群的译文，就能确定这个词组在句中的意思。";
        }
        return s;
      }
      /* 词元变体集合（含原词与词形还原候选）：选中句中的屈折形式（如 pulled）
         也能命中按原形收录的词组（如 pull no punches），不因词形变化漏掉已有数据 */
      function tokenVariantSet(t, lang) {
        var set = [t];
        var vs = langOf(lang).lemmaVariant(t);
        vs.forEach(function (v) { if (set.indexOf(v) < 0) set.push(v); });
        return set;
      }
      function tokensLemmaMatch(a, b, lang) {
        if (a.length !== b.length) return false;
        for (var i = 0; i < a.length; i++) {
          var sa = tokenVariantSet(a[i], lang), sb = tokenVariantSet(b[i], lang), hit = false;
          for (var j = 0; j < sa.length; j++) { if (sb.indexOf(sa[j]) >= 0) { hit = true; break; } }
          if (!hit) return false;
        }
        return true;
      }
      /* 词组解析主函数：词组本身永远在最前面，整句内容只作补充 */
      function buildPhraseAnalysis(phraseText, article, lang) {
        var langName = langNameZh(lang);
        var items = phraseWordItems(phraseText, lang);
        var headIdx = phraseHeadIndex(items, lang);
        var sentObj = findPhraseSentence(phraseText, article);
        var chunks = chunksForPhrase(phraseText, sentObj);
        var mainChunk = null;
        for (var ci = 0; ci < chunks.length; ci++) { if (chunks[ci].full) { mainChunk = chunks[ci]; break; } }
        if (!mainChunk && chunks.length) mainChunk = chunks[0];
        var chunkZhJoined = chunks.map(function (c) { return c.zh; }).join("");
        $("#lk-phon").textContent = phraseTypeName(items, headIdx) + " · 共 " + items.length + " 个词";
        /* —— 第一部分：词组整体意思。优先已有词组数据，其次逐词组合 + 意群译文印证 —— */
        var pt = tokensOf(phraseText), exact = null, i;
        if (sentObj && sentObj.phrases) {
          for (i = 0; i < sentObj.phrases.length; i++) {
            if (tokensLemmaMatch(tokensOf(sentObj.phrases[i][0]), pt, lang)) { exact = sentObj.phrases[i]; break; }
          }
        }
        if (!exact) {
          var allPh = allPhrases(lang);
          for (i = 0; i < allPh.length; i++) {
            if (tokensLemmaMatch(tokensOf(allPh[i][0]), pt, lang)) { exact = allPh[i]; break; }
          }
        }
        /* 「为什么可以这样用」同样按原形匹配：选区是屈折形式时也能调出原形条目 */
        var whyText = exact ? exact[0] : phraseText;
        if (!exact) {
          var whyKeys = Object.keys(PHRASE_WHY);
          for (i = 0; i < whyKeys.length; i++) {
            if (tokensLemmaMatch(tokensOf(whyKeys[i]), pt, lang)) { whyText = whyKeys[i]; break; }
          }
        }
        var composed = composePhraseGloss(items, lang, headIdx);
        var confirmed = !!composed && (chunkZhJoined.indexOf(composed) >= 0 || (sentObj && sentObj.trans && sentObj.trans.indexOf(composed) >= 0));
        var meaning = "", meaningSrc = "none";
        if (exact) { meaning = exact[1]; meaningSrc = "recorded"; }
        else if (composed) { meaning = composed; meaningSrc = confirmed ? "chunk" : "derived"; }
        var html = '<p class="lk-sec">词组解析 · 在本句中的意思</p>';
        if (meaning) html += '<p class="lk-trans">' + esc(meaning) + '</p>';
        else html += '<p class="lk-def">这个词组没有现成的整体译法，它的整体意思要靠下面的逐词拆解和所在意群的译文合起来读。</p>';
        if (meaningSrc === "recorded") {
          html += '<p class="lk-note">这是本文重点词块里已有的解析，优先采用。</p>';
        } else if (meaningSrc === "chunk" && mainChunk) {
          html += '<p class="lk-note">这个意思由所在意群的译文印证：意群「' + esc(mainChunk.en) + '」译为「' + esc(mainChunk.zh) + '」，其中与这个词组对应的部分就是「' + esc(meaning) + '」。</p>';
        } else if (meaningSrc === "derived") {
          html += '<p class="lk-note">这个意思由组成词的词义按' + (langNameZh(lang)) + '词序组合推导' + (chunkZhJoined ? '，并结合所在意群的译文理解：意群译为「' + esc(chunkZhJoined) + '」' : '') + '。</p>';
        }
        if (exact && exact[2]) html += '<p class="lk-sec">常用搭配 / 用法</p><p class="lk-def">' + esc(exact[2]) + '</p>';
        html += whySectionHtml(whyText);
        /* —— 第二部分：语法作用 —— */
        html += '<p class="lk-sec">在本句中的语法作用</p><p class="lk-def">' + esc(phraseRoleText(items, headIdx, lang, chunks, phraseText)) + '</p>';
        /* —— 第三部分：逐词拆解 —— */
        html += '<p class="lk-sec">逐词拆解（站内' + langName + '词表）</p>';
        items.forEach(function (it) {
          if (it.entry) {
            html += '<p class="lk-def"><b>' + esc(it.raw) + '</b>' + (it.entry.phon ? ' ' + esc(it.entry.phon) : '') + (it.entry.pos ? ' · ' + esc(it.entry.pos) : '') + ' — ' + esc(it.entry.zh) + (it.entry.base && keyNorm(it.entry.base) !== keyNorm(it.raw) ? '（原形 ' + esc(it.entry.base) + '）' : '') + '</p>';
          } else {
            html += '<p class="lk-def"><b>' + esc(it.raw) + '</b> · ' + esc(inferPOS(keyNorm(it.raw), lang)) + ' — 词表暂无独立词条，结合所在意群的译文理解。</p>';
          }
        });
        /* —— 第四部分：组合来历 —— */
        html += '<p class="lk-sec">组合起来为什么是这个意思</p><p class="lk-def">' + esc(phraseCombineText(items, headIdx, lang, composed, chunks, meaningSrc === "recorded", confirmed, whyText)) + '</p>';
        /* —— 补充：所在原句、整句翻译、句中其他重点词块 —— */
        if (sentObj) {
          html += '<p class="lk-sec">所在原句（上下文）</p><p class="lk-sent">' + highlightWordHtml(sentObj.t, String(phraseText).trim()) + '</p>';
          if (sentObj.trans) html += '<p class="lk-sec">整句翻译</p><p class="lk-def">' + esc(sentObj.trans) + '</p>';
          var others = (sentObj.phrases || []).filter(function (ph) { return !tokensLemmaMatch(tokensOf(ph[0]), pt, lang); });
          if (others.length) {
            html += FLROSE_UI.lookup.phraseListHtml(others, { title: "句中其他重点词块（补充）", whyFn: whySectionHtml, nullText: true });
          }
        }
        html += '<p class="lk-note">词组解析在本地当场生成：整体意思优先用已有词组数据，其次结合所在意群的译文与逐词词义推导，不联网、不调外部服务。</p>';
        return html;
      }

      function renderSentenceAnalysis(baked) {
        var html = "";
        if (baked.phrases && baked.phrases.length) {
          html += FLROSE_UI.lookup.phraseListHtml(baked.phrases, { title: "重点词块", whyFn: whySectionHtml, nullText: true });
        }
        if (baked.trans) html += '<p class="lk-sec">整句翻译</p><p class="lk-trans">' + esc(baked.trans) + '</p>';
        html += '<p class="lk-note">以上是本文已有的逐句精读解析（本地调取，不联网）。</p>';
        return html;
      }

      function doLookup(text, article) {
        showLookupText(text, article, "");
        var trimmed = text.trim();
        var wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
        var isSingleWord = wordCount === 1 && trimmed.length <= 40;
        var baked = findBakedSentence(trimmed) || findBakedSentenceInAll(trimmed);
        /* 查词语言严格按所在文章：法语文章只查法语词表，英语文章只查英语词表 */
        var lang = (article && article.lang) || (state.article && state.article.lang) || LANG_DEFAULT.code;
        var langName = langNameZh(lang);

        /* 选中单词：先给单词本身的解析（词义·词性·音标·搭配），再给所在原句与整句翻译 */
        if (isSingleWord) {
          var cleanWord = trimmed.replace(/^[^A-Za-zÀ-ÿ\u0400-\u04FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7A3'’-]+|[^A-Za-zÀ-ÿ\u0400-\u04FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7A3'’-]+$/g, "");
          var word = cleanWord || trimmed;
          var entry = lookupWordEntry(word, lang);
          var ctx = findContextSentence(word, article);
          var wh = "";
          var whyShownFor = "";
          /* —— 第一部分：单词本身的解析 —— */
          if (entry) {
            var posLine = entry.pos ? entry.pos : "";
            $("#lk-phon").textContent = ((entry.phon || "") + (posLine ? " · " + posLine : "")).trim();
            if (entry.base && keyNorm(entry.base) !== keyNorm(word)) {
              wh += '<p class="lk-note" style="margin:0 0 2px">你选中的是「' + esc(word) + '」，它是原形「' + esc(entry.base) + '」的词形变化，下方按原形解析。</p>';
            }
            wh += '<p class="lk-sec">单词解析 · 中文意思（结合本文语境）</p><p class="lk-trans">' + esc(entry.zh) + '</p>';
            if (posLine) wh += '<p class="lk-sec">词性</p><p class="lk-def">' + esc(posLine) + '</p>';
            if (entry.coll) wh += '<p class="lk-sec">常用搭配</p><p class="lk-def">' + esc(entry.coll) + '</p>';
            var rel = findRelatedPhraseForWord(word, lang);
            if (rel) {
              wh += FLROSE_UI.lookup.phraseListHtml([rel], { title: "本文重点词块", nullText: true });
              var relWhy = whySectionHtml(rel[0]);
              if (relWhy) { wh += relWhy; whyShownFor = keyNorm(rel[0]); }
            }
          } else {
            /* 兜底：词表仍未收录时，用所在意群释义 + 词性推断给出上下文解析，不只报「不在词表」 */
            var chk = ctx ? chunkContextFor(word, ctx.sent) : null;
            var guessPos = inferPOS(keyNorm(word), lang);
            $("#lk-phon").textContent = guessPos ? "词性推断：" + guessPos : "";
            wh += '<p class="lk-sec">单词解析 · 上下文推断（站内词表暂未收录这个词）</p>';
            if (chk) {
              wh += '<p class="lk-def">它所在的意群是「' + esc(chk.en) + '」，本文精读把这个意群译为「' + esc(chk.zh) + '」。结合整句翻译看，<b>' + esc(word) + '</b> 在本句中就取这个意群里的意思。</p>';
            } else if (ctx && ctx.sent.trans) {
              wh += '<p class="lk-def">结合整句翻译「' + esc(ctx.sent.trans) + '」和它在原句中的位置推断它的意思；逐词对应见下方原句与翻译。</p>';
            } else {
              wh += '<p class="lk-def">暂时只能结合上下文推断，见下方原句。</p>';
            }
            wh += '<p class="lk-sec">词性推断</p><p class="lk-def">' + esc(guessPos) + '（按构词与句中位置推断，仅供参考）</p>';
            wh += '<p class="lk-note">想要这个词的完整词条（音标、确切词义、常用搭配），点下方「复制选中内容」，发到「精读投稿」对话即可补充。</p>';
          }
          /* —— 第二部分：所在原句（选中词高亮）与整句翻译 —— */
          if (ctx) {
            wh += '<p class="lk-sec">所在原句（上下文）</p><p class="lk-sent">' + highlightWordHtml(ctx.sent.t, word) + '</p>';
            var cm = contextMeaning(word, ctx.sent, entry);
            if (cm && entry) wh += '<p class="lk-sec">在本句中的意思</p><p class="lk-def">' + esc(cm) + '</p>';
            var role = contextRole(word, lang, ctx.sent);
            if (role) wh += '<p class="lk-sec">在本句中的语法作用</p><p class="lk-def">' + esc(role) + '</p>';
            if (ctx.sent.phrases) {
              for (var wp = 0; wp < ctx.sent.phrases.length; wp++) {
                var wph = ctx.sent.phrases[wp];
                if (tokensOf(wph[0]).indexOf(keyNorm(word)) >= 0 && keyNorm(wph[0]) !== whyShownFor && phraseWhy(wph[0])) {
                  wh += whySectionHtml(wph[0]);
                  break;
                }
              }
            }
            if (ctx.sent.trans) wh += '<p class="lk-sec">整句翻译</p><p class="lk-def">' + esc(ctx.sent.trans) + '</p>';
          }
          if (entry) wh += '<p class="lk-note">按本文语言（' + langName + '）查站内词表，本地解析，不联网。</p>';
          $("#lk-body").innerHTML = wh;
          articlePopup.show();
          positionLookup();
          return;
        }

        /* 跨句选区：逐句给出整句翻译与结构讲解（预置逐句数据），统一解析脚本提供 */
        if (wordCount >= 2 && typeof window.__uniMultiSent === "function") {
          var msHtml = null;
          try { msHtml = window.__uniMultiSent(trimmed, article, lang); } catch (e) { msHtml = null; }
          if (msHtml) {
            $("#lk-body").innerHTML = msHtml;
            articlePopup.show();
            positionLookup();
            return;
          }
        }

        /* 选中词组（两个以上词）：先给词组本身的解析（通用当场生成，不以是否收录为前提），
           整句精读只作后面的补充；只有选区恰好是完整的一句时，才走下面的整句分支 */
        if (wordCount >= 2) {
          var isWholeSentence = !!baked && keyNorm(baked.t) === keyNorm(trimmed);
          if (!isWholeSentence) {
            $("#lk-body").innerHTML = buildPhraseAnalysis(trimmed, article, lang);
            articlePopup.show();
            positionLookup();
            return;
          }
        }

        /* 选中完整句子：直接调出该句已有的精读解析 */
        if (baked) {
          if (trimmed && trimmed.length < baked.t.length && baked.t.indexOf(trimmed) >= 0) {
            $("#lk-orig").innerHTML = highlightWordHtml(baked.t, trimmed);
          } else {
            $("#lk-orig").textContent = baked.t;
          }
          sel.text = trimmed;
          $("#lk-body").innerHTML = renderSentenceAnalysis(baked);
          articlePopup.show();
          positionLookup();
          return;
        }

        /* 选中短语：先查本语言的重点词块 */
        var ph = findPhraseMatch(trimmed, lang);
        if (ph) {
          var h2 = '<p class="lk-sec">站内词表（' + langName + '）· 重点词块</p><p class="lk-trans">' + esc(ph[1]) + '</p>';
          var phCtx = findPhraseContext(ph[0], article);
          if (phCtx) h2 += '<p class="lk-sec">所在原句（上下文）</p><p class="lk-sent">' + highlightWordHtml(phCtx.t, ph[0]) + '</p>';
          h2 += whySectionHtml(ph[0]);
          if (ph[2]) h2 += '<p class="lk-sec">常用搭配 / 用法</p><p class="lk-def">' + esc(ph[2]) + '</p>';
          h2 += '<p class="lk-note">来自本文重点词块汇总，按本文语言（' + langName + '）本地查询。</p>';
          $("#lk-body").innerHTML = h2;
          articlePopup.show();
          positionLookup();
          return;
        }

        /* 既不是整句精读、也不是词块：明确提示并提供复制 */
        $("#lk-body").innerHTML =
          '<p class="lk-trans">这段不在本文已有的逐句精读范围内</p>' +
          '<p class="lk-note">词表暂无，可发到精读投稿对话做完整解析——点下方「复制选中内容」，再粘贴到「精读投稿」对话发送即可。若你选的是整句，请尽量选中完整的一句，会直接调出该句的重点词块和整句翻译。</p>';
        articlePopup.show();
        positionLookup();
      }

      /* ================= WORD SEARCH (搜词) ================= */
      function jumpToSentence(articleId, pi, si) {
        state.mode = "study";
        openArticle(articleId);
        setTimeout(function () {
          var el = document.getElementById("sentblock-" + pi + "-" + si);
          if (!el) return;
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("jump-highlight");
          setTimeout(function () { el.classList.remove("jump-highlight"); }, 2600);
        }, 90);
      }
      function findSentencesWithWord(word) {
        var kw = keyNorm(word);
        if (!kw) return [];
        var hits = [];
        ARTICLES.forEach(function (a) {
          a.paras.forEach(function (p, pi) {
            p.sents.forEach(function (s, si) {
              var tokens = keyNorm(s.t).split(" ");
              if (tokens.indexOf(kw) >= 0 || jaTextHas(s.t, word)) hits.push({ article: a, para: pi, sent: si, data: s });
            });
          });
        });
        return hits;
      }
      function highlightWordHtml(text, word) { return FLROSE_UI.mark.word(text, word); }
      function doWordSearch(raw) {
        var box = $("#word-search-result");
        var word = String(raw || "").trim().split(/\s+/)[0] || "";
        word = word.replace(/^[^A-Za-zÀ-ÿ\u0400-\u04FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7A3]+|[^A-Za-zÀ-ÿ\u0400-\u04FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7A3'’-]+$/g, "");
        if (!word) {
          box.innerHTML = '<div class="ws-result"><p class="ws-note">先粘贴或输入一个词，再点「解析」。</p></div>';
          return;
        }
        /* 搜词没有文章上下文：英、法两张词表分别查、分别标注，绝不混用；同形词两边都有词条时并列显示 */
        var wsEntries = {};
        LANG_ORDER.forEach(function (c) { wsEntries[c] = lookupWordEntry(word, c); });
        var hits = findSentencesWithWord(word);
        var html = '<div class="ws-result">';
        html += '<p class="ws-word">' + esc(word) + '</p>';
        function entryBlock(entry, lang, langName) {
          var b = "";
          if (entry.phon) b += '<p class="ws-phon">' + esc(entry.phon) + '</p>';
          b += '<p class="ws-sec">' + langName + '词条 · 中文意思</p><p class="ws-zh">' + esc(entry.zh) + '</p>';
          if (entry.coll) b += '<p class="ws-sec">常用搭配</p><p class="ws-def">' + esc(entry.coll) + '</p>';
          var rel = findRelatedPhraseForWord(word, lang);
          if (rel) b += '<p class="ws-sec">本文重点词块（' + langName + '）</p><p class="ws-def"><b>' + esc(rel[0]) + '</b> — ' + esc(rel[1]) + (rel[2] ? '<br><span style="color:var(--ink-2)">' + esc(rel[2]) + '</span>' : '') + '</p>';
          b += '<div class="ws-actions"><button class="toolbtn ws-speak-btn" type="button" data-lang="' + lang + '">🔊 用' + langName + '语音朗读</button></div>';
          return b;
        }
        if (LANG_ORDER.some(function (c) { return wsEntries[c]; })) {
          LANG_SEARCH_ORDER.forEach(function (c) { if (wsEntries[c]) html += entryBlock(wsEntries[c], c, LANGS[c].nameZh); });
          html += '<div class="ws-actions"><button class="toolbtn" type="button" id="ws-copy">复制这个词</button><span class="ws-ok" id="ws-ok" role="status"></span></div>';
        } else {
          html += '<p class="ws-zh" style="margin-top:6px">站内词表暂未收录这个词</p>' +
            '<p class="ws-note">站内词表已覆盖全部文章正文的用词；这个词不在任何文章正文里，所以没有现成词条。先看下方包含它的句子（若有）结合上下文推断，或点下面「一键复制」，再粘贴到「精读投稿」对话发送，补充完整词条（中文意思、词性、发音、常用搭配和例句）。</p>' +
            '<div class="ws-actions"><button class="toolbtn" type="button" id="ws-copy">一键复制这个词</button><span class="ws-ok" id="ws-ok" role="status"></span></div>';
        }
        html += '<p class="ws-sec">文章中包含这个词的句子（' + hits.length + '）</p>';
        if (hits.length) {
          hits.forEach(function (h, idx) {
            html += '<button class="sent-hit" type="button" data-hit="' + idx + '">' +
              '<span class="hit-meta"><span class="src">' + esc(h.article.source) + '</span> · ' + esc(h.article.zhTitle) + ' · 第 ' + (h.para + 1) + ' 段第 ' + (h.sent + 1) + ' 句</span>' +
              '<span class="hit-text">' + highlightWordHtml(h.data.t, word) + '</span>' +
              '<span class="hit-go">点此跳到该句的精读解析 →</span></button>';
          });
        } else {
          html += '<p class="ws-note">当前所有文章中没有包含这个词的句子。</p>';
        }
        html += '<p class="ws-note">解析来自站内本地词表，不联网调用任何外部翻译或词典服务。</p>';
        html += '</div>';
        box.innerHTML = html;

        box.querySelectorAll("[data-hit]").forEach(function (b) {
          b.addEventListener("click", function () {
            var h = hits[parseInt(b.getAttribute("data-hit"), 10)];
            if (h) jumpToSentence(h.article.id, h.para, h.sent);
          });
        });
        var copyBtn = document.getElementById("ws-copy");
        if (copyBtn) copyBtn.addEventListener("click", function () {
          copyText(word, function () {
            var ok = document.getElementById("ws-ok");
            if (ok) { ok.textContent = "已复制，去「精读投稿」对话粘贴发送即可。"; setTimeout(function () { if (ok) ok.textContent = ""; }, 2600); }
          });
        });
        box.querySelectorAll(".ws-speak-btn").forEach(function (sb) {
          sb.addEventListener("click", function () {
            var lg = sb.getAttribute("data-lang");
            var fakeArt = { lang: lg, voice: langOf(lg).ttsSearch };
            speakText(word, fakeArt, null, null, document.getElementById("ws-ok"));
          });
        });
      }
      $("#word-search-form").addEventListener("submit", function (e) {
        e.preventDefault();
        doWordSearch($("#word-search-input").value);
      });
      $("#word-search-paste").addEventListener("click", function () {
        var input = $("#word-search-input");
        if (navigator.clipboard && navigator.clipboard.readText) {
          navigator.clipboard.readText().then(function (t) {
            if (t && t.trim()) { input.value = t.trim(); doWordSearch(t); }
            else { input.focus(); }
          }, function () { input.focus(); });
        } else { input.focus(); }
      });
      /* 窄屏时完整占位文字放不下，按宽度分档换短版，避免在单词中间被截断 */
      (function () {
        var input = $("#word-search-input");
        var fullPh = input.getAttribute("placeholder");
        var midPh = "搜一个词，如 liquidity、Wetter…";
        var smallPh = "搜一个词，如 liquidity";
        var mqMid = window.matchMedia("(max-width: 640px)");
        var mqSmall = window.matchMedia("(max-width: 430px)");
        function fitPh() {
          input.setAttribute("placeholder", mqSmall.matches ? smallPh : (mqMid.matches ? midPh : fullPh));
        }
        fitPh();
        [mqMid, mqSmall].forEach(function (mq) {
          if (mq.addEventListener) { mq.addEventListener("change", fitPh); }
          else if (mq.addListener) { mq.addListener(fitPh); }
        });
      })();

      /* ================= SUBMIT ================= */
      function copyText(t, done) { FLROSE_UI.copyText(t, done); }

      renderLangMasthead();
      renderFilterBar();
      renderCards();
      renderRoots();
    