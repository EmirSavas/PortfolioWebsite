/*
  RESOURCES – ARCHIVE PAGE (/resources/)
  Search, category filters, featured card, newest-first grid with "Load more".
  State lives in the URL (?category=analysis&q=level) so a filtered view can be shared.
*/
(function () {
  "use strict";
  var R = window.SiteResources, T = window.SITE && window.SITE.en;
  if (!R || !T) { return; }
  var ROOT = R.root;
  var PAGE_SIZE = 8;
  var $ = function (id) { return document.getElementById(id); };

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
  function S(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>"; }
  var ICONS = {
    chart: S('<path d="M4 20h16"/><path d="M7 16v-4M12 16V7M17 16v-7"/><path d="m6 9 5-4 4 3 4-4"/>'),
    doc: S('<path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>'),
    flask: S('<path d="M9 3h6M10 3v6L5 18.500A1.700 1.700 0 0 0 6.500 21h11a1.700 1.700 0 0 0 1.500-2.500L14 9V3"/><path d="M7.500 15h9"/>'),
    compass: S('<circle cx="12" cy="12" r="8.500"/><path d="m15.500 8.500-2 5-5 2 2-5Z"/>'),
    file: S('<path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4"/>'),
    video: S('<circle cx="12" cy="12" r="9"/><path d="M10 8.500v7l5.500-3.500z"/>'),
    clip: S('<path d="m20 11-8.200 8.200a5 5 0 0 1-7-7L13 4a3.300 3.300 0 0 1 4.700 4.700l-8.300 8.300a1.700 1.700 0 0 1-2.400-2.400L14.500 7"/>'),
    game: S('<rect x="2.500" y="7" width="19" height="11" rx="5.500"/><path d="M7.500 10.500v4M5.500 12.500h4"/>'),
    arrow: S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    calendar: S('<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>'),
    star: S('<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.900 6.800 19.600l1-5.800L3.500 9.700l5.900-.8Z"/>'),
    spark: S('<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="m12 8 1.400 2.600L16 12l-2.600 1.400L12 16l-1.400-2.600L8 12l2.600-1.400Z"/>')
  };
  function svg(name) { var s = document.createElement("span"); s.innerHTML = ICONS[name] || ICONS.file; return s.firstChild; }

  /* ---------- Top bar (same navigation as the rest of the site, Resources is not added to it) ---------- */
  var nav = $("nav");
  T.nav.forEach(function (n) { nav.appendChild(el("a", { href: n.href.charAt(0) === "#" ? ROOT + n.href : n.href, "aria-current": n.href === "#resources" ? "true" : null, text: n.label })); });
  var toggle = $("nav-toggle");
  function setMenu(open) { nav.classList.toggle("open", open); toggle.setAttribute("aria-expanded", open ? "true" : "false"); }
  toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); } });
  window.matchMedia("(min-width: 48.01rem)").addEventListener("change", function () { setMenu(false); });
  var bar = $("topbar");
  function onScroll() { bar.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Data ---------- */
  var ALL = R.published();
  var FEATURED = R.featured();

  // Text folding for the archive search (Turkish characters, case)
  var FOLD = { "ı": "i", "İ": "i", "I": "i", "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g", "ü": "u", "Ü": "u", "ö": "o", "Ö": "o", "ç": "c", "Ç": "c" };
  function fold(s) { return String(s || "").replace(/[ıİIşŞğĞüÜöÖçÇ]/g, function (c) { return FOLD[c]; }).toLowerCase().replace(/[^a-z0-9#+\/]+/g, " ").trim(); }
  ALL.forEach(function (r) {
    r._hay = " " + fold([r.title, r.summary, r.categoryLabel, r.tags.join(" "), r.keywords.join(" "),
      r.relatedProjects.map(function (p) { return p.title; }).join(" "), r.series].join(" ")) + " ";
  });
  function matches(r, q, cat) {
    if (cat !== "all" && r.category !== cat) { return false; }
    if (!q) { return true; }
    return fold(q).split(" ").every(function (w) { return !w || r._hay.indexOf(w) !== -1; });
  }

  /* ---------- State (kept in the URL) ---------- */
  var params = new URLSearchParams(location.search);
  var state = { q: params.get("q") || "", cat: params.get("category") || "all", shown: PAGE_SIZE };
  if (state.cat !== "all" && !R.category(state.cat)) { state.cat = "all"; }
  function writeUrl() {
    var p = [];
    if (state.cat !== "all") { p.push("category=" + encodeURIComponent(state.cat)); }
    if (state.q.trim()) { p.push("q=" + encodeURIComponent(state.q.trim())); }
    try { history.replaceState(null, "", location.pathname + (p.length ? "?" + p.join("&") : "")); } catch (e) { /* ignore */ }
    remember();
  }
  // a resource page's "Back to Resources" returns to this exact view
  function remember() { try { sessionStorage.setItem("rs-archive-query", location.search); } catch (e) { /* storage off */ } }

  /* ---------- Building blocks ---------- */
  function cover(r, big) {
    if (r.coverImage) {
      return el("div", { class: "rs-cover" }, [el("img", {
        src: r.coverImage, alt: "", loading: big ? "eager" : "lazy", decoding: "async", width: "1280", height: "720"
      })]);
    }
    // no cover image: a quiet visual built from the category
    return el("div", { class: "rs-cover rs-fallback", "data-cat": r.category }, [
      el("span", { class: "rs-fb-lines", "aria-hidden": "true" }),
      el("span", { class: "rs-fb-ico", "aria-hidden": "true" }, [svg(r.categoryIcon)]),
      el("span", { class: "rs-fb-label", "aria-hidden": "true", text: r.categoryLabel })
    ]);
  }
  function metaRow(r) {
    return el("div", { class: "rs-meta" }, [
      el("span", { class: "rs-cat", "data-cat": r.category, text: r.categoryLabel }),
      el("time", { class: "rs-date", datetime: r.publishedAt }, [svg("calendar"), R.formatDate(r.publishedAt)])
    ]);
  }
  function tagList(r, max) {
    if (!r.tags.length) { return null; }
    var ul = el("ul", { class: "rs-tags", "aria-label": "Tags" });
    r.tags.slice(0, max).forEach(function (t) { ul.appendChild(el("li", { text: t })); });
    return ul;
  }
  /* "Video" label: shown when the resource has a video on its page */
  function videoInfo(r) {
    var n = (r.blocks || []).filter(function (b) { return b && b.type === "video"; }).length;
    return n ? el("span", { class: "rs-badge rs-attach", title: "Includes video" }, [svg("video"), n === 1 ? "Video" : n + " videos"]) : null;
  }

  function attachInfo(r) {
    if (!r.attachments.length) { return null; }
    var types = r.attachments.map(function (a) { return a.type.toUpperCase(); }).filter(function (t, i, a) { return t && a.indexOf(t) === i; });
    var label = r.attachments.length === 1 ? (types[0] || "File") : r.attachments.length + " files" + (types.length === 1 ? " · " + types[0] : "");
    return el("span", { class: "rs-badge rs-attach", title: "Attachments" }, [svg("clip"), label]);
  }
  function projectBadges(r) {
    if (!r.relatedProjects.length) { return null; }
    var names = r.relatedProjects.map(function (p) { return p.title; });
    return el("span", { class: "rs-badge rs-proj", title: "Related project" }, [svg("game"), names.length > 2 ? names[0] + " +" + (names.length - 1) : names.join(", ")]);
  }
  function card(r, i) {
    var a = el("a", { class: "rs-card", href: r.url }, [
      cover(r, false),
      el("div", { class: "rs-body" }, [
        metaRow(r),
        el("h3", { class: "rs-card-title", text: r.title }),
        r.summary ? el("p", { class: "rs-summary", text: r.summary }) : null,
        tagList(r, 3),
        el("div", { class: "rs-foot" }, [
          el("div", { class: "rs-badges" }, [projectBadges(r), attachInfo(r), videoInfo(r)]),
          el("span", { class: "rs-read" }, ["Read Resource", svg("arrow")])
        ])
      ])
    ]);
    var li = el("li", { class: "rs-item" }, [a]);
    li.style.setProperty("--i", i % PAGE_SIZE);
    return li;
  }
  function featuredCard(r) {
    return el("a", { class: "rs-featured", href: r.url, "aria-label": "Latest: " + r.title }, [
      cover(r, true),
      el("div", { class: "rs-body" }, [
        el("p", { class: "rs-feat-label" }, [svg("star"), "Latest"]),
        metaRow(r),
        el("h2", { class: "rs-feat-title", text: r.title }),
        r.summary ? el("p", { class: "rs-summary", text: r.summary }) : null,
        tagList(r, 5),
        el("div", { class: "rs-foot" }, [
          el("div", { class: "rs-badges" }, [projectBadges(r), attachInfo(r), videoInfo(r)]),
          el("span", { class: "rs-read" }, ["Read Resource", svg("arrow")])
        ])
      ])
    ]);
  }

  /* ---------- Render ---------- */
  var list = $("rs-list"), featBox = $("rs-featured"), stateBox = $("rs-state"), more = $("rs-more"), filters = $("rs-filters"), input = $("rs-q");

  if (!ALL.length) {
    // Nothing published yet: an intentional "coming soon" state, no empty filters or fake cards
    stateBox.appendChild(el("div", { class: "rs-empty" }, [
      el("div", { class: "rs-empty-art", "aria-hidden": "true" }, [
        el("span", { class: "rs-empty-sheet s1" }, [svg("chart")]),
        el("span", { class: "rs-empty-sheet s2" }, [svg("doc")]),
        el("span", { class: "rs-empty-sheet s3" }, [svg("flask")])
      ]),
      el("h2", { class: "rs-empty-title", text: "Resources are taking shape." }),
      el("p", { class: "rs-empty-text", text: "I'm preparing game analyses, design documents and experiments to share here." }),
      el("div", { class: "rs-empty-actions" }, [
        el("a", { class: "btn btn-primary", href: ROOT + "#projects" }, ["Explore my projects", svg("arrow")]),
        el("a", { class: "btn", href: ROOT + "#contact", text: "Get in touch" })
      ])
    ]));
    return;
  }

  $("rs-controls").hidden = false;
  input.value = state.q;

  function drawFilters(counts) {
    filters.replaceChildren();
    [{ id: "all", label: "All" }].concat(R.categories).forEach(function (c) {
      var n = counts[c.id] || 0;
      var b = el("button", { type: "button", class: "rs-pill", "data-cat": c.id, "aria-pressed": state.cat === c.id ? "true" : "false" },
        [c.label, el("span", { class: "rs-pill-n", text: String(n) })]);
      if (!n && c.id !== "all" && state.cat !== c.id) { b.disabled = true; }
      filters.appendChild(b);
    });
  }

  function render() {
    var q = state.q.trim();
    // counts follow the search text, so the pills tell you where the matches are
    var counts = { all: 0 };
    ALL.forEach(function (r) { if (matches(r, q, "all")) { counts.all++; counts[r.category] = (counts[r.category] || 0) + 1; } });
    drawFilters(counts);

    var filtering = q || state.cat !== "all";
    var showFeatured = FEATURED && !filtering;
    var results = ALL.filter(function (r) { return matches(r, q, state.cat) && !(showFeatured && r === FEATURED); });

    featBox.replaceChildren();
    if (showFeatured) { featBox.appendChild(featuredCard(FEATURED)); }

    list.replaceChildren();
    results.slice(0, state.shown).forEach(function (r, i) { list.appendChild(card(r, i)); });

    var total = results.length + (showFeatured ? 1 : 0);
    more.hidden = results.length <= state.shown;
    $("rs-more-count").textContent = "Showing " + Math.min(state.shown, results.length) + " of " + results.length;
    $("rs-status").textContent = total === 1 ? "1 resource" : total + " resources";

    stateBox.replaceChildren();
    if (!total) {
      var clear = el("button", { type: "button", class: "btn", text: "Clear filters" });
      clear.addEventListener("click", function () { state.q = ""; state.cat = "all"; state.shown = PAGE_SIZE; input.value = ""; writeUrl(); render(); input.focus(); });
      stateBox.appendChild(el("div", { class: "rs-nomatch" }, [
        el("span", { class: "rs-nomatch-ico", "aria-hidden": "true" }, [svg("spark")]),
        el("p", { class: "rs-nomatch-t", text: "No resources match your search." }),
        el("p", { text: "Try a different keyword or another category." }),
        clear
      ]));
    }
  }

  filters.addEventListener("click", function (e) {
    var b = e.target.closest(".rs-pill");
    if (!b || b.disabled) { return; }
    state.cat = b.getAttribute("data-cat");
    state.shown = PAGE_SIZE;
    writeUrl(); render();
  });
  var timer;
  input.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { state.q = input.value; state.shown = PAGE_SIZE; writeUrl(); render(); }, 120);
  });
  $("rs-search").addEventListener("submit", function (e) { e.preventDefault(); state.q = input.value; writeUrl(); render(); input.blur(); });
  $("rs-more-btn").addEventListener("click", function () {
    var before = list.children.length;
    state.shown += PAGE_SIZE;
    render();
    var next = list.children[before];
    if (next) { var a = next.querySelector("a"); if (a) { a.focus({ preventScroll: true }); } }
  });

  remember();
  render();
})();
