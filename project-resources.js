/*
  PROJECT PAGE – RELATED RESOURCES
  Published resources whose relatedProjectIds contain this project's id, read through resources-core.js
  (SiteResources.forProject: only published, valid entries, newest first). No match = no section.
  Cards reuse the Resources archive card styles (resources.css).
  More than 3 resources: the row becomes a carousel with arrows and dots (same look as Game Screenshots).
*/
(function () {
  "use strict";
  var R = window.SiteResources, T = window.SITE && window.SITE.en;
  var body = document.querySelector(".pbody");
  if (!R || !T || !body) { return; }

  // same project lookup as project.js: the folder name is the project id
  var m = location.pathname.match(/\/projects\/([^\/]+)\/?/);
  var id = m ? decodeURIComponent(m[1]) : "";
  var project = R.project(id);
  if (!project) { return; }

  var list = R.forProject(project.id);
  if (!list.length) { return; }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined) { return; }
      if (k === "text") { n.textContent = v; } else if (k === "class") { n.className = v; } else { n.setAttribute(k, v); }
    });
    (kids || []).forEach(function (c) { if (c) { n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); } });
    return n;
  }
  function S(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>"; }
  var ICONS = {
    chart: S('<path d="M4 20h16"/><path d="M7 16v-4M12 16V7M17 16v-7"/><path d="m6 9 5-4 4 3 4-4"/>'),
    doc: S('<path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>'),
    flask: S('<path d="M9 3h6M10 3v6L5 18.500A1.700 1.700 0 0 0 6.500 21h11a1.700 1.700 0 0 0 1.500-2.500L14 9V3"/><path d="M7.500 15h9"/>'),
    compass: S('<circle cx="12" cy="12" r="8.500"/><path d="m15.500 8.500-2 5-5 2 2-5Z"/>'),
    file: S('<path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4"/>'),
    video: S('<circle cx="12" cy="12" r="9"/><path d="M10 8.500v7l5.500-3.500z"/>'),
    clip: S('<path d="m20 11-8.200 8.200a5 5 0 0 1-7-7L13 4a3.300 3.300 0 0 1 4.700 4.700l-8.300 8.300a1.700 1.700 0 0 1-2.400-2.400L14.500 7"/>'),
    chevL: S('<path d="m15 5-7 7 7 7"/>'),
    chevR: S('<path d="m9 5 7 7-7 7"/>'),
    arrow: S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    calendar: S('<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>'),
    star: S('<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.900 6.800 19.600l1-5.800L3.500 9.700l5.900-.8Z"/>')
  };
  function svg(name) { var s = document.createElement("span"); s.innerHTML = ICONS[name] || ICONS.file; return s.firstChild; }

  function fallback(r) {
    return el("div", { class: "rs-cover rs-fallback", "data-cat": r.category }, [
      el("span", { class: "rs-fb-lines", "aria-hidden": "true" }),
      el("span", { class: "rs-fb-ico", "aria-hidden": "true" }, [svg(r.categoryIcon)]),
      el("span", { class: "rs-fb-label", "aria-hidden": "true", text: r.categoryLabel })
    ]);
  }
  function cover(r) {
    if (!r.coverImage) { return fallback(r); }
    var img = el("img", { src: r.coverImage, alt: "", loading: "lazy", decoding: "async", width: "1280", height: "720" });
    var box = el("div", { class: "rs-cover" }, [img]);
    img.addEventListener("error", function () { box.replaceWith(fallback(r)); }, { once: true });
    return box;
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

  var grid = el("ul", { class: "prr-grid", "data-count": list.length > 4 ? "many" : String(list.length) });
  list.forEach(function (r, i) {
    var badges = [attachInfo(r), videoInfo(r)].filter(Boolean); // no project badge: the visitor is already on that project
    var card = el("a", { class: "rs-card", href: r.url }, [
      cover(r),
      el("div", { class: "rs-body" }, [
        el("div", { class: "rs-meta" }, [
          r.featured ? el("span", { class: "prr-feat" }, [svg("star"), "Latest"]) : null,
          el("span", { class: "rs-cat", "data-cat": r.category, text: r.categoryLabel }),
          el("time", { class: "rs-date", datetime: r.publishedAt }, [svg("calendar"), R.formatDate(r.publishedAt)])
        ]),
        el("h3", { class: "rs-card-title", text: r.title }),
        r.summary ? el("p", { class: "rs-summary", text: r.summary }) : null,
        r.tags.length ? el("ul", { class: "rs-tags", "aria-label": "Tags" }, r.tags.slice(0, 3).map(function (t) { return el("li", { text: t }); })) : null,
        el("div", { class: "rs-foot" }, [
          badges.length ? el("div", { class: "rs-badges" }, badges) : null,
          el("span", { class: "rs-read" }, ["Read Resource", svg("arrow")])
        ])
      ])
    ]);
    var li = el("li", { class: "prr-item" + (list.length > 3 ? "" : " reveal") }, [card]); // carousel: the whole row appears together
    li.style.setProperty("--d", Math.min(i, 5) * 90 + "ms");
    grid.appendChild(li);
  });

  var head = el("header", { class: "prr-head reveal" }, [
    el("p", { class: "eyebrow prr-eyebrow", text: "Related resources" }),
    el("h2", { class: "slash", id: "prr-h", text: "Explore Related Work" }),
    el("p", { class: "prr-sub", text: "Documents, analyses and research connected to this project." })
  ]);
  var carousel = list.length > 3;
  var section = el("section", { class: "wrap prr" + (carousel ? " is-carousel" : ""), id: "related-resources", "aria-labelledby": "prr-h" }, [head, carousel ? null : grid]);
  if (carousel) { buildCarousel(); }
  body.appendChild(section); // after "What I did", the last section of the project page

  /* Arrows, dots and swipe; 3 cards per view on wide screens, 2 on tablets, 1 on phones */
  function buildCarousel() {
    var still = window.matchMedia("(prefers-reduced-motion: reduce)");
    var prev = el("button", { type: "button", class: "pgal-nav", "aria-label": T.ui.prev }, [svg("chevL")]);
    var next = el("button", { type: "button", class: "pgal-nav", "aria-label": T.ui.next }, [svg("chevR")]);
    var dots = el("div", { class: "pgal-dots", "aria-hidden": "true" });
    section.appendChild(el("div", { class: "pgal-stage reveal" }, [prev, grid, next]));
    section.appendChild(dots);
    function max() { return grid.scrollWidth - grid.clientWidth; }
    function step() { return grid.firstChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(grid).columnGap) || 0) || 1; }
    function update() {
      var m = max(), count = m > 4 ? Math.round(m / step()) + 1 : 0;
      var idx = grid.scrollLeft >= m - 2 ? count - 1 : Math.round(grid.scrollLeft / step());
      prev.disabled = grid.scrollLeft <= 2;
      next.disabled = grid.scrollLeft >= m - 2;
      while (dots.children.length < count) { dots.appendChild(el("i")); }
      while (dots.children.length > count) { dots.removeChild(dots.lastChild); }
      Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle("on", i === idx); });
    }
    var target = null, timer = 0; // quick clicks add up instead of restarting from the current position
    function go(dir) {
      var last = Math.round(max() / step());
      target = Math.max(0, Math.min(last, (target !== null ? target : Math.round(grid.scrollLeft / step())) + dir));
      clearTimeout(timer);
      timer = setTimeout(function () { target = null; }, 700);
      grid.scrollTo({ left: target >= last ? max() : target * step(), behavior: still.matches ? "auto" : "smooth" });
    }
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    grid.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    setTimeout(update, 60); setTimeout(update, 700);
  }

  var items = carousel ? [head, grid.parentNode] : [head].concat(Array.prototype.slice.call(grid.children));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) { items.forEach(function (n) { n.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
  items.forEach(function (n) { io.observe(n); });
})();
