/*
  RESOURCES – DETAIL PAGE (/resources/<id>/)
  ------------------------------------------
  One renderer for every resource. The page itself is a small generated stub (make_resource_pages.js);
  everything shown here comes from the resource's entry in content/resources.js:
    header (category, title, subtitle, summary, dates, tags, related projects, cover)
    -> blocks (paragraph, heading, list, quote, callout, divider, image, gallery, split, video, pdf, files, table, link)
    -> files no block showed, related projects, newer/older, back link.
  Text is always inserted as text. The only formatting is a tiny safe subset: **bold**, *italic*, `code`, [label](url).
*/
(function () {
  "use strict";
  var R = window.SiteResources, T = window.SITE && window.SITE.en;
  var root = document.getElementById("rp-root");
  if (!R || !T || !root) { return; }
  var ROOT = R.root;
  var me = document.currentScript;
  var VERSION = me && /[?&]v=(\d+)/.test(me.src) ? me.src.match(/[?&]v=(\d+)/)[1] : "";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- tiny DOM helpers ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) { return; }
      if (k === "text") { n.textContent = v; }
      else if (k === "class") { n.className = v; }
      else { n.setAttribute(k, v === true ? "" : v); }
    });
    (kids || []).forEach(function (c) { if (c) { n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); } });
    return n;
  }
  function S(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>"; }
  var ICONS = {
    chart: S('<path d="M4 20h16"/><path d="M7 16v-4M12 16V7M17 16v-7"/><path d="m6 9 5-4 4 3 4-4"/>'),
    doc: S('<path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>'),
    video: S('<circle cx="12" cy="12" r="9"/><path d="M10 8.500v7l5.500-3.500z"/>'),
    flask: S('<path d="M9 3h6M10 3v6L5 18.500A1.700 1.700 0 0 0 6.500 21h11a1.700 1.700 0 0 0 1.500-2.500L14 9V3"/><path d="M7.500 15h9"/>'),
    compass: S('<circle cx="12" cy="12" r="8.500"/><path d="m15.500 8.500-2 5-5 2 2-5Z"/>'),
    file: S('<path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4"/>'),
    back: S('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    arrow: S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    calendar: S('<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>'),
    clock: S('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'),
    refresh: S('<path d="M20 11a8 8 0 0 0-14.500-4.500M4 4v4h4M4 13a8 8 0 0 0 14.500 4.500M20 20v-4h-4"/>'),
    game: S('<rect x="2.500" y="7" width="19" height="11" rx="5.500"/><path d="M7.500 10.500v4M5.500 12.500h4"/>'),
    download: S('<path d="M12 4v11M7 11l5 5 5-5"/><path d="M4 20h16"/>'),
    external: S('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    link: S('<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>'),
    info: S('<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8h.01"/>'),
    tip: S('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3Z"/>'),
    warning: S('<path d="M12 4 2.800 19.500h18.400Z"/><path d="M12 10v4M12 17h.01"/>'),
    insight: S('<path d="m12 3 2.300 5.400L20 9l-4.300 3.900L17 19l-5-3-5 3 1.300-6.100L4 9l5.700-.6Z"/>'),
    prev: S('<path d="m15 5-7 7 7 7"/>'),
    next: S('<path d="m9 5 7 7-7 7"/>'),
    close: S('<path d="M6 6l12 12M18 6 6 18"/>'),
    expand: S('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    image: S('<rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><circle cx="9" cy="10" r="1.700"/><path d="m4 18 5-5 4 4 2.500-2.500L20 18"/>'),
    toc: S('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.500 6h.01M4.500 12h.01M4.500 18h.01" stroke-width="2.600"/>')
  };
  function svg(name) { var s = document.createElement("span"); s.innerHTML = ICONS[name] || ICONS.file; return s.firstChild; }
  function warn(msg) { if (window.console) { console.warn("[resource] " + msg); } }

  /* ---------- top bar (same navigation as the rest of the site) ---------- */
  (function () {
    var nav = $("nav"), toggle = $("nav-toggle"), bar = $("topbar");
    if (!nav || !toggle || !bar) { return; }
    T.nav.forEach(function (n) { nav.appendChild(el("a", { href: n.href.charAt(0) === "#" ? ROOT + n.href : n.href, "aria-current": n.href === "#resources" ? "true" : null, text: n.label })); });
    function setMenu(open) { nav.classList.toggle("open", open); toggle.setAttribute("aria-expanded", open ? "true" : "false"); }
    toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); } });
    window.matchMedia("(min-width: 48.01rem)").addEventListener("change", function () { setMenu(false); });
    function onScroll() { bar.classList.toggle("scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  })();

  /* ---------- which resource is this? ---------- */
  var slug = document.body.getAttribute("data-resource") || "";
  if (!slug) { var m = location.pathname.match(/\/resources\/([^\/?#]+)\/?/); slug = m ? decodeURIComponent(m[1]) : ""; }
  var res = R.bySlug(slug); // published only: drafts and unknown ids are "not found"

  /* "Back to Resources" returns to the archive exactly as it was left (category, search) */
  var archiveQuery = "";
  try { archiveQuery = sessionStorage.getItem("rs-archive-query") || ""; } catch (e) { /* storage off */ }
  if (!/^(\?[\w%.+=&-]*)?$/.test(archiveQuery)) { archiveQuery = ""; }
  var archiveUrl = R.pageUrl + archiveQuery;
  function backLink(cls, label) {
    var a = el("a", { class: cls, href: archiveUrl }, [svg("back"), label || "Back to Resources"]);
    a.addEventListener("click", function (e) {
      // came straight from the archive: a real "back" also restores its scroll position
      var ref = "";
      try { ref = document.referrer ? new URL(document.referrer) : ""; } catch (err) { ref = ""; }
      if (ref && ref.origin === location.origin && ref.pathname === new URL(R.pageUrl).pathname && history.length > 1) {
        e.preventDefault(); history.back();
      }
    });
    return a;
  }

  if (!res) { notFound(); return; }

  /* ---------- safe inline text ---------- */
  function safeUrl(raw) {
    var href = String(raw || "").trim();
    if (!href) { return null; }
    if (/^(https?:)?\/\//i.test(href) || /^https?:/i.test(href)) {
      try { var u = new URL(href, location.href); return { href: u.href, external: u.origin !== location.origin }; } catch (e) { return null; }
    }
    if (/^mailto:[^\s]+$/i.test(href)) { return { href: href, external: false, mail: true }; }
    if (/^[a-z][a-z0-9+.-]*:/i.test(href)) { return null; } // javascript:, data:, anything else
    if (href.charAt(0) === "#") { return { href: href, external: false }; }
    return { href: href.charAt(0) === "/" ? href : ROOT + href.replace(/^\.\//, ""), external: false };
  }
  function linkEl(raw, kids, cls) {
    var u = safeUrl(raw);
    if (!u) { return el("span", { class: cls }, kids); }
    var a = el("a", { class: cls, href: u.href }, kids);
    if (u.external) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    return a;
  }
  var INLINE = /\*\*([\s\S]+?)\*\*|\*([^*\s](?:[^*]*?[^*\s])?)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
  function inline(text) {
    var frag = document.createDocumentFragment();
    var s = String(text === null || text === undefined ? "" : text), last = 0, m;
    INLINE.lastIndex = 0;
    var re = new RegExp(INLINE.source, "g");
    function plain(t) {
      t.split("\n").forEach(function (part, i) { if (i) { frag.appendChild(el("br")); } if (part) { frag.appendChild(document.createTextNode(part)); } });
    }
    while ((m = re.exec(s))) {
      if (m.index > last) { plain(s.slice(last, m.index)); }
      if (m[1] !== undefined) { frag.appendChild(el("strong", null, [inline(m[1])])); }
      else if (m[2] !== undefined) { frag.appendChild(el("em", null, [inline(m[2])])); }
      else if (m[3] !== undefined) { frag.appendChild(el("code", { text: m[3] })); }
      else { frag.appendChild(linkEl(m[5], [inline(m[4])])); }
      last = re.lastIndex;
    }
    if (last < s.length) { plain(s.slice(last)); }
    return frag;
  }
  function paragraphs(text, cls) { // a string, or a list of strings = several paragraphs
    var list = Array.isArray(text) ? text : [text];
    var frag = document.createDocumentFragment();
    list.forEach(function (t) { if (t) { frag.appendChild(el("p", { class: cls }, [inline(t)])); } });
    return frag;
  }
  function plainText(t) { return String(t || "").replace(/\*\*|\*|`/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1"); }

  /* ---------- word count (reading time) ---------- */
  var words = 0;
  function count(t) { if (Array.isArray(t)) { t.forEach(count); return; } if (t) { words += plainText(t).split(/\s+/).filter(Boolean).length; } }

  /* ---------- attachments ---------- */
  var attById = {};
  res.attachments.forEach(function (a) { attById[a.id] = a; });
  var shownInline = {};
  function attachment(id, blockType) {
    var a = attById[id];
    if (!a) { warn(blockType + " block: no attachment with id \"" + id + "\""); }
    return a || null;
  }
  function typeLabel(a) { return (a.type || "file").toUpperCase(); }

  /* ---------- media helpers ---------- */
  function missing(kind) {
    return el("div", { class: "rp-missing", role: "img", "aria-label": kind + " unavailable" }, [svg("image"), el("span", { text: kind + " unavailable" })]);
  }
  function img(src, alt, eager) {
    var i = el("img", { src: R.asset(src), alt: alt || "", loading: eager ? "eager" : "lazy", decoding: "async" });
    i.addEventListener("error", function () {
      var box = i.closest(".rp-media") || i.parentNode;
      if (box) { box.classList.add("is-missing"); i.replaceWith(missing("Image")); }
    }, { once: true });
    return i;
  }
  function caption(text, credit) {
    if (!text && !credit) { return null; }
    return el("figcaption", { class: "rp-cap" }, [
      text ? el("span", null, [inline(text)]) : null,
      credit ? el("span", { class: "rp-credit" }, [inline(credit)]) : null
    ]);
  }

  // project artwork: the wide banner as backdrop with the game logo on top (same look as the project pages)
  function projectArt(image, logo, cls) {
    return el("span", { class: cls + " rp-art rp-media" }, [
      image ? img(image, "") : svg("game"),
      logo ? el("img", { class: "rp-art-logo", src: R.asset(logo), alt: "", loading: "lazy", decoding: "async" }) : null
    ]);
  }

  /* ---------- lightbox (images and galleries) ---------- */
  var LB = null;
  function lightbox(items, start) {
    if (!LB) {
      var imgEl = el("img", { class: "rp-lb-img", alt: "" });
      var cap = el("p", { class: "rp-lb-cap" });
      var counter = el("p", { class: "rp-lb-count", "aria-live": "polite" });
      var prev = el("button", { type: "button", class: "rp-lb-btn rp-lb-prev", "aria-label": "Previous image" }, [svg("prev")]);
      var next = el("button", { type: "button", class: "rp-lb-btn rp-lb-next", "aria-label": "Next image" }, [svg("next")]);
      var close = el("button", { type: "button", class: "rp-lb-btn rp-lb-close", "aria-label": "Close" }, [svg("close")]);
      var dlg = el("dialog", { class: "rp-lb", "aria-label": "Image viewer" }, [
        el("figure", { class: "rp-lb-fig" }, [imgEl, el("figcaption", null, [cap, counter])]), prev, next, close
      ]);
      document.body.appendChild(dlg);
      LB = { dlg: dlg, img: imgEl, cap: cap, counter: counter, prev: prev, next: next, items: [], i: 0 };
      LB.show = function (i) {
        var n = LB.items.length;
        LB.i = (i + n) % n;
        var it = LB.items[LB.i];
        LB.img.src = it.src; LB.img.alt = it.alt || "";
        LB.cap.replaceChildren(it.caption ? inline(it.caption) : "");
        LB.cap.hidden = !it.caption;
        LB.counter.textContent = n > 1 ? (LB.i + 1) + " / " + n : "";
        LB.prev.hidden = LB.next.hidden = n < 2;
      };
      prev.addEventListener("click", function () { LB.show(LB.i - 1); });
      next.addEventListener("click", function () { LB.show(LB.i + 1); });
      close.addEventListener("click", function () { dlg.close(); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) { dlg.close(); } });
      dlg.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") { e.preventDefault(); LB.show(LB.i - 1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); LB.show(LB.i + 1); }
      });
      var x0 = null;
      dlg.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
      dlg.addEventListener("pointerup", function (e) {
        if (x0 === null || LB.items.length < 2) { return; }
        var dx = e.clientX - x0; x0 = null;
        if (Math.abs(dx) > 50) { LB.show(LB.i + (dx < 0 ? 1 : -1)); }
      });
      dlg.addEventListener("close", function () {
        document.body.classList.remove("lock");
        if (LB.opener && document.contains(LB.opener)) { LB.opener.focus(); }
      });
    }
    LB.items = items; LB.opener = document.activeElement;
    LB.show(start || 0);
    document.body.classList.add("lock");
    LB.dlg.showModal();
    LB.close = LB.dlg.querySelector(".rp-lb-close");
    LB.close.focus();
  }
  function zoomable(media, items, i) {
    var b = el("button", { type: "button", class: "rp-zoom", "aria-label": "Enlarge image" + (items[i].alt ? ": " + items[i].alt : "") }, [media, el("span", { class: "rp-zoom-ico", "aria-hidden": "true" }, [svg("expand")])]);
    b.addEventListener("click", function () { if (!b.closest(".is-missing")) { lightbox(items, i); } });
    return b;
  }

  /* ---------- blocks ---------- */
  var headings = [], usedIds = {};
  function slugify(t) {
    var FOLD = { "ı": "i", "İ": "i", "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g", "ü": "u", "Ü": "u", "ö": "o", "Ö": "o", "ç": "c", "Ç": "c" };
    return plainText(t).replace(/[ıİşŞğĞüÜöÖçÇ]/g, function (c) { return FOLD[c]; }).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "section";
  }
  function uniqueId(base) {
    var id = base, n = 2;
    while (usedIds[id] || document.getElementById(id)) { id = base + "-" + n++; }
    usedIds[id] = 1;
    return id;
  }
  function list(items, ordered) {
    var l = el(ordered ? "ol" : "ul", { class: "rp-list" });
    (items || []).forEach(function (it) {
      var text = typeof it === "string" ? it : it && it.text;
      var sub = it && typeof it === "object" ? it.items : null;
      count(text);
      var li = el("li", null, [inline(text || "")]);
      if (sub && sub.length) { li.appendChild(list(sub, it.ordered === true || (it.ordered !== false && ordered))); }
      l.appendChild(li);
    });
    return l;
  }
  function videoSources(src) {
    return (Array.isArray(src) ? src : [src]).filter(Boolean).map(function (s) {
      var ext = String(s).split("?")[0].split(".").pop().toLowerCase();
      return el("source", { src: R.asset(s), type: ext === "webm" ? "video/webm" : ext === "mp4" || ext === "m4v" ? "video/mp4" : null });
    });
  }
  var lazyVideos = [];

  var BLOCKS = {
    paragraph: function (b) { count(b.text); return b.text ? el("p", { class: "rp-p" }, [inline(b.text)]) : null; },

    heading: function (b) {
      if (!b.text) { return null; }
      count(b.text);
      var level = Number(b.level) === 3 ? 3 : 2;
      var id = uniqueId(b.id ? slugify(b.id) : slugify(b.text));
      var h = el("h" + level, { class: "rp-h rp-h" + level, id: id }, [inline(b.text)]);
      h.appendChild(el("a", { class: "rp-anchor", href: "#" + id, "aria-label": "Link to this section" }, ["#"]));
      headings.push({ id: id, level: level, text: plainText(b.text), el: h });
      return h;
    },

    list: function (b) { return list(b.items, b.ordered === true || b.style === "numbered"); },
    bullets: function (b) { return list(b.items, false); },
    numbered: function (b) { return list(b.items, true); },

    quote: function (b) {
      if (!b.text) { return null; }
      count(b.text);
      return el("figure", { class: "rp-quote" }, [
        el("blockquote", null, [paragraphs(b.text)]),
        b.cite || b.attribution ? el("figcaption", null, [inline(b.cite || b.attribution)]) : null
      ]);
    },

    callout: function (b) {
      var tone = /^(info|tip|warning|insight)$/.test(b.tone) ? b.tone : "info";
      count(b.title); count(b.text);
      return el("aside", { class: "rp-callout", "data-tone": tone, role: "note" }, [
        el("span", { class: "rp-callout-ico", "aria-hidden": "true" }, [svg(tone)]),
        el("div", { class: "rp-callout-body" }, [
          b.title ? el("p", { class: "rp-callout-title" }, [inline(b.title)]) : null,
          paragraphs(b.text)
        ])
      ]);
    },

    divider: function () { return el("hr", { class: "rp-hr" }); },

    image: function (b) {
      if (!b.src) { return null; }
      if (!b.alt) { warn("image " + b.src + " has no alt text"); }
      var item = { src: R.asset(b.src), alt: b.alt || "", caption: b.caption || "" };
      return el("figure", { class: "rp-figure" + (b.width === "wide" ? " is-wide" : "") }, [
        el("div", { class: "rp-media" }, [b.zoom === false ? img(b.src, b.alt) : zoomable(img(b.src, b.alt), [item], 0)]),
        caption(b.caption, b.credit)
      ]);
    },

    gallery: function (b) {
      var imgs = (b.images || []).filter(function (x) { return x && x.src; });
      if (!imgs.length) { return null; }
      var items = imgs.map(function (x) { return { src: R.asset(x.src), alt: x.alt || "", caption: x.caption || "" }; });
      var carousel = b.layout === "carousel" && imgs.length > 1;
      var fig = el("figure", { class: "rp-gallery " + (carousel ? "is-carousel" : "is-grid") + (b.width === "wide" ? " is-wide" : "") });
      if (!carousel) {
        var grid = el("ul", { class: "rp-grid", "data-n": String(Math.min(imgs.length, 3)) });
        imgs.forEach(function (x, i) {
          grid.appendChild(el("li", { class: "rp-media" }, [zoomable(img(x.src, x.alt), items, i), x.caption ? el("p", { class: "rp-grid-cap" }, [inline(x.caption)]) : null]));
        });
        fig.appendChild(grid);
      } else {
        var track = el("ul", { class: "rp-track", tabindex: "0", "aria-label": (b.title || "Image gallery") + ", use arrow keys to browse", role: "region" });
        imgs.forEach(function (x, i) {
          track.appendChild(el("li", { class: "rp-slide rp-media", "aria-label": (i + 1) + " of " + imgs.length }, [
            zoomable(img(x.src, x.alt, false), items, i),
            x.caption ? el("p", { class: "rp-slide-cap" }, [inline(x.caption)]) : null
          ]));
        });
        var prev = el("button", { type: "button", class: "rp-car-btn rp-car-prev", "aria-label": "Previous image" }, [svg("prev")]);
        var next = el("button", { type: "button", class: "rp-car-btn rp-car-next", "aria-label": "Next image" }, [svg("next")]);
        var dots = el("div", { class: "rp-dots", role: "group", "aria-label": "Choose image" });
        imgs.forEach(function (x, i) {
          var d = el("button", { type: "button", class: "rp-dot", "aria-label": "Image " + (i + 1) });
          d.addEventListener("click", function () { go(i); });
          dots.appendChild(d);
        });
        var cur = 0;
        function go(i) {
          i = Math.max(0, Math.min(imgs.length - 1, i));
          var s = track.children[i];
          track.scrollTo({ left: s.offsetLeft - track.offsetLeft - (track.clientWidth - s.clientWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
        }
        function sync() {
          var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = Infinity;
          Array.prototype.forEach.call(track.children, function (s, i) {
            var c = s.offsetLeft - track.offsetLeft + s.clientWidth / 2, d = Math.abs(c - mid);
            if (d < bd) { bd = d; best = i; }
          });
          cur = best;
          Array.prototype.forEach.call(dots.children, function (d, i) { d.setAttribute("aria-current", i === cur ? "true" : "false"); });
          prev.disabled = cur === 0; next.disabled = cur === imgs.length - 1;
        }
        var tick = false;
        track.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; sync(); }); } }, { passive: true });
        track.addEventListener("keydown", function (e) {
          if (e.target !== track) { return; }
          if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
          else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
        });
        prev.addEventListener("click", function () { go(cur - 1); });
        next.addEventListener("click", function () { go(cur + 1); });
        fig.appendChild(el("div", { class: "rp-car" }, [track, prev, next]));
        fig.appendChild(dots);
        requestAnimationFrame(sync);
      }
      var cap = caption(b.caption, b.credit);
      if (cap) { fig.appendChild(cap); }
      return fig;
    },

    split: function (b) {
      var im = b.image || {};
      count(b.title); count(b.text);
      var item = { src: R.asset(im.src), alt: im.alt || "", caption: im.caption || "" };
      return el("div", { class: "rp-split" + (b.side === "right" ? " is-right" : "") }, [
        im.src ? el("figure", { class: "rp-figure rp-split-media" }, [el("div", { class: "rp-media" }, [zoomable(img(im.src, im.alt), [item], 0)]), caption(im.caption, im.credit)]) : null,
        el("div", { class: "rp-split-text" }, [
          b.title ? el("h3", { class: "rp-split-title" }, [inline(b.title)]) : null,
          paragraphs(b.text, "rp-p")
        ])
      ]);
    },

    video: function (b) {
      var sources = videoSources(b.src);
      if (!sources.length) { return null; }
      var ratio = /^\d+(\.\d+)?[:\/]\d+(\.\d+)?$/.test(b.aspect || "") ? b.aspect.replace(":", " / ") : "16 / 9";
      var autoplay = b.autoplay === true;
      var v = el("video", {
        class: "rp-video", preload: "none", playsinline: true, muted: autoplay || b.muted === true,
        loop: b.loop === true || autoplay, controls: b.controls !== false, poster: b.poster ? R.asset(b.poster) : null,
        "aria-label": b.title || b.caption ? plainText(b.title || b.caption) : "Video"
      }, sources);
      if (autoplay || b.muted === true) { v.muted = true; }
      var frame = el("div", { class: "rp-media rp-video-frame" + (parseFloat(ratio) < parseFloat(ratio.split("/")[1]) ? " is-portrait" : "") }, [v]);
      frame.style.aspectRatio = ratio;
      var lastSrc = sources[sources.length - 1];
      lastSrc.addEventListener("error", function () { frame.classList.add("is-missing"); v.replaceWith(missing("Video")); });
      lazyVideos.push({ v: v, autoplay: autoplay });
      return el("figure", { class: "rp-figure rp-video-fig" + (b.width === "wide" ? " is-wide" : "") }, [frame, caption(b.caption, b.credit)]);
    },

    pdf: function (b) {
      var a = attachment(b.attachmentId, "pdf");
      if (!a) { return null; }
      if (a.type !== "pdf") { warn("pdf block: attachment \"" + a.id + "\" is not a PDF"); return null; }
      shownInline[a.id] = 1;
      var host = el("div", { class: "rp-pdf-host" }, [
        el("div", { class: "rp-pdf-wait" }, [el("span", { class: "v-spinner", "aria-hidden": "true" }), el("span", { text: "Loading document…" })])
      ]);
      pdfHosts.push({ host: host, att: a, block: b });
      return el("figure", { class: "rp-figure rp-pdf-fig" + (res.layout === "wide" || b.width === "wide" ? " is-wide" : "") }, [host, caption(b.caption)]);
    },

    files: function (b) {
      var ids = b.attachments || b.attachmentIds || (b.attachmentId ? [b.attachmentId] : []);
      var atts = ids.map(function (id) { return attachment(id, "files"); }).filter(Boolean);
      if (!atts.length) { return null; }
      atts.forEach(function (a) { shownInline[a.id] = 1; });
      return el("div", { class: "rp-files-block" }, [b.title ? el("p", { class: "rp-files-title" }, [inline(b.title)]) : null, fileCards(atts)]);
    },

    table: function (b) {
      var rows = (b.rows || []).filter(Array.isArray);
      if (!rows.length) { return null; }
      var t = el("table", { class: "rp-table" + (b.striped === false ? "" : " is-striped") });
      if (b.caption) { t.appendChild(el("caption", null, [inline(b.caption)])); }
      if (b.headers && b.headers.length) {
        var tr = el("tr");
        b.headers.forEach(function (h) { tr.appendChild(el("th", { scope: "col" }, [inline(h)])); });
        t.appendChild(el("thead", null, [tr]));
      }
      var body = el("tbody");
      rows.forEach(function (r) {
        var row = el("tr");
        r.forEach(function (c, i) { count(String(c)); row.appendChild(el(i === 0 && b.rowHeaders ? "th" : "td", i === 0 && b.rowHeaders ? { scope: "row" } : null, [inline(c === null || c === undefined ? "" : String(c))])); });
        body.appendChild(row);
      });
      t.appendChild(body);
      return el("div", { class: "rp-table-wrap", tabindex: "0", role: "region", "aria-label": b.caption ? plainText(b.caption) : "Table" }, [t]);
    },

    link: function (b) {
      var title = b.title, desc = b.description, href = null, image = null, kind = "external";
      if (b.project) {
        var p = R.project(b.project);
        if (!p) { warn("link block: unknown project \"" + b.project + "\""); return null; }
        href = ROOT + "projects/" + p.id + "/"; title = title || p.title; desc = desc || p.short; image = p.banner; kind = "project"; var logo = p.logo;
      } else if (b.resource) {
        var other = R.bySlug(b.resource);
        if (!other) { warn("link block: resource \"" + b.resource + "\" is not published"); return null; }
        href = other.url; title = title || other.title; desc = desc || other.summary; image = other.coverImage; kind = "resource";
      } else {
        var u = safeUrl(b.href || b.url);
        if (!u) { warn("link block: unsafe or missing link"); return null; }
        href = u.href; kind = u.external ? "external" : "internal";
      }
      var a = el("a", { class: "rp-linkcard", href: href, "data-kind": kind }, [
        kind === "project" ? projectArt(image, logo, "rp-linkcard-img") : image ? el("span", { class: "rp-linkcard-img" }, [img(image, "")]) : el("span", { class: "rp-linkcard-ico", "aria-hidden": "true" }, [svg(kind === "project" ? "game" : kind === "external" ? "external" : "link")]),
        el("span", { class: "rp-linkcard-text" }, [
          el("span", { class: "rp-linkcard-kind", text: kind === "project" ? "Project" : kind === "resource" ? "Resource" : kind === "external" ? (function () { try { return new URL(href).hostname.replace(/^www\./, ""); } catch (e) { return "Link"; } })() : "Link" }),
          el("span", { class: "rp-linkcard-title", text: plainText(title || href) }),
          desc ? el("span", { class: "rp-linkcard-desc", text: plainText(desc) }) : null
        ]),
        svg(kind === "external" ? "external" : "arrow")
      ]);
      if (kind === "external") { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      return a;
    }
  };

  function fileCards(atts) {
    var ul = el("ul", { class: "rp-files" });
    atts.forEach(function (a) {
      var meta = [typeLabel(a), a.size].filter(Boolean).join(" · ");
      var actions = el("span", { class: "rp-file-actions" });
      if (a.previewable && a.type === "pdf") {
        actions.appendChild(el("a", { class: "rp-file-btn", href: a.file, target: "_blank", rel: "noopener", "aria-label": "Open " + a.title + " in a new tab" }, [svg("external"), el("span", { text: "Open" })]));
      }
      if (a.downloadable) {
        actions.appendChild(el("a", { class: "rp-file-btn is-main", href: a.file, download: a.fileName, "aria-label": "Download " + a.title }, [svg("download"), el("span", { text: "Download" })]));
      } else if (!a.previewable) {
        actions.appendChild(el("a", { class: "rp-file-btn", href: a.file, target: "_blank", rel: "noopener" }, [svg("external"), el("span", { text: "Open" })]));
      }
      ul.appendChild(el("li", { class: "rp-file" }, [
        el("span", { class: "rp-file-type", "aria-hidden": "true", "data-type": a.type, text: (a.type || "file").slice(0, 4).toUpperCase() }),
        el("span", { class: "rp-file-text" }, [
          el("span", { class: "rp-file-title", text: a.title }),
          a.description ? el("span", { class: "rp-file-desc" }, [inline(a.description)]) : null,
          el("span", { class: "rp-file-meta", text: meta })
        ]),
        actions
      ]));
    });
    return ul;
  }

  var pdfHosts = [];
  var article = el("div", { class: "rp-article" });
  (res.blocks || []).forEach(function (b, i) {
    if (!b || typeof b !== "object") { return; }
    var fn = BLOCKS[b.type];
    if (!fn) { warn("block " + (i + 1) + ": unknown type \"" + b.type + "\" skipped"); return; }
    var node = null;
    try { node = fn(b); } catch (err) { warn("block " + (i + 1) + " (" + b.type + ") failed: " + err.message); }
    if (node) { article.appendChild(node); }
  });

  /* ---------- page head ---------- */
  count(res.title); count(res.summary);
  var minutes = Math.max(1, Math.round(words / 220));
  document.title = res.title + " | Resources | Emir Savaş";

  function dateEl(iso, prefix) {
    return el("time", { class: "rp-date", datetime: iso }, [svg(prefix === "Updated" ? "refresh" : "calendar"), (prefix ? prefix + " " : "") + R.formatDate(iso)]);
  }
  var top = el("nav", { class: "rp-topnav", "aria-label": "Resource" }, [
    backLink("rp-back"),
    el("div", { class: "rp-topnav-meta" }, [
      el("a", { class: "rs-cat rp-cat", "data-cat": res.category, href: R.pageUrl + "?category=" + encodeURIComponent(res.category), text: res.categoryLabel }),
      dateEl(res.publishedAt)
    ])
  ]);

  var projChips = res.relatedProjects.length ? el("ul", { class: "rp-proj-chips", "aria-label": "Related projects" },
    res.relatedProjects.map(function (p) { return el("li", null, [el("a", { class: "rs-badge rs-proj", href: p.url }, [svg("game"), p.title])]); })) : null;

  var head = el("header", { class: "rp-head" }, [
    el("h1", { class: "rp-title", text: res.title }),
    res.subtitle ? el("p", { class: "rp-subtitle", text: res.subtitle }) : null,
    res.summary ? el("p", { class: "rp-summary", text: res.summary }) : null,
    el("div", { class: "rp-facts-row" }, [
      res.updatedAt && res.updatedAt !== res.publishedAt ? dateEl(res.updatedAt, "Updated") : null,
      words > 120 ? el("span", { class: "rp-date" }, [svg("clock"), minutes + " min read"]) : null
    ]),
    res.tags.length ? el("ul", { class: "rs-tags rp-tags", "aria-label": "Tags" }, res.tags.map(function (t) { return el("li", { text: t }); })) : null,
    projChips
  ]);
  var factsRow = head.querySelector(".rp-facts-row");
  if (!factsRow.children.length) { factsRow.remove(); }

  var cover = null;
  if (res.coverImage) {
    cover = el("figure", { class: "rp-cover rp-media" }, [img(res.coverImage, "", true)]);
  }

  /* ---------- sidebar: only for long, structured resources ---------- */
  var tocHeads = headings.filter(function (h) { return h.level <= 3; });
  var hasAside = res.layout === "article" && tocHeads.length >= 3;
  var layout = el("div", { class: "rp-layout" + (hasAside ? " has-aside" : "") + " is-" + res.layout });
  var tocLinks = [];
  if (hasAside) {
    var tocList = el("ol", { class: "rp-toc-list" });
    tocHeads.forEach(function (h) {
      var a = el("a", { href: "#" + h.id, class: "rp-toc-l" + h.level, text: h.text });
      a.addEventListener("click", function () { if (!wide.matches) { toc.open = false; } });
      tocLinks.push({ a: a, h: h });
      tocList.appendChild(el("li", null, [a]));
    });
    var wide = window.matchMedia("(min-width: 62rem)");
    var toc = el("details", { class: "rp-toc rp-panel" }, [
      el("summary", null, [svg("toc"), el("span", { text: "On this page" })]),
      el("nav", { "aria-label": "Table of contents" }, [tocList])
    ]);
    var syncToc = function () { toc.open = wide.matches; toc.classList.toggle("is-static", wide.matches); };
    wide.addEventListener("change", syncToc); syncToc();
    toc.querySelector("summary").addEventListener("click", function (e) { if (wide.matches) { e.preventDefault(); } });

    var dl = el("dl", { class: "rp-facts" });
    function fact(k, v) { if (v) { dl.appendChild(el("div", null, [el("dt", { text: k }), el("dd", null, [v])])); } }
    fact("Category", res.categoryLabel);
    fact(res.publishedAt.length > 7 ? "Published" : "Date", R.formatDate(res.publishedAt));
    if (res.updatedAt && res.updatedAt !== res.publishedAt) { fact("Updated", R.formatDate(res.updatedAt)); }
    fact("Reading time", minutes + " min");
    if (res.attachments.length) { fact("Files", res.attachments.length + (res.attachments.length === 1 ? " file" : " files")); }
    if (res.relatedProjects.length) {
      fact("Projects", el("span", { class: "rp-facts-links" }, res.relatedProjects.map(function (p) { return el("a", { href: p.url, text: p.title }); })));
    }
    layout.appendChild(el("aside", { class: "rp-aside", "aria-label": "About this resource" }, [toc, el("div", { class: "rp-panel rp-facts-panel" }, [dl])]));
  }
  layout.appendChild(article);

  /* ---------- bottom ---------- */
  var bottom = document.createDocumentFragment();
  var leftovers = res.attachments.filter(function (a) { return !shownInline[a.id] && (a.downloadable || a.previewable); });
  if (leftovers.length) {
    bottom.appendChild(el("section", { class: "rp-section rp-downloads", id: "downloads", "aria-labelledby": "rp-dl-h" }, [
      el("h2", { class: "rp-section-title", id: "rp-dl-h", text: leftovers.length === 1 ? "File" : "Files" }), fileCards(leftovers)
    ]));
  }
  if (res.relatedProjects.length) {
    var pl = el("ul", { class: "rp-projects" });
    res.relatedProjects.forEach(function (p) {
      pl.appendChild(el("li", null, [el("a", { class: "rp-project", href: p.url }, [
        projectArt(p.image, p.logo, "rp-project-img"),
        el("span", { class: "rp-project-text" }, [
          el("span", { class: "rp-project-kind", text: "Project" }),
          el("span", { class: "rp-project-title", text: p.title }),
          p.description ? el("span", { class: "rp-project-desc", text: p.description }) : null
        ]),
        svg("arrow")
      ])]));
    });
    bottom.appendChild(el("section", { class: "rp-section rp-related", "aria-labelledby": "rp-rel-h" }, [
      el("h2", { class: "rp-section-title", id: "rp-rel-h", text: res.relatedProjects.length === 1 ? "Related project" : "Related projects" }), pl
    ]));
  }
  var nb = R.neighbours(res.slug);
  function pagerLink(r, dir) {
    return el("a", { class: "rp-pager-link is-" + dir, href: r.url, rel: dir === "newer" ? "prev" : "next" }, [
      el("span", { class: "rp-pager-kind" }, dir === "newer" ? [svg("prev"), "Newer"] : ["Older", svg("next")]),
      el("span", { class: "rp-pager-title", text: r.title })
    ]);
  }
  var foot = el("footer", { class: "rp-foot" }, [
    nb.newer || nb.older ? el("nav", { class: "rp-pager", "aria-label": "More resources" }, [nb.newer ? pagerLink(nb.newer, "newer") : el("span"), nb.older ? pagerLink(nb.older, "older") : el("span")]) : null,
    backLink("btn rp-back-btn", "Back to all resources")
  ]);
  bottom.appendChild(foot);

  root.replaceChildren(top, head);
  if (cover) { root.appendChild(cover); }
  root.appendChild(layout);
  root.appendChild(bottom);
  root.classList.add("is-ready");

  /* ---------- TOC: highlight the section being read ---------- */
  if (tocLinks.length) {
    var ticking = false;
    var setActive = function () {
      ticking = false;
      var line = window.innerHeight * 0.28, active = null;
      tocLinks.forEach(function (t) { if (t.h.el.getBoundingClientRect().top <= line) { active = t; } });
      tocLinks.forEach(function (t) { if (t === active) { t.a.setAttribute("aria-current", "location"); } else { t.a.removeAttribute("aria-current"); } });
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(setActive); } }, { passive: true });
    setActive();
  }

  /* ---------- arriving with #section: jump there once the page is built ---------- */
  if (location.hash.length > 1) {
    var target = null;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { target = null; }
    if (target) { requestAnimationFrame(function () { target.scrollIntoView({ block: "start" }); }); }
  }

  /* ---------- videos: load near the screen, autoplay only when asked ---------- */
  if (lazyVideos.length) {
    if (!("IntersectionObserver" in window)) { lazyVideos.forEach(function (x) { x.v.preload = "metadata"; }); }
    else {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var x = lazyVideos.filter(function (y) { return y.v === en.target; })[0];
          if (!x) { return; }
          if (en.isIntersecting) {
            if (x.v.preload === "none") { x.v.preload = x.autoplay ? "auto" : "metadata"; x.v.load(); }
            if (x.autoplay && !reduceMotion) { var p = x.v.play(); if (p && p.catch) { p.catch(function () { /* blocked: controls stay */ }); } }
          } else if (x.autoplay && !x.v.paused) { x.v.pause(); }
        });
      }, { rootMargin: "200px 0px", threshold: 0.25 });
      lazyVideos.forEach(function (x) { vio.observe(x.v); });
    }
  }

  /* ---------- PDF previews: the viewer code loads only when a PDF comes near the screen ---------- */
  if (pdfHosts.length) {
    var loader = null;
    var loadModule = function () {
      if (!loader) { loader = import(ROOT + "resources-pdf.js" + (VERSION ? "?v=" + VERSION : "")); }
      return loader;
    };
    var mount = function (x) {
      if (x.mounted) { return; }
      x.mounted = true;
      loadModule().then(function (mod) {
        mod.mount(x.host, { file: x.att.file, fileName: x.att.fileName, title: x.block.title || x.att.title, downloadable: x.att.downloadable, height: x.block.height });
      }).catch(function (err) {
        warn("PDF viewer could not load: " + (err && err.message));
        x.host.replaceChildren(el("div", { class: "rp-pdf-fail" }, [
          el("p", { text: "This document could not be previewed here." }),
          el("a", { class: "btn", href: x.att.file, target: "_blank", rel: "noopener" }, [svg("external"), "Open the PDF"])
        ]));
      });
    };
    if (!("IntersectionObserver" in window)) { pdfHosts.forEach(mount); }
    else {
      var pio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) { return; }
          pio.unobserve(en.target);
          mount(pdfHosts.filter(function (x) { return x.host === en.target; })[0]);
        });
      }, { rootMargin: "600px 0px" });
      pdfHosts.forEach(function (x) { pio.observe(x.host); });
    }
  }

  /* ---------- not found (unknown id, draft, removed) ---------- */
  function notFound() {
    document.title = "Resource not found | Emir Savaş";
    var robots = document.querySelector('meta[name="robots"]') || document.head.appendChild(el("meta", { name: "robots" }));
    robots.setAttribute("content", "noindex");
    root.replaceChildren(el("section", { class: "rs-empty rp-404" }, [
      el("div", { class: "rs-nomatch-ico", "aria-hidden": "true" }, [svg("doc")]),
      el("h1", { class: "rs-empty-title", text: "Resource not found" }),
      el("p", { class: "rs-empty-text", text: "This resource doesn't exist or isn't available yet. Browse the published ones instead." }),
      el("div", { class: "rs-empty-actions" }, [
        backLink("btn btn-primary", "Browse resources"),
        el("a", { class: "btn", href: ROOT, text: "Back to the portfolio" })
      ])
    ]));
    root.classList.add("is-ready");
  }
})();
