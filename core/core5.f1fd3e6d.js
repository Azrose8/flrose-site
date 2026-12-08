
      (function () {
        "use strict";
        /* ---------- 与构建时一致的分句器：返回句子在原文中的区间 ---------- */
        function bkSplitSpans(text) {
          var ABBR = {"mr":1,"mrs":1,"ms":1,"dr":1,"st":1,"sr":1,"jr":1,"vs":1,"etc":1,"e.g":1,"i.e":1,"m":1,"mme":1,"mlle":1,"mm":1,"no":1,"vol":1,"jan":1,"feb":1,"mar":1,"apr":1,"jun":1,"jul":1,"aug":1,"sep":1,"sept":1,"oct":1,"nov":1,"dec":1,"gen":1,"sen":1,"gov":1,"capt":1,"lt":1,"col":1,"sgt":1,"rev":1,"hon":1,"fig":1,"al":1,"prof":1,"dr.":1};
          function isEnd(ch){ return ch==="."||ch==="!"||ch==="?"||ch==="…"||ch==="。"||ch==="！"||ch==="？"; }
          function isClose(ch){ return ch==="\""||ch==="”"||ch==="»"||ch===")"||ch==="]"||ch==="’"||ch==="'"; }
          var spans = [], n = text.length, start = 0, i = 0;
          function push(end) {
            var raw = text.slice(start, end);
            var t = raw.trim();
            if (t) {
              var lead = raw.length - raw.replace(/^\s+/, "").length;
              var trail = raw.length - raw.replace(/\s+$/, "").length;
              spans.push({ s: start + lead, e: end - trail, t: t });
            }
            start = end;
          }
          while (i < n) {
            var ch = text[i];
            if (isEnd(ch)) {
              var j = i;
              while (j < n && (isEnd(text[j]) || isClose(text[j]))) j++;
              if (ch === ".") {
                // abbreviation / initial check on the word before the dot
                var k = i - 1, word = "";
                while (k >= 0 && /[A-Za-zÀ-ÿ.]/.test(text[k])) { word = text[k] + word; k--; }
                var w = word.replace(/\.$/, "").toLowerCase();
                if (ABBR[w] || (word.length === 1 && /[A-ZÀ-Þ]/.test(word))) { i = j; continue; }
                // decimal number: digit . digit
                if (/[0-9]/.test(text[i-1] || "") && /[0-9]/.test(text[j] || "")) { i = j; continue; }
              }
              var rest = text.slice(j);
              if (/^\s*$/.test(rest)) { push(j); i = j; continue; }
              if (!/^\s/.test(rest)) { i = j; continue; } // no whitespace after punctuation: not a boundary
              var m = rest.match(/^\s+(\S)/);
              var nc = m ? m[1] : "";
              if (!/[A-ZÀ-Þ0-9"“«(\[—-]/.test(nc) && ch !== "?" && ch !== "!") { i = j; continue; }
              push(j); i = j; continue;
            }
            i++;
          }
          if (start < n) push(n);
          return spans;
        }
        window.bkSplitSpans = bkSplitSpans;

        /* ---------- 小工具 ---------- */
        function $(s, r) { return (r || document).querySelector(s); }
        function escU(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
        function normTxt(s) { return String(s || "").toLowerCase().replace(/\u0301/g, "").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim(); }
        var LANG_NAMES = {}; LANG_ORDER.forEach(function (c) { LANG_NAMES[c] = LANGS[c].nameZh; });
        function langNameOf(l) { return LANG_NAMES[l] || "英语"; }
        function speakCode(l) { return langOf(l).tts; }
        /* 归一化（小写、去重音符、折叠空白）并保留到原文下标的映射，用于定位选区 */
        function normWithMap(s) {
          var out = "", map = [], prevSpace = true;
          for (var i = 0; i < s.length; i++) {
            var c = s[i];
            if (c === "\u0301") continue;
            if (/\s/.test(c)) { if (!prevSpace) { out += " "; map.push(i); } prevSpace = true; continue; }
            out += c.toLowerCase(); map.push(i); prevSpace = false;
          }
          if (out.charAt(out.length - 1) === " ") { out = out.slice(0, -1); map.pop(); }
          map.push(s.length);
          return { t: out, map: map };
        }
        function wordEntry(w, lang) { try { return (typeof lookupWordEntry === "function") ? lookupWordEntry(w, lang) : null; } catch (e) { return null; } }

        function wordByWordHtml(text, lang, cap) {
          var words = String(text).split(/\s+/), seen = {}, parts = [], n = 0;
          for (var i = 0; i < words.length && n < cap; i++) {
            var w = words[i].replace(/^[^0-9A-Za-zÀ-ÿĀ-ſƀ-ɏЀ-ӿ぀-ヿ㐀-䶿一-鿿가-힯'’-]+|[^0-9A-Za-zÀ-ÿĀ-ſƀ-ɏЀ-ӿ぀-ヿ㐀-䶿一-鿿가-힯'’-]+$/g, "");
            if (!w) continue;
            var k = w.toLowerCase(); if (seen[k]) continue; seen[k] = 1;
            var e = wordEntry(w, lang);
            if (e && e.zh) {
              parts.push('<p class="lk-def"><b>' + escU(w) + '</b>' + (e.phon ? ' ' + escU(e.phon) : '') + ' — ' + escU(e.zh) + (e.base && e.base.toLowerCase() !== k ? '（原形 ' + escU(e.base) + '）' : '') + '</p>');
              n++;
            }
          }
          return parts.length ? '<p class="lk-sec">逐词解析（站内' + langNameOf(lang) + '词表）</p>' + parts.join("") : "";
        }

        /* 意群在句中的区间（原文坐标，空白折叠后匹配） */
        function chunkSpans(chunks, sentText) {
          var nm = normWithMap(sentText), res = [], pos = 0;
          (chunks || []).forEach(function (c) {
            var nc = normTxt(c[0]);
            var at = nm.t.indexOf(nc, pos);
            if (at < 0) { res.push(null); return; }
            var rawS = nm.map[at], rawE = nm.map[Math.min(at + nc.length, nm.map.length - 1)];
            res.push({ s: rawS, e: rawE, en: c[0], zh: c[1] });
            pos = at + nc.length;
          });
          return res;
        }
        function fragMeaning(chunks, sentText, selS, selE) {
          var cs = chunkSpans(chunks, sentText), picked = [];
          cs.forEach(function (c) { if (c && c.e > selS && c.s < selE) picked.push(c.zh); });
          return picked.join(" ");
        }
        function highlightSel(sentText, selS, selE) {
          if (selS == null || selE == null || selS >= selE) return escU(sentText);
          selS = Math.max(0, selS); selE = Math.min(sentText.length, selE);
          return escU(sentText.slice(0, selS)) + "<mark>" + escU(sentText.slice(selS, selE)) + "</mark>" + escU(sentText.slice(selE));
        }

        /* 一句的完整解析块：entry=[整句翻译, 结构讲解, 意群[[原文,中文]...]]；phrases=[[词组,语境义,用法]...]
           呈现顺序：片段/整句译文（醒目置顶）→「解析」连贯段（片段语法点+核心词语境义+放回整句的理解）
           → 所在原句（高亮选区）+整句翻译 → 意群拆解 → 重点词组 → 追问按钮（有预置补充才显示） */
        function selChunksOf(e, sentText, selS, selE) {
          if (!e || !e[2]) return [];
          var cs = chunkSpans(e[2], sentText), out = [];
          cs.forEach(function (c) { if (c && c.e > selS && c.s < selE) out.push(c); });
          return out;
        }
        function selPhrasesOf(phrases, selText) {
          if (!phrases || !phrases.length) return [];
          var ns = normTxt(selText);
          return phrases.filter(function (p) { var np = normTxt(p[0]); return np && (ns.indexOf(np) >= 0 || np.indexOf(ns) >= 0); });
        }
        function explainPara(o, selText, fragZh, whole) {
          var e = o.entry; if (!e) return "";
          var parts = [];
          var lang = o.lang || LANG_PAIR.code;
          if (!whole) {
            var gh = "";
            try { gh = grammarHints(selText, lang); } catch (err) {}
            if (gh) parts.push("先看所选片段本身：" + gh + "。");
          }
          selPhrasesOf(o.phrases, selText).forEach(function (p) {
            parts.push("「" + p[0] + "」在这里作「" + p[1] + "」解" + (p[2] ? "——" + p[2] : "") + "。");
          });
          if (e[1]) parts.push((whole ? "" : "放回整句看：") + e[1]);
          if (!whole && fragZh) parts.push("整句译为「" + e[0] + "」，所选片段对应的正是其中的「" + fragZh + "」这一部分，结合上下文就是这个意思。");
          if (!parts.length) return "";
          return '<p class="lk-sec">解析</p><p class="lk-def">' + escU(parts.join("")) + '</p>';
        }
        /* 选区里的核心词：有站内词条者，最多取 3 个（多义项者优先），并标注它所在的意群。
           供多词选区的追问补充使用，内容全部来自词表与句级数据已有字段，不编造词义。 */
        function coreWordEntries(o, selText, lang) {
          var words = String(selText || "").split(/\s+/), seen = {}, out = [];
          var cs = (o.entry && o.entry[2] && o.sentText) ? chunkSpans(o.entry[2], o.sentText) : [];
          for (var i = 0; i < words.length; i++) {
            var w = words[i].replace(/^[^0-9A-Za-zÀ-ÿĀ-ſƀ-ɏЀ-ӿ぀-ヿ가-힯'’-]+|[^0-9A-Za-zÀ-ÿĀ-ſƀ-ɏЀ-ӿ぀-ヿ가-힯'’-]+$/g, "");
            if (!w || w.length < 2) continue;
            var k = w.toLowerCase(); if (seen[k]) continue; seen[k] = 1;
            var we = wordEntry(w, lang);
            if (!we || !we.zh) continue;
            var item = { w: w, e: we, chunkEn: "", chunkZh: "" };
            var nw = normTxt(w);
            for (var j = 0; j < cs.length; j++) { if (cs[j] && normTxt(cs[j].en).indexOf(nw) >= 0) { item.chunkEn = cs[j].en; item.chunkZh = cs[j].zh; break; } }
            out.push(item);
            if (out.length >= 4) break;
          }
          out.sort(function (a, b) { var ma = /[；;、]/.test(a.e.zh) ? 0 : 1, mb = /[；;、]/.test(b.e.zh) ? 0 : 1; return ma - mb; });
          return out.slice(0, 3);
        }
        function followupHtml(o, selText, whole) {
          var e = o.entry, btns = [];
          var lang = o.lang || LANG_PAIR.code;
          var isMulti = /\s/.test(String(selText || "").trim());
          /* —— 为什么这样翻译：意群逐块对齐 + 词组用法 + 句子结构，全部来自预置数据 —— */
          var whyParts = [];
          var sc = e ? selChunksOf(e, o.sentText, o.selS == null ? 0 : o.selS, o.selE == null ? o.sentText.length : o.selE) : [];
          if (sc.length) whyParts.push("译法是把选区覆盖的意群逐块对齐后连成的：" + sc.map(function (c) { return "「" + c.en + "」译为「" + c.zh + "」"; }).join("；") + "。");
          selPhrasesOf(o.phrases, selText).forEach(function (p) { if (p[2]) whyParts.push("「" + p[0] + "」：" + p[2]); });
          if (!whyParts.length && e && e[1]) whyParts.push("先按句子结构定骨架：" + e[1] + "译文的语序与取词都跟着这个结构走。");
          if (!whyParts.length) { var gh0 = ""; try { gh0 = grammarHints(selText, lang); } catch (err0) {} if (gh0) whyParts.push(gh0 + "。译文先按这些结构线索定主干，再结合上下文取每个词的意思。"); }
          if (whyParts.length) btns.push({ q: "为什么这样翻译？", a: whyParts.join("") });
          var clean = String(selText || "").trim().replace(/^[^0-9A-Za-zÀ-ÿ'’-]+|[^0-9A-Za-zÀ-ÿ'’-]+$/g, "");
          if (!isMulti && clean && clean.length <= 40) {
            var we = null;
            try { we = wordEntry(clean, lang); } catch (err) {}
            if (we && we.zh && /[；;、]/.test(we.zh)) btns.push({ q: "这个词还有其他意思吗？", a: "站内词表给「" + clean + "」的完整释义是：" + we.zh + "。本句取的是与上下文对应的那一项；换一个句子，它可能取其他义项。" });
            if (we && we.coll) btns.push({ q: "再举个例子", a: "「" + clean + "」的常用搭配与例句（站内词表）：" + we.coll });
          }
          if (isMulti) {
            var cores = coreWordEntries(o, selText, lang);
            /* —— 其他意思：核心词的词表完整释义（多义项全列）+ 它在本句意群中的落点 —— */
            if (cores.length) {
              var lines = cores.map(function (c) {
                var s = "「" + c.w + "」站内词表释义：" + c.e.zh + "。";
                if (c.chunkEn) s += "在本句里它落在意群「" + c.chunkEn + "」中（整块译为「" + c.chunkZh + "」），取的是与这个语境对应的一项。";
                else if (!/[；;、]/.test(c.e.zh)) s += "词表里只收了这一项常用义。";
                return s;
              });
              btns.push({ q: "核心词的其他意思", a: lines.join("") });
            }
            /* —— 再举个例子：词组用法与核心词搭配/例句（已有字段）；都没有时以原句本身作实际用例 —— */
            var exParts = [];
            selPhrasesOf(o.phrases, selText).forEach(function (p) { if (p[2] && exParts.length < 2) exParts.push("「" + p[0] + "」的用法与例句（本文词组数据）：" + p[2]); });
            cores.forEach(function (c) { if (c.e.coll && exParts.length < 3) exParts.push("「" + c.w + "」的常用搭配与例句（站内词表）：" + c.e.coll); });
            if (!exParts.length && o.sentText) exParts.push("站内暂未收录这个片段的额外例句；它在原文中的实际用例就是上面这句：「" + o.sentText + "」" + (e && e[0] ? "（译文：" + e[0] + "）" : "") + "。");
            if (exParts.length) btns.push({ q: "再举个例子", a: exParts.join("") });
          }
          if (!btns.length) return "";
          return '<div class="lk-fu">' + btns.map(function (b) {
            return '<button type="button" class="toolbtn lk-fu-btn">' + escU(b.q) + '</button><div class="lk-fu-panel" style="display:none"><p class="lk-def">' + escU(b.a) + '</p></div>';
          }).join("") + '</div>';
        }
        /* 追问按钮：点击展开/收起本地预置补充讲解（事件委托，各弹窗共用） */
        document.addEventListener("click", function (e) {
          var b = e.target && e.target.closest ? e.target.closest(".lk-fu-btn") : null;
          if (!b) return;
          var p = b.nextElementSibling;
          if (p && p.classList.contains("lk-fu-panel")) p.style.display = (p.style.display === "block") ? "none" : "block";
        });
        function sentBlockHtml(o) {
          var e = o.entry;
          var whole = !e || (o.selS == null) || (o.selS <= 1 && o.selE >= o.sentText.replace(/\s+$/, "").length - 1);
          var selText = (o.selS != null && o.selE != null) ? o.sentText.slice(Math.max(0, o.selS), Math.min(o.sentText.length, o.selE)) : o.sentText;
          var fragZh = (!whole && e) ? fragMeaning(e[2], o.sentText, o.selS, o.selE) : "";
          var fragTop = !!(e && !whole && fragZh);
          var h = "";
          if (e) {
            if (fragTop) h += '<p class="lk-sec">所选片段翻译</p><p class="lk-trans">' + escU(fragZh) + '</p>';
            else h += '<p class="lk-sec">' + (e[3] === "g" ? "整句大意（站内词表拼合）" : "整句翻译") + '</p><p class="lk-trans">' + escU(e[0]) + '</p>';
            h += explainPara(o, selText, fragZh, whole);
          }
          /* 所在整句与整句翻译合并为一节：高亮原句紧跟其译文，不另起重复小节；
             选区为整句时译文已在顶部给出，这里不再重复 */
          h += '<p class="lk-sec">所在整句</p><p class="lk-sent">' + highlightSel(o.sentText, o.selS, o.selE) + '</p>';
          if (e) {
            if (fragTop) h += '<p class="lk-trans">' + escU(e[0]) + '</p>';
            if (e[2] && e[2].length) h += '<p class="lk-sec">意群拆解</p>' + e[2].map(function (c) { return '<p class="lk-def"><b>' + escU(c[0]) + '</b> — ' + escU(c[1]) + '</p>'; }).join("");
          }
          if (o.phrases && o.phrases.length) {
            h += '<p class="lk-sec">重点词组</p>' + o.phrases.map(function (p) {
              return '<p class="lk-def"><b>' + escU(p[0]) + '</b> — ' + escU(p[1]) + (p[2] ? '<br><span style="color:var(--ink-2)">' + escU(p[2]) + '</span>' : '') + '</p>';
            }).join("");
          }
          /* 追问按钮不在此处：由调用方在「逐词解析」之后统一追加，保证顺序为 …→逐词解析→追问 */
          return h;
        }

        /* ---------- 无预置数据时的本地规则解析（词表逐块组装，如实标注推导） ---------- */
        function splitClauses(text, lang) {
          var parts = String(text).split(/(?<=[;；:：,，、])\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
          var out = [];
          parts.forEach(function (p) {
            if (p.split(/\s+/).length > 9 && (LANGS[lang] && LANGS[lang].spaceSplit)) {
              var sub = p.split(/\s+(?=(?:and|but|or|which|who|that|because|when|while|et|mais|ou|qui|que|parce que|cuando|cuando|und|aber|weil|dass)\s)/i);
              sub.forEach(function (s2) { if (s2.trim()) out.push(s2.trim()); });
            } else out.push(p);
          });
          return out.length ? out : [String(text)];
        }
        function composeChunkZh(chunk, lang) {
          var words = String(chunk).split(/\s+/), glosses = [];
          words.forEach(function (w) {
            var clean = w.replace(/^[^0-9A-Za-zÀ-ÿĀ-ſƀ-ɏЀ-ӿ'’-]+|[^0-9A-Za-zÀ-ÿĀ-ſƀ-ɏЀ-ӿ'’-]+$/g, "");
            if (!clean) return;
            var e = wordEntry(clean, lang);
            if (e && e.zh) glosses.push(String(e.zh).split(/[；;]/)[0].split(/（/)[0]);
          });
          return glosses.length ? glosses.join(" ") : "";
        }
        function grammarHints(text, lang) {
          var t = " " + normTxt(text) + " ", hints = [];
          var gh = LANGS[lang] && LANGS[lang].grammarHints;
          if (gh) gh(t, text, hints);
          return hints.join("；");
        }
        LANGS.en.grammarHints = function (t, text, hints) {
            if (/\b(who|whom|whose|which|where|when)\b/.test(t)) hints.push("句中有关系词（who/which/where 等），它后面是一个定语从句，在修饰前面的名词，翻译时先译从句再接主句");
            if (/\b(because|although|though|if|unless|while|since|so that)\b/.test(t)) hints.push("句中有从属连词（because/although/if 等）引出的状语从句，表示原因、让步或条件");
            if (/\b(have|has|had)\s+\w+(ed|en)\b/.test(t) || /\bbeen\s+\w+/.test(t)) hints.push("have/has + 过去分词是完成时，表示动作已完成或对现在有影响");
            if (/\b(am|is|are|was|were|been|be)\s+\w+(ed|en)\b/.test(t)) hints.push("be + 过去分词是被动语态，主语是动作的承受者");
            if (/\b(to\s+\w+|in order to)\b/.test(t)) hints.push("to + 动词原形是不定式，常表目的或作定语/宾语");
            if (/^\s*(never|hardly|seldom|rarely|not only|so)\b/i.test(text)) hints.push("句首是 Never/Hardly 等否定或强调词时，英语常把助动词提前，构成部分倒装");
          };
        LANGS.fr.grammarHints = function (t, text, hints) {
            if (/\b(qui|que|dont|où|lequel|laquelle)\b/.test(t)) hints.push("qui/que/dont/où 是关系代词，引出定语从句修饰前面的名词；qui 作主语，que 作宾语，dont 相当于 de + 先行词");
            if (/\b(il faut que|bien que|pour que|avant que)\b/.test(t)) hints.push("il faut que / bien que 等后面要用虚拟式（subjonctif），动词形式与陈述式不同");
            if (/\b(a|as|avons|avez|ont|est|sont|suis|es|sommes|êtes)\s+\w+(é|i|u|t)\b/.test(t)) hints.push("avoir/être + 过去分词是复合过去时（passé composé），表示已完成的动作；用 être 作助动词时分词要与主语性数配合");
            if (/\w+(ais|ait|aient|ions|iez)\b/.test(t)) hints.push("词尾 -ais/-ait/-aient 是未完成过去时（imparfait），多表过去的背景、习惯或持续状态");
            if (/\bne\s+\w+\s+(pas|plus|jamais|rien|personne)\b/.test(t)) hints.push("ne … pas/plus/jamais 是法语否定结构，ne 与 pas 等夹住变位动词");
            if (/\b(si|quand|lorsque|parce que|puisque|comme)\b/.test(t)) hints.push("句中有 si/quand/parce que 等连词引出的从句，表示条件、时间或原因");
          };
        LANGS.de.grammarHints = function (t, text, hints) {
            hints.push("德语主动词在第二位，从句中变位动词移到句末；名词首字母大写，先按主句骨架（主语+动词）抓结构");
            if (/\b(der|die|das|dem|den|des)\b/.test(t)) hints.push("der/die/das 等冠词会变格：看它后面的名词是主语（一格）、直接宾语（四格）还是间接宾语/介词对象（三格）");
          };
        LANGS.ru.grammarHints = function (t, text, hints) {
            hints.push("俄语语序灵活，靠名词变格判断成分：主格作主语，宾格作直接宾语，属格表所属/否定对象，前置格与 в/на 连用表地点");
          };
        LANGS.ja.grammarHints = function (t, text, hints) {
            hints.push("日语句子谓语在句末，助词决定成分：は 提话题，が 标主语，を 标宾语，に/へ 表方向或时间，で 表场所/手段");
          };
        LANGS.ko.grammarHints = function (t, text, hints) {
            hints.push("韩语句子谓语在句末，助词决定成分：은/는 提话题，이/가 标主语，을/를 标宾语，에/에서 表时间地点");
          };
        LANGS.es.grammarHints = function (t, text, hints) {
            hints.push("西班牙语动词变位包含人称信息，主语常省略；que 引出从句，虚拟式多出现在愿望、怀疑、建议类主句之后");
          };
        LANGS.it.grammarHints = function (t, text, hints) {
            hints.push("意大利语动词变位包含人称信息，主语常省略；che 引出从句，名词形容词有阴阳性与单复数配合");
          };
        function genericParseHtml(text, lang) {
          var chunks = splitClauses(text, lang);
          var h = "", transParts = [], chunkHtml = "";
          chunks.forEach(function (c) {
            var zh = composeChunkZh(c, lang);
            if (zh) transParts.push(zh);
            chunkHtml += '<p class="lk-def"><b>' + escU(c) + '</b> — ' + (zh ? escU(zh) : '（站内词表未覆盖这一块，结合整句语境理解）') + '</p>';
          });
          if (transParts.length) h += '<p class="lk-sec">所选片段大意（逐块推导）</p><p class="lk-trans">' + escU(transParts.join(" ")) + '</p>';
          h += '<p class="lk-sec">意群拆解（本地规则）</p>' + chunkHtml;
          var gh = grammarHints(text, lang);
          if (gh) h += '<p class="lk-sec">结构/语法提示</p><p class="lk-def">' + escU(gh) + '</p>';
          h += '<p class="lk-note">这一段没有预置的逐句解析，以上由站内词表逐词组合、在本地推导，个别词义按最常见义项给出，属于按语境推断，请结合原句核对。</p>';
          return h;
        }

        /* ---------- 书刊：句级解析（供书刊模块 openWordPopup 调用） ---------- */
        function rangeIntersects(range, el) {
          try { if (typeof range.intersectsNode === "function") return range.intersectsNode(el); } catch (e) {}
          try {
            return (el.contains(range.startContainer) || el.contains(range.endContainer) ||
              (range.compareBoundaryPoints(Range.END_TO_START, elRangeOf(el)) < 0 && range.compareBoundaryPoints(Range.START_TO_END, elRangeOf(el)) > 0));
          } catch (e) { return false; }
          function elRangeOf(x) { var r = document.createRange(); r.selectNodeContents(x); return r; }
        }
        function offsetIn(el, container, offset) {
          try {
            var r = document.createRange();
            r.selectNodeContents(el);
            r.setEnd(container, offset);
            return r.toString().length;
          } catch (e) { return null; }
        }
        window.__bkSentHtml = function (text, lang, ctx) {
          var cur = (typeof window.__bkCurrent === "function") ? window.__bkCurrent() : null;
          if (!cur || !ctx || !ctx.range) return null;
          var book = cur.book, ch = cur.ch, range = ctx.range;
          var body = document.getElementById("book-reader-body");
          if (!body) return null;
          var data = (typeof BOOK_SENT_DATA !== "undefined") ? BOOK_SENT_DATA[book.id] : null;
          var blocks = [], fus = [];
          var ps = body.querySelectorAll(".bk-p");
          Array.prototype.forEach.call(ps, function (p) {
            if (!rangeIntersects(range, p)) return;
            var wrap = p.closest ? p.closest(".bk-para") : null;
            if (!wrap) return;
            var paraIdx = parseInt(wrap.getAttribute("data-para"), 10) || 0;
            var side = (p.getAttribute("data-lang") === LANG_PAIR.code || (p.classList && p.classList.contains("bk-p-en"))) ? LANG_PAIR.code : (isBi(book) ? book.lang : "main");
            var pText = p.textContent;
            var selS = 0, selE = pText.length;
            if (p.contains(range.startContainer)) { var a = offsetIn(p, range.startContainer, range.startOffset); if (a != null) selS = a; }
            if (p.contains(range.endContainer)) { var b = offsetIn(p, range.endContainer, range.endOffset); if (b != null) selE = b; }
            var spans = bkSplitSpans(pText);
            var tree = null;
            if (data) tree = isBi(book) ? (side === LANG_PAIR.code ? data[LANG_PAIR.code] : data[book.lang]) : data;
            var paraData = (tree && tree[ch] && tree[ch][paraIdx]) ? tree[ch][paraIdx] : null;
            var chap = book.chapters[ch] || {};
            var pool = isBi(book) ? (side === LANG_PAIR.code ? (chap.phrasesEn || []) : (chap.phrases || [])) : (chap.phrases || []);
            spans.forEach(function (sp, si) {
              if (sp.e <= selS || sp.s >= selE) return;
              var entry = paraData ? paraData[si] : null;
              var relS = Math.max(0, selS - sp.s), relE = Math.min(sp.t.length, selE - sp.s);
              var low = normTxt(sp.t), phr = [];
              pool.forEach(function (x) { if (x.para === paraIdx && low.indexOf(normTxt(x.p)) >= 0) phr.push([x.p, x.z, x.u]); });
              var sideLang = side === book.lang && isBi(book) ? side : LANG_PAIR.code;
              var block = sentBlockHtml({ sentText: sp.t, selS: relS, selE: relE, entry: entry, phrases: phr, lang: sideLang });
              if (!entry) block += genericParseHtml(sp.t, sideLang);
              blocks.push(block);
              fus.push(followupHtml({ sentText: sp.t, selS: relS, selE: relE, entry: entry, phrases: phr, lang: sideLang }, sp.t.slice(relS, relE)));
            });
          });
          if (!blocks.length) return null;
          var h = '<p class="lk-orig">' + escU(text) + '</p>';
          if (blocks.length > 1) h += '<p class="lk-note">所选内容跨 ' + blocks.length + ' 句，逐句解析如下。</p>';
          h += blocks.join('<hr class="lk-div">');
          h += wordByWordHtml(text, lang, 12);
          h += fus.join("");
          h += '<p class="lk-speak-note" id="bk-lk-note"></p>';
          return h;
        };

        /* ---------- 文章：跨句选区逐句解析（供 doLookup 调用） ---------- */
        window.__uniMultiSent = function (text, article, lang) {
          if (!article || !article.paras || typeof currentSelection !== "function") return null;
          var cs = null;
          try { cs = currentSelection(); } catch (e) {}
          if (!cs || !cs.range) return null;
          var range = cs.range;
          var reader = document.getElementById("reader-article");
          if (!reader) return null;
          var items = [];
          var blocksEls = reader.querySelectorAll(".sent-block");
          if (blocksEls.length) {
            Array.prototype.forEach.call(blocksEls, function (b) {
              var sentEl = b.querySelector(".sent") || b;
              if (rangeIntersects(range, sentEl)) items.push({ pi: parseInt(b.getAttribute("data-para"), 10) || 0, si: parseInt(b.getAttribute("data-sent"), 10) || 0, el: sentEl });
            });
          } else {
            Array.prototype.forEach.call(reader.querySelectorAll(".para"), function (sec) {
              var pi = parseInt(sec.getAttribute("data-para"), 10) || 0;
              Array.prototype.forEach.call(sec.querySelectorAll(".para-text .sent"), function (sp, si) {
                if (rangeIntersects(range, sp)) items.push({ pi: pi, si: si, el: sp });
              });
            });
          }
          if (!items.length) return null;
          if (items.length === 1) {
            var d0 = article.paras[items[0].pi] && article.paras[items[0].pi].sents[items[0].si];
            if (!d0) return null;
            if (normTxt(text).length <= normTxt(d0.t).length + 2) return null; /* 单句内或整句：走原有流程 */
          }
          var out = [], fus = [];
          items.forEach(function (it) {
            var para = article.paras[it.pi]; if (!para) return;
            var d = para.sents[it.si]; if (!d) return;
            var elText = it.el.textContent;
            var selS = 0, selE = elText.length;
            if (it.el.contains(range.startContainer)) { var a = offsetIn(it.el, range.startContainer, range.startOffset); if (a != null) selS = a; }
            if (it.el.contains(range.endContainer)) { var b = offsetIn(it.el, range.endContainer, range.endOffset); if (b != null) selE = b; }
            var entry = [d.trans || "", d.structure || "", d.chunks || []];
            var phr = (d.phrases || []).map(function (p) { return [p[0], p[1], p[2]]; });
            out.push(sentBlockHtml({ sentText: d.t, selS: selS, selE: selE, entry: entry, phrases: phr, lang: lang }));
            fus.push(followupHtml({ sentText: d.t, selS: selS, selE: selE, entry: entry, phrases: phr, lang: lang }, elText.slice(selS, selE)));
          });
          if (!out.length) return null;
          var h = '<p class="lk-note">所选内容跨 ' + out.length + ' 句，逐句解析如下（片段在各句中的意思已标在每句下方）。</p>';
          h += out.join('<hr class="lk-div">');
          h += wordByWordHtml(text, lang, 12);
          h += fus.join("");
          return h;
        };

        /* ---------- 统一弹窗（语言体系 / 词根 / 搜词结果 / 首页说明 / 书目详情） ---------- */
        var uniBox = document.getElementById("uni-lookup");
        var uniBody = document.getElementById("uni-lk-body");
        var uniSpeakState = { text: "", lang: LANG_PAIR.code };
        function uniShow(html, text, lang) {
          if (!uniBox || !uniBody) return;
          uniBody.innerHTML = html;
          uniSpeakState.text = text; uniSpeakState.lang = lang;
          uniBox.style.display = "flex";
        }
        function uniHide() { if (uniBox) uniBox.style.display = "none"; }
        var uniClose = document.getElementById("uni-lk-close");
        if (uniClose) uniClose.addEventListener("click", uniHide);
        var uniSpeak = document.getElementById("uni-lk-speak");
        if (uniSpeak) uniSpeak.addEventListener("click", function () {
          if (!uniSpeakState.text) return;
          if (!("speechSynthesis" in window)) {
            var n = document.createElement("p"); n.className = "lk-speak-note"; n.textContent = "朗读失败：这个浏览器不支持语音朗读，换 Chrome 或 Edge 打开即可听。";
            uniBody.appendChild(n); return;
          }
          try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(uniSpeakState.text); u.lang = speakCode(uniSpeakState.lang); speechSynthesis.speak(u); } catch (e) {}
        });
        /* 拖动 */
        var uniHandle = document.getElementById("uni-lk-handle"), uniDrag = null;
        if (uniHandle && uniBox) {
          uniHandle.addEventListener("pointerdown", function (e) {
            if (e.target.closest && e.target.closest("button")) return;
            var r = uniBox.getBoundingClientRect();
            uniBox.style.left = r.left + "px"; uniBox.style.top = r.top + "px";
            uniBox.style.right = "auto"; uniBox.style.bottom = "auto"; uniBox.style.width = r.width + "px";
            uniDrag = { dx: e.clientX - r.left, dy: e.clientY - r.top, hb: uniHandle.getBoundingClientRect().bottom - r.top };
            try { uniHandle.setPointerCapture(e.pointerId); } catch (err) {}
          });
          /* 半出界拖动：可向左/右/下拖出视口边缘被裁掉；标题栏至少保留 80px 宽度在视口内、
             且上下完整可见（hb = 弹窗顶边到标题栏底边的距离），保证随时能抓回 */
          uniHandle.addEventListener("pointermove", function (e) {
            if (!uniDrag) return;
            var w = uniBox.offsetWidth;
            var minX = Math.min(0, 80 - w), maxX = Math.max(0, window.innerWidth - 80);
            var maxY = Math.max(0, window.innerHeight - uniDrag.hb);
            uniBox.style.left = Math.min(Math.max(minX, e.clientX - uniDrag.dx), maxX) + "px";
            uniBox.style.top = Math.min(Math.max(0, e.clientY - uniDrag.dy), maxY) + "px";
            if (e.cancelable) e.preventDefault();
          });
          uniHandle.addEventListener("pointerup", function () { uniDrag = null; });
          uniHandle.addEventListener("pointercancel", function () { uniDrag = null; });
          /* 窗口尺寸变化/横竖屏切换后：仅当标题栏已不可达时才拉回可达范围，其余不干预 */
          window.addEventListener("resize", function () {
            if (!uniBox || uniBox.style.display !== "flex" || !uniBox.style.left) return;
            var r = uniBox.getBoundingClientRect();
            var hb = uniHandle.getBoundingClientRect().bottom - r.top;
            var minX = Math.min(0, 80 - r.width), maxX = Math.max(0, window.innerWidth - 80);
            var maxY = Math.max(0, window.innerHeight - hb);
            var nx = Math.min(Math.max(minX, r.left), maxX), ny = Math.min(Math.max(0, r.top), maxY);
            if (nx !== r.left || ny !== r.top) { uniBox.style.left = nx + "px"; uniBox.style.top = ny + "px"; }
          });
        }
        document.addEventListener("pointerdown", function (e) {
          if (uniBox && uniBox.style.display === "flex" && !uniBox.contains(e.target)) uniHide();
        });
        /* 语言体系概览卡片与词根列表卡片本身是「点按打开详情」的区域：在卡内拖动选字后，
           浏览器会补发一次 click，若不拦截就会跳进详情、把选区和刚弹出的解析冲掉。
           这里在捕获阶段判断：本次按下有实际拖动距离、且当前选区非空并落在被点卡片内时，
           吞掉这次 click；普通点按（无拖动）不受影响，照常打开详情。 */
        var cardDownPos = null;
        document.addEventListener("pointerdown", function (e) { cardDownPos = { x: e.clientX, y: e.clientY }; }, true);
        document.addEventListener("click", function (e) {
          var moved = cardDownPos && (Math.abs(e.clientX - cardDownPos.x) + Math.abs(e.clientY - cardDownPos.y) > 6);
          cardDownPos = null;
          if (!moved || !e.target || !e.target.closest) return;
          var card = e.target.closest(".ls-card[data-langsys]") || e.target.closest(".root-tile");
          if (!card) return;
          var s = window.getSelection();
          if (s && !s.isCollapsed && s.anchorNode && card.contains(s.anchorNode)) { e.preventDefault(); e.stopPropagation(); }
        }, true);

        function detectLang(text) {
          var byRank = function (key) { return LANG_ORDER.filter(function (c) { return LANGS[c][key]; }).sort(function (a, b) { return LANGS[a][key + "Rank"] - LANGS[b][key + "Rank"]; }); };
          var scriptLangs = byRank("detectScript");
          for (var si = 0; si < scriptLangs.length; si++) { if (LANGS[scriptLangs[si]].detectScript.test(text)) return scriptLangs[si]; }
          var w = (String(text).split(/\s+/)[0] || "").replace(/^[^A-Za-zÀ-ÿ'’-]+|[^A-Za-zÀ-ÿ'’-]+$/g, "");
          var order = LANG_ORDER.filter(function (c) { return LANGS[c].detectWord; }).sort(function (a, b) { return (LANGS[a].detectWordRank || 0) - (LANGS[b].detectWordRank || 0); });
          for (var i = 0; i < order.length; i++) { if (w && wordEntry(w, order[i])) return order[i]; }
          var diaLangs = byRank("detectDiacritic");
          for (var di2 = 0; di2 < diaLangs.length; di2++) { if (LANGS[diaLangs[di2]].detectDiacritic.test(text)) return diaLangs[di2]; }
          return LANG_PAIR.code;
        }

        /* 语言体系预置句级数据：{lang: [[原句, 翻译, 结构, 意群], ...]} */
        var langsysMap = null;
        function langsysLookup(text, lang) {
          if (typeof LANGSYS_SENT_DATA === "undefined" || !LANGSYS_SENT_DATA[lang]) return null;
          if (!langsysMap) {
            langsysMap = {};
            Object.keys(LANGSYS_SENT_DATA).forEach(function (L) {
              langsysMap[L] = LANGSYS_SENT_DATA[L].map(function (row) { return { row: row, key: normTxt(row[0]) }; });
            });
          }
          var sel = normTxt(text);
          var list = langsysMap[lang] || [];
          for (var i = 0; i < list.length; i++) {
            var k = list[i].key;
            if (k === sel) return { row: list[i].row, selS: 0, selE: list[i].row[0].length };
            if (k.indexOf(sel) >= 0 && sel.length >= Math.min(12, k.length * 0.5)) {
              var nm = normWithMap(list[i].row[0]);
              var at = nm.t.indexOf(sel);
              if (at >= 0) return { row: list[i].row, selS: nm.map[at], selE: nm.map[Math.min(at + sel.length, nm.map.length - 1)] };
              return { row: list[i].row, selS: 0, selE: list[i].row[0].length };
            }
            if (sel.indexOf(k) >= 0 && k.length >= 8) return { row: list[i].row, selS: 0, selE: list[i].row[0].length };
          }
          return null;
        }

        /* 词根数据匹配：选中词根形、派生词 */
        function rootsLookup(text, lang) {
          if (typeof ROOTS_BY_LANG === "undefined") return null;
          var list = ROOTS_BY_LANG[lang] || [];
          var sel = normTxt(text);
          for (var i = 0; i < list.length; i++) {
            var r = list[i];
            if (normTxt(String(r.f).replace(/-$/, "")) === sel || normTxt(r.f) === sel) {
              var exHtml = (r.ex || []).map(function (x) { return '<p class="lk-def"><b>' + escU(x[0]) + '</b>' + (x[1] ? ' ' + escU(x[1]) : '') + ' — ' + escU(x[2] || "") + '</p>'; }).join("");
              return '<p class="lk-orig">' + escU(text) + '</p>' +
                '<p class="lk-sec">词根/词缀</p><p class="lk-trans">' + escU(r.f) + (r.o ? '（' + escU(r.o) + '）' : '') + ' — ' + escU(r.m || "") + '</p>' +
                (r.d ? '<p class="lk-sec">讲解</p><p class="lk-def">' + escU(r.d) + '</p>' : '') +
                (exHtml ? '<p class="lk-sec">派生词</p>' + exHtml : '');
            }
            var exs = r.ex || [];
            for (var j = 0; j < exs.length; j++) {
              if (normTxt(exs[j][0]) === sel) {
                var x = exs[j];
                return '<p class="lk-orig">' + escU(text) + '</p>' +
                  (x[1] ? '<p class="lk-phon">' + escU(x[1]) + '</p>' : '') +
                  '<p class="lk-trans">' + escU(x[2] || "") + '</p>' +
                  (x[3] ? '<p class="lk-sec">例句/搭配</p><p class="lk-def">' + escU(x[3]) + '</p>' : '') +
                  '<p class="lk-sec">词根构成</p><p class="lk-def">来自词根 <b>' + escU(r.f) + '</b>' + (r.o ? '（' + escU(r.o) + '）' : '') + '，核心义：' + escU(r.m || "") + (r.d ? '。' + escU(r.d) : '') + '</p>';
              }
            }
          }
          return null;
        }

        function uniOpen(text, lang, zone) {
          var isSingle = !/\s/.test(text) && text.length <= 40;
          var html = "";
          if (isSingle) {
            if (zone === "roots") { var rh = rootsLookup(text, lang); if (rh) { uniShow(rh, text, lang); return; } }
            var e = wordEntry(text, lang);
            html = '<p class="lk-orig">' + escU(text) + '</p>';
            if (e && e.zh) {
              html += (e.phon ? '<p class="lk-phon">' + escU(e.phon) + '</p>' : '') +
                '<p class="lk-trans">' + escU(e.zh) + '</p>' +
                (e.coll ? '<p class="lk-def">' + escU(e.coll) + '</p>' : '') +
                (e.pos ? '<p class="lk-note">' + escU(e.pos) + '</p>' : '') +
                (e.base && e.base.toLowerCase() !== text.toLowerCase() ? '<p class="lk-note">原形：' + escU(e.base) + '</p>' : '');
              if (zone === "roots") { var rh2 = rootsLookup(text, lang); if (rh2) html += '<hr class="lk-div">' + rh2.replace(/<p class="lk-orig">[\s\S]*?<\/p>/, ""); }
            } else if (zone === "roots" && rootsLookup(text, lang)) {
              html = rootsLookup(text, lang);
            } else {
              html += '<p class="lk-def">站内' + langNameOf(lang) + '词表暂未收录这个词，可结合所在句子语境理解；选中整句可看逐句解析。</p>';
            }
            uniShow(html, text, lang);
            return;
          }
          /* 多词：1) 语言体系预置句级数据 */
          if (zone === "langsys") {
            var hit = langsysLookup(text, lang);
            if (hit) {
              var row = hit.row;
              html = '<p class="lk-orig">' + escU(text) + '</p>' +
                sentBlockHtml({ sentText: row[0], selS: hit.selS, selE: hit.selE, entry: [row[1], row[2], row[3]], phrases: null, lang: lang }) +
                wordByWordHtml(text, lang, 12) +
                followupHtml({ sentText: row[0], selS: hit.selS, selE: hit.selE, entry: [row[1], row[2], row[3]], phrases: null, lang: lang }, text);
              uniShow(html, text, lang);
              return;
            }
          }
          /* 2) 文章预置句级数据（搜词结果/首页可能引用文章句子） */
          var baked = null;
          try { if (typeof findBakedSentenceInAll === "function") baked = findBakedSentenceInAll(text); } catch (e2) {}
          if (baked && baked.sent) {
            var bs = baked.sent;
            var nm2 = normWithMap(bs.t), selN = normTxt(text), at2 = nm2.t.indexOf(selN);
            var sS = 0, sE = bs.t.length;
            if (at2 >= 0) { sS = nm2.map[at2]; sE = nm2.map[Math.min(at2 + selN.length, nm2.map.length - 1)]; }
            html = '<p class="lk-orig">' + escU(text) + '</p>' +
              sentBlockHtml({ sentText: bs.t, selS: sS, selE: sE, entry: [bs.trans || "", bs.structure || "", bs.chunks || []], phrases: (bs.phrases || []).map(function (p) { return [p[0], p[1], p[2]]; }), lang: lang }) +
              wordByWordHtml(text, lang, 12) +
              followupHtml({ sentText: bs.t, selS: sS, selE: sE, entry: [bs.trans || "", bs.structure || "", bs.chunks || []], phrases: (bs.phrases || []).map(function (p) { return [p[0], p[1], p[2]]; }), lang: lang }, text);
            uniShow(html, text, lang);
            return;
          }
          /* 3) 词根派生词/搭配 */
          if (zone === "roots") { var rh3 = rootsLookup(text, lang); if (rh3) { uniShow(rh3 + wordByWordHtml(text, lang, 10), text, lang); return; } }
          /* 4) 本地规则当场解析 */
          html = '<p class="lk-orig">' + escU(text) + '</p>' + genericParseHtml(text, lang) + wordByWordHtml(text, lang, 12);
          uniShow(html, text, lang);
        }

        /* 守卫 + 区域/语言判定。触发时机与全站一致：按下鼠标/手指期间绝不触发，
           松开后等选区稳定 350ms（触摸 400ms）再打开；等待期间选区再变则重新计时。 */
        var uniTimer = null, uniLastKey = "";
        var uniPtrDown = false, uniTouch = false;
        function uniSchedule() {
          if (uniTimer) clearTimeout(uniTimer);
          uniTimer = setTimeout(uniTryOpen, uniTouch ? 400 : 350);
        }
        document.addEventListener("mousedown", function () { uniPtrDown = true; }, true);
        document.addEventListener("mouseup", function () { if (!uniPtrDown) return; uniPtrDown = false; uniSchedule(); }, true);
        document.addEventListener("touchstart", function () { uniPtrDown = true; uniTouch = true; if (uniTimer) clearTimeout(uniTimer); }, { capture: true, passive: true });
        document.addEventListener("touchend", function () { uniPtrDown = false; uniSchedule(); }, true);
        document.addEventListener("selectionchange", function () {
          var vR = $("#view-reader"), vB = $("#view-bookread");
          if (vR && !vR.classList.contains("hidden")) return;
          if (vB && !vB.classList.contains("hidden")) return;
          if (uniPtrDown) { if (uniTimer) clearTimeout(uniTimer); return; }
          uniSchedule();
        });
        function uniTryOpen() {
          if (uniPtrDown) return;
          {
            var s = window.getSelection();
            if (!s || s.isCollapsed) { uniLastKey = ""; return; }
            var text = s.toString().trim().replace(/\s+/g, " ");
            if (!text || text.length > 400) return;
            if (!/[A-Za-zÀ-ÿĀ-ſƀ-ɏЀ-ӿ぀-ヿ가-힯]/.test(text)) return; /* 纯中文不触发 */
            var node = s.anchorNode; if (!node) return;
            var el = node.nodeType === 1 ? node : node.parentElement; if (!el || !el.closest) return;
            if (el.closest("#uni-lookup") || el.closest("#lookup") || el.closest("#book-lookup")) return;
            if (el.closest("button") || el.closest("input") || el.closest("textarea") || el.closest("select") || el.closest("nav") || el.closest("a")) return;
            var zone = null, lang = null;
            if (el.closest("#langsys-detail")) {
              zone = "langsys";
              lang = (typeof langsysDetailLang !== "undefined" && langsysDetailLang) ? langsysDetailLang : detectLang(text);
            } else if (el.closest(".ls-card[data-langsys]")) {
              /* 语言体系概览卡片：语言以卡片标注为准 */
              zone = "langsys";
              lang = el.closest(".ls-card[data-langsys]").getAttribute("data-langsys") || detectLang(text);
            } else if (el.closest("#roots-list")) {
              /* 词根词缀列表区：语言以当前词根列表的语言页签为准 */
              zone = "roots";
              lang = (typeof rootsLang !== "undefined" && rootsLang) ? rootsLang : detectLang(text);
            } else if (el.closest("#root-detail")) {
              zone = "roots";
              lang = (typeof rootsLang !== "undefined" && rootsLang) ? rootsLang : detectLang(text);
            } else if (el.closest("#word-search-result")) {
              zone = "search"; lang = detectLang(text);
            } else if (el.closest("#view-book")) {
              zone = "bookdetail"; lang = detectLang(text);
            } else if (el.closest("#view-index") && !el.closest(".card") && !el.closest("[data-open]")) {
              zone = "index"; lang = detectLang(text);
            }
            if (!zone || !lang) return;
            var key = text + "|" + zone + "|" + lang;
            if (key === uniLastKey && uniBox && uniBox.style.display === "flex") return;
            uniLastKey = key;
            uniOpen(text, lang, zone);
          }
        }
      })();
    