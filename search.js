/*
  GLOBAL SEARCH
  -------------
  One file for the whole feature:
    1. Index   - built at runtime from content.js (window.SITE), so there is no second copy of the content.
                 Each content type has its own "source" function below. To make something new searchable later
                 (blog posts, devlogs...), add its data to content.js and push one more source into SOURCES.
    2. Engine  - Turkish/English normalization, synonyms, partial + fuzzy matching, weighted ranking.
    3. Overlay - navbar search button, Ctrl/Cmd + K, live suggestions.
    4. Page    - the full results page at /search/?q=...
  Nothing typed here is sent anywhere: everything runs in the browser.
*/
(function () {
  "use strict";
  var T = window.SITE && window.SITE.en;
  if (!T) { return; }

  // Site root (the folder that holds search.js), so links work from /, /projects/x/ and /search/
  var me = document.currentScript;
  var ROOT = me && me.src ? me.src.replace(/[^\/]*$/, "") : "/";
  var SEARCH_URL = ROOT + "search/";
  var VERSION = me && /[?&]v=(\d+)/.test(me.src) ? me.src.match(/[?&]v=(\d+)/)[1] : "";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =====================================================================
     1. TEXT NORMALIZATION
     ===================================================================== */
  // Character by character, one output char per input char, so match positions map straight back to the original text.
  var FOLD = { "ı": "i", "İ": "i", "I": "i", "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g", "ü": "u", "Ü": "u", "ö": "o", "Ö": "o",
    "ç": "c", "Ç": "c", "â": "a", "Â": "a", "î": "i", "Î": "i", "û": "u", "Û": "u", "é": "e", "è": "e", "á": "a", "í": "i", "ó": "o", "ú": "u" };
  function norm(s) {
    s = String(s || "");
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i), f = FOLD[c];
      if (f === undefined) { f = c.toLowerCase(); if (f.length !== 1) { f = c; } }
      out += /[a-z0-9#+\/]/.test(f) ? f : " ";
    }
    return out;
  }
  // Same rule as script.js uses for the section anchors (#xp-..., #about-..., #core-...)
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }

  var TOKEN_RE = /[a-z0-9#+]+(?:\/[a-z0-9]+)*/g;
  var STOP = { and: 1, or: 1, the: 1, of: 1, in: 1, for: 1, to: 1, with: 1, my: 1, on: 1, at: 1, an: 1, ve: 1, ile: 1, icin: 1, bir: 1, da: 1, de: 1 };
  // Light English stemming so "levels" finds "level", "designer" finds "design"...
  function stem(t) {
    if (t.length > 5 && /ings$/.test(t)) { return t.slice(0, -4); }
    if (t.length > 4 && /ing$/.test(t)) { return t.slice(0, -3); }
    if (t.length > 4 && /ers$/.test(t)) { return t.slice(0, -3); }
    if (t.length > 4 && /(er|ed|es)$/.test(t)) { return t.slice(0, -2); }
    if (t.length > 3 && /s$/.test(t) && !/ss$/.test(t)) { return t.slice(0, -1); }
    return t;
  }
  function tokens(s) { return norm(s).match(TOKEN_RE) || []; }
  function stems(s) {
    var seen = {}, out = [];
    tokens(s).forEach(function (t) { var st = stem(t); if (!seen[st]) { seen[st] = 1; out.push(st); } });
    return out;
  }

  /* Small Turkish -> English (and English -> English) synonym map. Keys and values are normalized text. */
  var SYN = {
    "oyun tasarimi": ["game design"], "oyun tasarimcisi": ["game designer"], "oyun tasarimci": ["game designer"],
    "seviye tasarimi": ["level design"], "bolum tasarimi": ["level design"], "level tasarimi": ["level design"],
    "urun yonetimi": ["product management"], "urun yoneticisi": ["product manager"], "urun stratejisi": ["product strategy"],
    "veri analizi": ["data analysis", "analytics"], "data analysis": ["analytics", "kpi"], "data analytics": ["analytics"],
    "veri": ["data"], "analiz": ["analysis", "analytics"], "analizi": ["analysis"],
    "prototipleme": ["prototyping"], "prototip": ["prototype"],
    "canli operasyon": ["liveops"], "canli operasyonlar": ["liveops"], "live ops": ["liveops"], "live operations": ["liveops"],
    "a b test": ["a/b testing"], "a b testing": ["a/b testing"], "ab test": ["a/b testing"], "ab testing": ["a/b testing"], "split test": ["a/b testing"],
    "yapay zeka": ["ai"], "artificial intelligence": ["ai"],
    "oyun gelistirme": ["game development", "game developer"], "oyun gelistiricisi": ["game developer"], "oyun gelistirici": ["game developer"],
    "gelistirici": ["developer"], "gelistirme": ["development"],
    "ekip yonetimi": ["team leadership", "team coordination"], "takim yonetimi": ["team leadership"], "liderlik": ["leadership"],
    "uretim planlamasi": ["production planning"], "uretim planlama": ["production planning"], "uretim": ["production"],
    "kpi takibi": ["kpi"], "kpi tracking": ["kpi"], "metrics": ["kpi", "analytics"], "metrikler": ["kpi"], "metrik": ["kpi"],
    "mobil oyun": ["mobile game"], "mobil": ["mobile"], "oyunlar": ["games"], "oyun": ["game"],
    "bulmaca": ["puzzle"], "strateji": ["strategy"], "hayatta kalma": ["survival"], "kelime": ["word"],
    "staj": ["internship"], "stajyer": ["internship"], "egitim": ["education"], "universite": ["university"], "okul": ["university"],
    "is deneyimi": ["experience"], "deneyim": ["experience"], "tecrube": ["experience"], "projeler": ["projects"], "proje": ["project"],
    "araclar": ["tools"], "arac": ["tool"], "beceriler": ["skills"], "yetenekler": ["skills"], "hakkimda": ["about"], "iletisim": ["contact"],
    "ozgecmis": ["cv"], "resume": ["cv"], "tasarimci": ["designer"], "tasarim": ["design"], "seviye": ["level"],
    "yonetici": ["manager"], "yonetim": ["management"], "c sharp": ["c#"], "csharp": ["c#"], "unreal": ["unreal engine"],
    "dokumantasyon": ["documents"], "gdd": ["game design documents"], "monetizasyon": ["monetization"], "ekonomi": ["economy"]
  };
  var SYN_KEYS = Object.keys(SYN).sort(function (a, b) { return b.length - a.length; });

  // The query plus its synonym variants ("oyun tasarımı" -> "game design")
  function variants(q) {
    var base = " " + tokens(q).join(" ") + " ";
    var out = [base.trim()];
    var a = base, b = base, changed = false;
    SYN_KEYS.forEach(function (k) {
      var key = " " + k + " ";
      if (a.indexOf(key) !== -1) { a = a.split(key).join(" " + SYN[k][0] + " "); changed = true; }
      if (b.indexOf(key) !== -1) { b = b.split(key).join(" " + (SYN[k][1] || SYN[k][0]) + " "); }
    });
    if (changed) { out.push(a.trim()); if (b !== a) { out.push(b.trim()); } }
    return out.filter(function (v, i) { return v && out.indexOf(v) === i; });
  }

  // Damerau-Levenshtein distance with an early cut-off (only small typos are interesting)
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) { return max + 1; }
    var prev2 = null, prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) { prev[j] = j; }
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      var rowMin = i;
      for (j = 1; j <= b.length; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        var v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (prev2 && i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) { v = Math.min(v, prev2[j - 2] + 1); }
        cur[j] = v;
        if (v < rowMin) { rowMin = v; }
      }
      if (rowMin > max) { return max + 1; }
      prev2 = prev; prev = cur;
    }
    return prev[b.length];
  }

  // How well one query word matches one word of the content (0 = no match)
  function wordScore(q, t) {
    if (q === t) { return 1; }
    if (q.length >= 2 && t.indexOf(q) === 0) { return t.length - q.length <= 2 ? 0.85 : 0.6; }   // still typing: "uni" -> "unity"
    if (t.length >= 4 && q.indexOf(t) === 0) { return 0.75; }                 // "prototype" vs "prototyp"
    if (q.length >= 4 && t.indexOf(q) > 0) { return 0.45; }                   // inside a longer word
    var max = q.length >= 8 ? 2 : q.length >= 4 ? 1 : 0;                      // small typos: "untiy", "liveosp"
    if (max) {
      if (dist(q, t, max) <= max) { return 0.65; }
      if (t.length > q.length && dist(q, t.slice(0, q.length), 1) <= 1) { return 0.55; }   // typo while typing
    }
    return 0;
  }

  /* =====================================================================
     2. INDEX (generated from content.js)
     ===================================================================== */
  var TYPES = {
    project: { label: "Project", group: "projects", rank: 0.4 },
    experience: { label: "Experience", group: "experience", rank: 0.3 },
    skill: { label: "Skill", group: "skills", rank: 0.2 },
    tool: { label: "Tool", group: "skills", rank: 0.2 },
    about: { label: "About", group: "about", rank: 0.1 },
    education: { label: "Education", group: "about", rank: 0.1 },
    resource: { label: "Resource", group: "resources", rank: 0.35 }
  };
  var GROUPS = [
    { id: "projects", label: "Projects" },
    { id: "experience", label: "Experience" },
    { id: "skills", label: "Skills & Expertise" },
    { id: "about", label: "About & Education" },
    { id: "resources", label: "Resources" }
  ];
  // Field weights: a word in a title counts far more than the same word deep inside a bullet point
  var W = { title: 10, keywords: 7, meta: 5, description: 3, content: 2 };

  function xpId(it) { return "xp-" + slug(it.company + " " + it.role); }
  function splitList(s) { return String(s || "").split(/\s*,\s*/).filter(Boolean); }

  var SOURCES = [
    // Projects
    function () {
      return (T.projects.items || []).map(function (p) {
        var info = p.info || {};
        return {
          id: "project-" + p.id, type: "project", title: p.title,
          subtitle: info.genre || (p.tags || []).join(", "),
          description: p.short,
          keywords: [].concat(p.tags || [], p.tools || [], splitList(info.role), splitList(info.genre)),
          meta: [info.platform, info.model, info.role, "Project"],
          content: [p.overview].concat((p.contributions || []).map(function (c) { return c.title + ". " + c.text; })),
          url: ROOT + "projects/" + p.id + "/",
          image: p.logo ? ROOT + p.logo : ""
        };
      });
    },
    // Experience (each job is one card on the home page)
    function () {
      return (T.experience.items || []).map(function (it) {
        return {
          id: xpId(it), type: "experience", title: it.role + " – " + it.company.replace(/\s*\(.*\)\s*$/, ""),
          subtitle: it.dates,
          description: it.intro,
          keywords: (it.tags || []).slice(),
          meta: [it.company, it.role, it.dates],
          content: (it.points || []).map(function (pt) { return pt.text; }),
          url: ROOT + "#" + xpId(it), icon: "briefcase", related: it.company
        };
      });
    },
    // About, education, how I work, intro, CV and contact
    function () {
      var A = T.about, G = A.glance, out = [];
      out.push({
        id: "about-intro", type: "about", title: T.person.name + " – " + T.person.role, subtitle: T.hero.label,
        description: T.hero.text, keywords: [T.person.role], meta: ["About"], content: [T.hero.headline],
        url: ROOT + "#top", icon: "user"
      });
      A.steps.forEach(function (st) {
        out.push({
          id: "about-" + slug(st.title), type: "about", title: st.title, subtitle: A.heading,
          description: st.text, keywords: st.highlights || [], meta: ["About"], content: [],
          url: ROOT + "#about-" + slug(st.title), icon: "user"
        });
      });
      out.push({
        id: "about-education", type: "education", title: G.education.title + " – " + G.education.school, subtitle: G.education.years,
        description: "Studied " + G.education.title + " at " + G.education.school + " (" + G.education.years + ").",
        keywords: [G.education.title, G.education.school], meta: [G.educationLabel, "University"], content: [],
        url: ROOT + "#about-education", icon: "cap"
      });
      out.push({
        id: "about-how", type: "about", title: A.how.label, subtitle: A.heading,
        description: A.how.items.map(function (h) { return h.title; }).join(" · "),
        keywords: A.how.items.map(function (h) { return h.title; }), meta: ["About", "Process", "Workflow"],
        content: A.how.items.map(function (h) { return h.title + ". " + h.text; }),
        url: ROOT + "#about-how", icon: "bolt"
      });
      out.push({
        id: "cv", type: "about", title: T.cv.heading, subtitle: T.cv.downloadLabel,
        description: T.cv.text, keywords: ["CV", "Resume", "PDF"], meta: ["Download"], content: (T.cv.features || []).map(function (f) { return f.title + ". " + f.text; }),
        url: ROOT + "#cv", icon: "doc"
      });
      out.push({
        id: "contact", type: "about", title: "Contact", subtitle: T.contact.eyebrow,
        description: T.contact.text, keywords: ["Contact", "Email", "LinkedIn"], meta: [T.contact.eyebrow], content: [],
        url: ROOT + "#contact", icon: "mail"
      });
      return out;
    },
    // Skills & tools: merged from every place they are listed on the site
    function () {
      var map = {}, order = [];
      function add(name, kind, desc, url, prio) {
        var key = stems(name).join(" ");
        if (!key) { return; }
        var s = map[key];
        if (!s) { s = map[key] = { name: name, kind: kind, desc: desc || "", url: url, prio: prio }; order.push(key); }
        if (desc && !s.desc) { s.desc = desc; }
        if (prio < s.prio) { s.prio = prio; s.url = url; s.name = name; if (kind === "skill") { s.kind = "skill"; } }
      }
      (T.experience.core.items || []).forEach(function (x) { add(x.title, "skill", x.text, ROOT + "#core-" + slug(x.title), 1); });
      (T.expertise || []).forEach(function (x) { add(x.title, "skill", x.text, ROOT + "#expertise", 2); });
      (T.about.glance.expertise || []).forEach(function (x) { add(x, "skill", "", ROOT + "#about-expertise", 3); });
      (T.about.glance.toolkit || []).forEach(function (x) { add(x, "tool", "", ROOT + "#about-toolkit", 4); });
      (T.experience.items || []).forEach(function (it) { (it.tags || []).forEach(function (t) { add(t, "skill", "", ROOT + "#" + xpId(it), 5); }); });
      (T.projects.items || []).forEach(function (p) { (p.tools || []).forEach(function (t) { add(t, "tool", "", ROOT + "projects/" + p.id + "/", 6); }); });

      // Where each skill shows up (shown on the card, not used for matching)
      var places = [];
      (T.projects.items || []).forEach(function (p) {
        places.push({ name: p.title, text: [p.short, p.overview, (p.tags || []).join(" "), (p.tools || []).join(" "), (p.info || {}).role, (p.info || {}).genre].concat((p.contributions || []).map(function (c) { return c.title + " " + c.text; })).join(" ") });
      });
      (T.experience.items || []).forEach(function (it) {
        places.push({ name: it.company.replace(/\s*\(.*\)\s*$/, ""), text: [it.role, it.intro, (it.tags || []).join(" ")].concat((it.points || []).map(function (pt) { return pt.text; })).join(" ") });
      });
      places.forEach(function (pl) { pl.norm = " " + tokens(pl.text).map(stem).join(" ") + " "; });

      return order.map(function (key) {
        var s = map[key];
        var used = places.filter(function (pl) { return pl.norm.indexOf(" " + key + " ") !== -1; }).map(function (pl) { return pl.name; })
          .filter(function (n, i, a) { return a.indexOf(n) === i; });
        return {
          id: "skill-" + slug(s.name), type: s.kind, title: s.name, subtitle: "",
          description: s.desc,
          // shown when there is no description; kept out of matching so "Blast Defence" doesn't return every tool used in it
          note: used.length ? "Used in " + used.slice(0, 4).join(", ") + (used.length > 4 ? " and more" : "") + "." : "",
          keywords: [s.name], meta: [s.kind === "tool" ? "Tool" : "Skill"], content: [],
          url: s.url, icon: s.kind === "tool" ? "wrench" : "spark", used: used
        };
      });
    },

    /* Resources: published, valid entries only, straight from resources-core.js (drafts and broken entries never
       reach it). Indexes the metadata, the text of every content block, attachment names and, when the generator
       has extracted it, the text inside local PDFs (content/resource-text.js, loaded the first time search opens). */
    function () {
      var RS = window.SiteResources;
      if (!RS) { return []; }
      var pdfText = window.SITE_RESOURCE_TEXT || {};
      function plain(t) { return String(t === null || t === undefined ? "" : t).replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*|\*|`/g, "").trim(); }
      function each(v, out) { (Array.isArray(v) ? v : [v]).forEach(function (t) { t = plain(t); if (t) { out.push(t); } }); }
      function listItems(items, out) {
        (items || []).forEach(function (it) { each(typeof it === "string" ? it : it && it.text, out); if (it && it.items) { listItems(it.items, out); } });
      }
      function img(im, out) { if (im) { each([im.alt, im.caption, im.credit, im.description], out); } }
      function blockText(b, out) {
        if (!b || typeof b !== "object") { return; }
        switch (b.type) {
          case "paragraph": case "heading": each(b.text, out); break;
          case "list": case "bullets": case "numbered": listItems(b.items, out); break;
          case "quote": each([b.text, b.cite || b.attribution], out); break;
          case "callout": each([b.title, b.text], out); break;
          case "image": img(b, out); break;
          case "gallery": each([b.title, b.caption], out); (b.images || []).forEach(function (im) { img(im, out); }); break;
          case "split": each([b.title, b.text], out); img(b.image, out); break;
          case "video": each([b.title, b.caption, b.description], out); break;
          case "videos": (b.items || []).forEach(function (v) { if (v) { each([v.title, v.caption, v.description], out); } }); break;
          case "pdf": each([b.title, b.caption], out); break;
          case "files": each(b.title, out); break;
          case "table":
            each(b.caption, out); each(b.headers || [], out);
            (b.rows || []).forEach(function (row) { if (Array.isArray(row)) { var cells = row.map(plain).filter(Boolean); if (cells.length) { out.push(cells.join(" · ")); } } });
            break;
          case "link": {
            var p = b.project && RS.project(b.project), o = b.resource && RS.bySlug(b.resource);
            each([b.title || (p && p.title) || (o && o.title), b.description], out); break;
          }
        }
      }
      return RS.published().map(function (r) {
        var content = [];
        r.blocks.forEach(function (b) { blockText(b, content); });
        var attMeta = [], attDesc = [];
        r.attachments.forEach(function (a) {
          each([a.title, a.fileName], attMeta);
          each(a.description, attDesc);
          var t = pdfText[r.id] && pdfText[r.id][a.id];
          if (t) { content.push(t); }
        });
        content = content.concat(attDesc).filter(function (t, i, a) { return a.indexOf(t) === i; });  // one copy of each text
        var date = RS.formatDate(r.publishedAt);
        return {
          id: "resource-" + r.id, type: "resource", title: r.title,
          subtitle: r.categoryLabel + (date ? " · " + date : ""),
          badge: r.categoryLabel,
          description: [r.summary, r.subtitle].filter(Boolean),
          keywords: [r.categoryLabel].concat(r.tags, r.keywords, r.relatedProjects.map(function (p) { return p.title; })),
          meta: ["Resource", r.series, date, r.updatedAt ? RS.formatDate(r.updatedAt) : ""].concat(attMeta).filter(Boolean),
          content: content,
          url: r.url, image: r.coverImage || "", icon: "doc",
          tags: r.tags.slice(0, 3),
          attach: r.attachments.length ? (r.attachments.length === 1 ? (r.attachments[0].type || "file").toUpperCase() : r.attachments.length + " files") : ""
        };
      });
    }
  ];

  var INDEX = null;

  /* Text extracted from resource PDFs by make_resource_pages.js. Only fetched the first time search is used
     (and only when a published resource has a PDF), then the index is rebuilt once with it. */
  var textState = "";
  function loadResourceText(done) {
    var RS = window.SiteResources;
    if (textState || window.SITE_RESOURCE_TEXT || !RS) { return; }
    var hasPdf = RS.published().some(function (r) { return r.attachments.some(function (a) { return a.type === "pdf"; }); });
    if (!hasPdf) { textState = "none"; return; }
    textState = "loading";
    var sc = document.createElement("script");
    sc.src = ROOT + "content/resource-text.js" + (VERSION ? "?v=" + VERSION : "");
    sc.async = true;
    sc.onload = function () { textState = "ready"; INDEX = null; if (done) { done(); } };
    sc.onerror = function () { textState = "failed"; };   // PDF metadata stays searchable
    document.head.appendChild(sc);
  }

  function prepField(list) {
    list = (Array.isArray(list) ? list : [list]).filter(Boolean);
    var text = list.join(" • ");
    return { list: list, stems: stems(text), norm: " " + tokens(text).map(stem).join(" ") + " " };
  }
  function buildIndex() {
    if (INDEX) { return INDEX; }
    INDEX = [];
    SOURCES.forEach(function (src) {
      var items = [];
      try { items = src() || []; } catch (e) { items = []; }
      items.forEach(function (e) {
        e.f = {
          title: prepField(e.title),
          keywords: prepField(e.keywords),
          meta: prepField(e.meta),
          description: prepField(e.description),
          content: prepField(e.content)
        };
        e.group = (TYPES[e.type] || TYPES.about).group;
        INDEX.push(e);
      });
    });
    return INDEX;
  }

  /* =====================================================================
     3. SEARCH
     ===================================================================== */
  function scoreEntry(e, qs, phrase) {
    var total = 0, matched = 0;
    for (var i = 0; i < qs.length; i++) {
      var q = qs[i], best = 0;
      for (var f in W) {
        var list = e.f[f].stems, w = W[f], top = 0;
        for (var j = 0; j < list.length && top < 1; j++) {
          var s = wordScore(q, list[j]);
          if (s > top) { top = s; }
        }
        if (top * w > best) { best = top * w; }
      }
      if (best > 0) { matched++; total += best; }
    }
    if (!matched) { return 0; }
    var need = qs.length <= 2 ? qs.length : qs.length - 1;     // long queries may miss one word
    if (matched < need) { return 0; }
    total *= matched / qs.length;
    if (qs.length > 1) {                                       // whole phrase present ("level design")
      var p = " " + phrase + " ", bonus = 0;
      for (var g in W) { if (e.f[g].norm.indexOf(p) !== -1) { bonus = Math.max(bonus, W[g] * 1.5); } }
      total += bonus;
    }
    var title = e.f.title.norm.trim();
    if (title === phrase) { total += 30; }
    else if (title.indexOf(phrase) === 0) { total += 10; }
    return total + (TYPES[e.type] || {}).rank;
  }

  // Returns [{entry, score}] best first. Query words and their synonyms are returned too (for highlighting).
  function search(query) {
    var idx = buildIndex();
    var vs = variants(query), results = {}, words = {};
    vs.forEach(function (v, vi) {
      var qs = v.split(" ").filter(function (t) { return t && !STOP[t]; }).map(stem);
      if (!qs.length) { qs = v.split(" ").filter(Boolean).map(stem); }
      qs.forEach(function (q) { words[q] = 1; });
      var phrase = qs.join(" ");
      idx.forEach(function (e) {
        var s = scoreEntry(e, qs, phrase) * (vi === 0 ? 1 : 0.96);
        if (s > 0 && (!results[e.id] || results[e.id].score < s)) { results[e.id] = { entry: e, score: s }; }
      });
    });
    var list = Object.keys(results).map(function (k) { return results[k]; });
    list.sort(function (a, b) { return b.score - a.score || a.entry.title.localeCompare(b.entry.title); });
    return { results: list, words: Object.keys(words) };
  }

  /* ---------- Excerpts + highlighting ---------- */
  function matchSpans(text, words) {
    var n = norm(text), spans = [], m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(n))) {
      var st = stem(m[0]);
      for (var i = 0; i < words.length; i++) {
        var sc = wordScore(words[i], st);
        // highlight real matches only: "unity" -> Unity, "uni" -> Unity, but not "game" -> Gameplay
        if (sc >= 0.55 && sc !== 0.6) { spans.push([m.index, m.index + m[0].length]); break; }
      }
    }
    return spans;
  }
  function appendHighlighted(node, text, words) {
    var spans = matchSpans(text, words), pos = 0;
    spans.forEach(function (sp) {
      if (sp[0] > pos) { node.appendChild(document.createTextNode(text.slice(pos, sp[0]))); }
      node.appendChild(el("mark", { class: "gs-hl", text: text.slice(sp[0], sp[1]) }));
      pos = sp[1];
    });
    if (pos < text.length) { node.appendChild(document.createTextNode(text.slice(pos))); }
    return node;
  }
  // The most relevant sentence of an entry for this query, cut around the first match
  function excerpt(e, words, max) {
    max = max || 170;
    var cands = [];
    [["description", 3], ["content", 2]].forEach(function (fw) {
      e.f[fw[0]].list.forEach(function (t) {
        String(t).replace(/([.!?])\s+/g, "$1\u0001").split("\u0001").forEach(function (s) { if (s) { cands.push({ text: s, w: fw[1] }); } });
      });
    });
    var best = null, bestScore = -1;
    cands.forEach(function (c) {
      var hits = matchSpans(c.text, words).length;
      var sc = hits ? hits * 10 + c.w : (c.w === 3 ? 0.5 : 0);
      if (sc > bestScore) { bestScore = sc; best = c; }
    });
    var text = best && bestScore > 0 ? best.text : (e.description || e.note || "");
    // a resource found by its title: its own summary reads better than a sentence from deep inside the content
    if (e.type === "resource" && e.f.description.list.length && matchSpans(e.title, words).length && !(best && best.w === 3 && bestScore >= 10)) {
      text = e.f.description.list[0]; bestScore = 10;
    }
    // the match is only in the tags/tools: lead with those, then the normal description
    if (bestScore < 10) {
      var tagHits = e.f.keywords.list.filter(function (k, i, a) { return a.indexOf(k) === i && matchSpans(k, words).length && norm(k).trim() !== norm(e.title).trim(); });
      if (tagHits.length) { text = tagHits.slice(0, 3).join(" · ") + (text ? " — " + text : ""); }
    }
    if (text.length <= max) { return text; }
    var sp = matchSpans(text, words)[0];
    var start = sp ? Math.max(0, Math.min(sp[0] - 50, text.length - max)) : 0;
    if (start > 0) { var sp2 = text.indexOf(" ", start); start = sp2 > -1 && sp2 < start + 20 ? sp2 + 1 : start; }
    var cut = text.slice(start, start + max);
    var lastSpace = cut.lastIndexOf(" ");
    if (start + max < text.length && lastSpace > max * 0.6) { cut = cut.slice(0, lastSpace); }
    return (start > 0 ? "… " : "") + cut + (start + cut.length < text.length ? " …" : "");
  }

  /* =====================================================================
     DOM helpers + icons
     ===================================================================== */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") { n.textContent = attrs[k]; }
      else if (k === "class") { n.className = attrs[k]; }
      else if (attrs[k] !== null && attrs[k] !== undefined) { n.setAttribute(k, attrs[k]); }
    });
    (kids || []).forEach(function (c) { if (c) { n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); } });
    return n;
  }
  function S(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>"; }
  var ICONS = {
    search: S('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.200-4.200"/>'),
    briefcase: S('<rect x="3" y="7" width="18" height="13" rx="2.500"/><path d="M8.500 7V5.500A1.500 1.500 0 0 1 10 4h4a1.500 1.500 0 0 1 1.500 1.500V7M3 12.500h18"/>'),
    spark: S('<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="m12 8 1.400 2.600L16 12l-2.600 1.400L12 16l-1.400-2.600L8 12l2.600-1.400Z"/>'),
    wrench: S('<path d="M14.700 6.300a4 4 0 0 0 5 5L21 13l-8 8-3-3-6.500-6.500a4 4 0 0 1 5-5L10 5l3-3Z" transform="scale(.92) translate(1 1)"/>'),
    user: S('<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c.8-3.800 3.800-6 7.500-6s6.700 2.200 7.500 6"/>'),
    cap: S('<path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11.200V16c0 1.200 2.700 3 6 3s6-1.800 6-3v-4.800M22 9v6"/>'),
    bolt: S('<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>'),
    doc: S('<path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>'),
    mail: S('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m4 7 8 6 8-6"/>'),
    game: S('<rect x="2.500" y="7" width="19" height="11" rx="5.500"/><path d="M7.500 10.500v4M5.500 12.500h4"/><circle cx="15.500" cy="11.500" r=".9" fill="currentColor"/><circle cx="17.500" cy="13.700" r=".9" fill="currentColor"/>'),
    arrow: S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    back: S('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    enter: S('<path d="M20 5v7a3 3 0 0 1-3 3H5"/><path d="m9 11-4 4 4 4"/>')
  };
  function svg(name) { var s = document.createElement("span"); s.innerHTML = ICONS[name] || ICONS.spark; return s.firstChild; }
  function thumb(e) {
    if (e.image) { return el("span", { class: "gs-thumb is-img" }, [el("img", { src: e.image, alt: "", decoding: "async" })]); }
    return el("span", { class: "gs-thumb" }, [svg(e.icon || (e.type === "project" ? "game" : "spark"))]);
  }
  function resultsUrl(q, type) { return SEARCH_URL + "?q=" + encodeURIComponent(q.trim()) + (type && type !== "all" ? "&type=" + type : ""); }
  var SUGGESTED = ["Game Design", "Product Management", "Unity", "LiveOps", "Level Design"];
  function isTypingTarget(t) {
    if (!t) { return false; }
    var tag = (t.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || t.isContentEditable;
  }
  function debounce(fn, ms) { var id; return function () { var a = arguments; clearTimeout(id); id = setTimeout(function () { fn.apply(null, a); }, ms); }; }

  /* =====================================================================
     4. OVERLAY (navbar button + Ctrl/Cmd+K + live suggestions)
     ===================================================================== */
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  var overlay = null, input, list, emptyBox, noneBox, foot, allLink, opener = null, active = -1, current = [];

  function buildOverlay() {
    if (overlay) { return; }
    input = el("input", {
      type: "search", id: "gs-input", class: "gs-input", placeholder: "Search for a keyword...",
      autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "search",
      role: "combobox", "aria-expanded": "false", "aria-controls": "gs-list", "aria-autocomplete": "list", "aria-label": "Search the portfolio"
    });
    var esc = el("kbd", { class: "gs-esc", "aria-hidden": "true", text: "ESC" });
    var closeBtn = el("button", { type: "button", class: "gs-cancel", text: "Cancel" });
    var field = el("div", { class: "gs-field" }, [el("span", { class: "gs-field-ico" }, [svg("search")]), input, esc, closeBtn]);

    var chipRow = el("div", { class: "gs-chips" });
    SUGGESTED.forEach(function (s) {
      chipRow.appendChild(el("button", { type: "button", class: "gs-chip", text: s }));
    });
    emptyBox = el("div", { class: "gs-empty" }, [
      el("p", { class: "gs-empty-t", text: "Find projects, roles, skills and tools across the whole portfolio." }),
      el("p", { class: "gs-label", text: "Try searching for" }),
      chipRow
    ]);
    list = el("ul", { class: "gs-list", id: "gs-list", role: "listbox", "aria-label": "Suggestions" });
    noneBox = el("div", { class: "gs-none", hidden: "" }, [
      el("p", { class: "gs-none-t", text: "No results found" }),
      el("p", { text: "Try searching with a different keyword or explore another topic." })
    ]);
    allLink = el("a", { class: "gs-all", href: SEARCH_URL }, ["View all results ", el("span", { "aria-hidden": "true", text: "→" })]);
    foot = el("div", { class: "gs-foot", hidden: "" }, [allLink, el("span", { class: "gs-hint" }, [el("kbd", { text: "Enter" }), " to see all results"])]);
    var live = el("p", { class: "sr-only", id: "gs-live", "aria-live": "polite" });

    var panel = el("div", { class: "gs-panel" }, [field, el("div", { class: "gs-body" }, [emptyBox, list, noneBox, foot]), live]);
    overlay = el("dialog", { class: "gs-overlay", id: "global-search", "aria-label": "Search" }, [panel]);
    document.body.appendChild(overlay);

    var update = debounce(render, 60);
    input.addEventListener("input", update);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!current.length) { return; }
        e.preventDefault();
        var n = current.length;
        setActive(e.key === "ArrowDown" ? (active + 1) % n : (active <= 0 ? n - 1 : active - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        var q = input.value.trim();
        if (active >= 0 && current[active]) { go(current[active].entry.url); }
        else if (q) { go(resultsUrl(q)); }
      }
    });
    chipRow.addEventListener("click", function (e) {
      var b = e.target.closest(".gs-chip");
      if (b) { input.value = b.textContent; render(); input.focus(); }
    });
    closeBtn.addEventListener("click", closeSearch);
    overlay.addEventListener("cancel", function (e) { e.preventDefault(); closeSearch(); });
    overlay.addEventListener("click", function (e) { if (e.target === overlay) { closeSearch(); } });   // click outside the panel
    list.addEventListener("mousemove", function (e) {
      var li = e.target.closest("[role=option]");
      if (li) { var i = +li.getAttribute("data-i"); if (i !== active) { setActive(i, true); } }
    });
  }

  function setActive(i, fromMouse) {
    active = i;
    Array.prototype.forEach.call(list.children, function (li, k) { li.setAttribute("aria-selected", k === i ? "true" : "false"); });
    if (i >= 0) {
      input.setAttribute("aria-activedescendant", "gs-opt-" + i);
      if (!fromMouse) { list.children[i].scrollIntoView({ block: "nearest" }); }
    } else { input.removeAttribute("aria-activedescendant"); }
  }

  function render() {
    var q = input.value.trim();
    list.replaceChildren();
    active = -1; input.removeAttribute("aria-activedescendant");
    if (!q) {
      current = [];
      emptyBox.hidden = false; noneBox.hidden = true; foot.hidden = true;
      input.setAttribute("aria-expanded", "false");
      return;
    }
    var r = search(q);
    // top 3, but mixed: at most 2 of one kind while other kinds also matched
    var perGroup = {}, rest = [];
    current = [];
    r.results.forEach(function (x) {
      if (current.length >= 3) { return; }
      if ((perGroup[x.entry.group] || 0) < 2) { current.push(x); perGroup[x.entry.group] = (perGroup[x.entry.group] || 0) + 1; }
      else { rest.push(x); }
    });
    while (current.length < 3 && rest.length) { current.push(rest.shift()); }
    current.sort(function (a, b) { return b.score - a.score; });
    emptyBox.hidden = true;
    noneBox.hidden = current.length > 0;
    foot.hidden = current.length === 0;
    allLink.href = resultsUrl(q);
    allLink.firstChild.nodeValue = "View all " + r.results.length + " results ";
    input.setAttribute("aria-expanded", current.length ? "true" : "false");
    $live().textContent = current.length ? r.results.length + " results" : "No results found";
    current.forEach(function (res, i) {
      var e = res.entry;
      var a = el("a", { class: "gs-item", href: e.url, tabindex: "-1" }, [
        thumb(e),
        el("span", { class: "gs-item-main" }, [
          el("span", { class: "gs-item-top" }, [
            appendHighlighted(el("span", { class: "gs-item-title" }), e.title, r.words),
            el("span", { class: "gs-type", text: e.badge || TYPES[e.type].label })
          ]),
          appendHighlighted(el("span", { class: "gs-item-desc" }), excerpt(e, r.words, 110), r.words)
        ]),
        el("span", { class: "gs-go" }, [svg("arrow")])
      ]);
      var li = el("li", { role: "option", id: "gs-opt-" + i, "data-i": String(i), "aria-selected": "false", class: "gs-opt" }, [a]);
      li.style.setProperty("--i", i);
      list.appendChild(li);
    });
  }
  function $live() { return document.getElementById("gs-live"); }

  function go(url) {
    var here = location.href.split("#")[0], there = url.split("#")[0];
    closeSearch(true);
    // a section on the page we are already on: scroll there without a reload
    if (here === there && url.indexOf("#") !== -1) {
      var target = document.getElementById(url.split("#")[1]);
      if (target) {
        try { history.pushState(null, "", url); } catch (e) { /* ignore */ }
        target.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" });
        // some browsers drop a smooth scroll that starts while the dialog is closing: make sure we arrive
        setTimeout(function () {
          var top = target.getBoundingClientRect().top;
          if (top < 0 || top > window.innerHeight * 0.5) { target.scrollIntoView({ behavior: "instant", block: "start" }); }
        }, 900);
        flash(target);
        return;
      }
    }
    location.href = url;
  }
  function flash(node) {
    node.classList.remove("gs-flash"); void node.offsetWidth; node.classList.add("gs-flash");
    setTimeout(function () { node.classList.remove("gs-flash"); }, 2200);
  }

  function openSearch(from) {
    buildOverlay();
    if (overlay.open) { input.focus(); return; }
    opener = from || document.activeElement;
    overlay.classList.remove("is-closing");
    overlay.showModal();
    document.documentElement.classList.add("gs-lock");
    input.focus();
    input.select();
    render();
    loadResourceText(function () { if (overlay.open) { render(); } });
  }
  function closeSearch(instant) {
    if (!overlay || !overlay.open) { return; }
    var done = function () {
      overlay.classList.remove("is-closing");
      overlay.close();
      document.documentElement.classList.remove("gs-lock");
      if (instant !== true && opener && opener.focus) { opener.focus({ preventScroll: true }); }
    };
    if (reduceMotion || instant === true) { done(); return; }
    overlay.classList.add("is-closing");
    setTimeout(done, 180);
  }

  /* Navbar search field (a button that looks like an input; opens the overlay with the cursor ready) */
  function addNavButton() {
    var bar = document.getElementById("topbar");
    if (!bar || document.getElementById("gs-open")) { return; }
    var btn = el("button", {
      type: "button", class: "gs-btn", id: "gs-open", "aria-label": "Search (" + (isMac ? "⌘" : "Ctrl") + " K)",
      title: "Search (" + (isMac ? "⌘" : "Ctrl+") + "K)", "aria-haspopup": "dialog"
    }, [
      svg("search"),
      el("span", { class: "gs-btn-text gs-btn-long", text: "Search for a keyword..." }),
      el("span", { class: "gs-btn-text gs-btn-short", text: "Search..." }),
      el("kbd", { "aria-hidden": "true", text: isMac ? "⌘ K" : "Ctrl K" })
    ]);
    btn.addEventListener("click", function () { openSearch(btn); });
    var toggle = document.getElementById("nav-toggle");
    bar.insertBefore(btn, toggle || null);
  }

  /* =====================================================================
     5. RESULTS PAGE  (/search/?q=unity&type=projects)
     ===================================================================== */
  function initPage(root) {
    var params = new URLSearchParams(location.search);
    var state = { q: params.get("q") || "", type: params.get("type") || "all" };
    if (!/^(all|projects|experience|skills|about|resources)$/.test(state.type)) { state.type = "all"; }

    var pageInput = document.getElementById("sp-input");
    var form = document.getElementById("sp-form");
    var heading = document.getElementById("sp-query");
    var countEl = document.getElementById("sp-count");
    var filters = document.getElementById("sp-filters");
    var out = document.getElementById("sp-results");
    var back = document.getElementById("sp-back");

    back.href = ROOT;
    back.addEventListener("click", function (e) {
      var sameSite = document.referrer && document.referrer.indexOf(location.origin) === 0 && document.referrer.indexOf("/search/") === -1;
      if (sameSite && history.length > 1) { e.preventDefault(); history.back(); }
    });

    function writeUrl(push) {
      var url = location.pathname + (state.q ? "?q=" + encodeURIComponent(state.q) + (state.type !== "all" ? "&type=" + state.type : "") : "");
      try { history[push ? "pushState" : "replaceState"]({ q: state.q, type: state.type }, "", url); } catch (e) { /* ignore */ }
    }

    function card(res, words, n) {
      var e = res.entry;
      var body = el("div", { class: "sp-card-main" }, [
        el("div", { class: "sp-card-top" }, [
          el("span", { class: "gs-type", text: TYPES[e.type].label }),
          e.subtitle ? el("span", { class: "sp-card-sub", text: e.subtitle }) : null
        ]),
        appendHighlighted(el("h3", { class: "sp-card-title" }), e.title, words),
        appendHighlighted(el("p", { class: "sp-card-text" }), excerpt(e, words, 190), words)
      ]);
      if (e.type === "resource" && (e.tags.length || e.attach)) {   // tags + attachment, from the resource's own metadata
        var row = el("ul", { class: "sp-card-tags", "aria-label": "Tags" });
        e.tags.forEach(function (t) { row.appendChild(el("li", { text: t })); });
        if (e.attach) { row.appendChild(el("li", { class: "sp-card-attach", text: e.attach })); }
        body.appendChild(row);
      }
      if (e.used && e.used.length && e.description) {
        body.appendChild(el("p", { class: "sp-card-used" }, [el("span", { text: "Used in: " }), document.createTextNode(e.used.slice(0, 5).join(", "))]));
      }
      var a = el("a", { class: "sp-card", href: e.url }, [thumb(e), body, el("span", { class: "gs-go" }, [svg("arrow")])]);
      var li = el("li", { class: "sp-item" }, [a]);
      li.style.setProperty("--i", Math.min(n, 12));
      return li;
    }

    function draw() {
      pageInput.value = state.q;
      document.title = "Search | " + T.person.name;
      out.replaceChildren(); filters.replaceChildren();
      var q = state.q.trim();
      if (!q) {
        heading.replaceChildren(document.createTextNode("Search the portfolio"));
        countEl.textContent = "";
        var chips = el("div", { class: "gs-chips" });
        SUGGESTED.forEach(function (s) { chips.appendChild(el("a", { class: "gs-chip", href: resultsUrl(s), text: s })); });
        out.appendChild(el("div", { class: "sp-state" }, [
          el("p", { class: "sp-state-t", text: "Type a keyword to search projects, experience, skills and more." }),
          el("p", { class: "gs-label", text: "Popular searches" }), chips
        ]));
        return;
      }
      var r = search(q);
      heading.replaceChildren(document.createTextNode("Search results for "), el("strong", { text: "“" + q + "”" }));
      var counts = { all: r.results.length };
      GROUPS.forEach(function (g) { counts[g.id] = r.results.filter(function (x) { return x.entry.group === g.id; }).length; });
      countEl.textContent = r.results.length === 1 ? "1 result" : r.results.length + " results";

      [{ id: "all", label: "All Results" }].concat(GROUPS).forEach(function (g) {
        var b = el("button", { type: "button", class: "sp-pill", role: "tab", "aria-selected": state.type === g.id ? "true" : "false", "data-type": g.id },
          [g.label, el("span", { class: "sp-pill-n", text: String(counts[g.id]) })]);
        if (!counts[g.id] && g.id !== "all") { b.disabled = true; }
        filters.appendChild(b);
      });

      if (!r.results.length) {
        out.appendChild(el("div", { class: "sp-state sp-none" }, [
          el("span", { class: "sp-none-ico" }, [svg("search")]),
          el("p", { class: "sp-state-t", text: "No results found" }),
          el("p", { text: "Try searching with a different keyword or explore another topic." })
        ]));
        var chips2 = el("div", { class: "gs-chips" });
        SUGGESTED.forEach(function (s) { chips2.appendChild(el("a", { class: "gs-chip", href: resultsUrl(s), text: s })); });
        out.firstChild.appendChild(chips2);
        return;
      }
      var n = 0;
      // groups in the order of their best match, so the strongest result is always near the top
      var best = {};
      r.results.forEach(function (x) { best[x.entry.group] = Math.max(best[x.entry.group] || 0, x.score); });
      GROUPS.slice().sort(function (a, b) { return (best[b.id] || 0) - (best[a.id] || 0); }).forEach(function (g) {
        if (state.type !== "all" && state.type !== g.id) { return; }
        var items = r.results.filter(function (x) { return x.entry.group === g.id; });
        if (!items.length) { return; }
        var ul = el("ul", { class: "sp-list" });
        items.forEach(function (x) { ul.appendChild(card(x, r.words, n++)); });
        out.appendChild(el("section", { class: "sp-group", "aria-label": g.label }, [
          el("h2", { class: "sp-group-h" }, [g.label, el("span", { class: "sp-pill-n", text: String(items.length) })]), ul
        ]));
      });
    }

    filters.addEventListener("click", function (e) {
      var b = e.target.closest(".sp-pill");
      if (!b || b.disabled) { return; }
      state.type = b.getAttribute("data-type");
      writeUrl(false);
      draw();
    });
    var live = debounce(function () { state.q = pageInput.value; state.type = "all"; writeUrl(false); draw(); }, 140);
    pageInput.addEventListener("input", live);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      state.q = pageInput.value; state.type = "all";
      writeUrl(true); draw();
      pageInput.blur();
    });
    window.addEventListener("popstate", function () {
      var p = new URLSearchParams(location.search);
      state.q = p.get("q") || ""; state.type = p.get("type") || "all";
      draw();
    });
    draw();
    loadResourceText(draw);
    if (!state.q) { pageInput.focus(); }
  }

  /* =====================================================================
     Start
     ===================================================================== */
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "k" || e.key === "K")) {
      if (isTypingTarget(e.target) && e.target.id !== "gs-input" && e.target.id !== "sp-input") { return; }
      e.preventDefault();
      var pageInput = document.getElementById("sp-input");
      if (pageInput) { pageInput.focus(); pageInput.select(); return; }
      openSearch();
    }
  });

  var pageRoot = document.getElementById("search-page");
  if (pageRoot) { initPage(pageRoot); } else { addNavButton(); }

  // Flash the card a search result points to when arriving from another page (#xp-..., #about-...)
  if (location.hash.length > 1) {
    var tgt = null;
    try { tgt = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { tgt = null; }
    if (tgt && /^(xp-|about-|core-|expertise$)/.test(tgt.id)) { window.addEventListener("load", function () { setTimeout(function () { flash(tgt); }, 500); }); }
  }

  // Small public API (handy for testing and for adding sources later)
  window.SiteSearch = {
    search: search, index: buildIndex, open: openSearch, close: closeSearch,
    addSource: function (fn) { SOURCES.push(fn); INDEX = null; }   // e.g. a future blog: SiteSearch.addSource(function () { return [...entries] })
  };
})();
