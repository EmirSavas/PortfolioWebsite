/*
  HOME – FEATURED RESOURCES
  The three newest published resources, read through resources-core.js (same rules as the archive:
  only published, valid entries, newest first). Nothing published = the section stays hidden.
  The most recent one (by the date written on it) comes first and gets the large card.
*/
(function () {
  "use strict";
  var R = window.SiteResources;
  var section = document.getElementById("resources");
  var grid = document.getElementById("lr-grid");
  if (!R || !section || !grid) { return; }

  var list = R.published().slice(0, 3);
  if (!list.length) { return; } // section keeps its hidden attribute

  var feat = list[0]; // newest first, so the large card is always the most recent one

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var v = attrs[key];
      if (v === null || v === undefined) { return; }
      if (key === "text") { n.textContent = v; } else if (key === "class") { n.className = v; } else { n.setAttribute(key, v); }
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
    game: S('<rect x="2.500" y="7" width="19" height="11" rx="5.500"/><path d="M7.500 10.500v4M5.500 12.500h4"/>'),
    arrow: S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    star: S('<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.900 6.800 19.600l1-5.800L3.500 9.700l5.900-.8Z"/>')
  };
  function svg(name) { var s = document.createElement("span"); s.innerHTML = ICONS[name] || ICONS.file; return s.firstChild; }

  function cover(r, isFeat) {
    if (r.coverImage) {
      var img = el("img", { src: r.coverImage, alt: "", loading: "lazy", decoding: "async", width: "1280", height: "720" });
      var box = el("div", { class: "lr-cover" }, [img]);
      img.addEventListener("error", function () { box.replaceWith(fallback(r)); }, { once: true }); // broken image: same fallback as no image
      return box;
    }
    return fallback(r);
    function fallback(x) {
      return el("div", { class: "lr-cover lr-fallback", "data-cat": x.category }, [
        el("span", { class: "lr-fb-lines", "aria-hidden": "true" }),
        el("span", { class: "lr-fb-ico", "aria-hidden": "true" }, [svg(x.categoryIcon)])
      ]);
    }
  }
  /* "Video" label: shown when the resource has a video on its page */
  function videoInfo(r) {
    var n = (r.blocks || []).filter(function (b) { return b && b.type === "video"; }).length;
    return n ? el("span", { class: "lr-badge lr-attach" }, [svg("video"), n === 1 ? "Video" : n + " videos"]) : null;
  }

  function attachInfo(r) {
    if (!r.attachments.length) { return null; }
    var types = r.attachments.map(function (a) { return a.type.toUpperCase(); }).filter(function (t, i, a) { return t && a.indexOf(t) === i; });
    var label = r.attachments.length === 1 ? (types[0] || "File") : r.attachments.length + " files" + (types.length === 1 ? " · " + types[0] : "");
    return el("span", { class: "lr-badge lr-attach" }, [svg("clip"), label]);
  }
  function projectInfo(r) {
    if (!r.relatedProjects.length) { return null; }
    var names = r.relatedProjects.map(function (p) { return p.title; });
    return el("span", { class: "lr-badge lr-proj" }, [svg("game"), names.length > 1 ? names[0] + " +" + (names.length - 1) : names[0]]);
  }

  list.forEach(function (r, i) {
    var isFeat = r === feat;
    var tags = r.tags.slice(0, isFeat ? 3 : 2);
    var badges = [projectInfo(r), attachInfo(r), videoInfo(r)].filter(Boolean);
    var card = el("a", { class: "lr-card" + (isFeat ? " is-featured" : ""), href: r.url }, [
      cover(r, isFeat),
      el("div", { class: "lr-body" }, [
        el("div", { class: "lr-meta" }, [
          isFeat ? el("span", { class: "lr-feat" }, [svg("star"), "Latest"]) : null,
          el("span", { class: "lr-cat", text: r.categoryLabel }),
          el("time", { class: "lr-date", datetime: r.publishedAt, text: R.formatDate(r.publishedAt) })
        ]),
        el("h3", { class: "lr-title", text: r.title }),
        r.summary ? el("p", { class: "lr-summary", text: r.summary }) : null,
        tags.length ? el("ul", { class: "lr-tags", "aria-label": "Tags" }, tags.map(function (t) { return el("li", { text: t }); })) : null,
        el("div", { class: "lr-foot" }, [
          badges.length ? el("div", { class: "lr-badges" }, badges) : null,
          el("span", { class: "lr-read" }, ["Read Resource", svg("arrow")])
        ])
      ])
    ]);
    var li = el("li", { class: "lr-item reveal" + (isFeat ? " is-featured" : "") }, [card]);
    li.style.setProperty("--d", (i * 110) + "ms");
    grid.appendChild(li);
  });

  grid.setAttribute("data-count", String(list.length));
  grid.classList.toggle("has-featured", !!feat && list.length > 1);
  section.hidden = false;

  /* fade-up entrance (script.js already ran its own reveal pass, so these cards get their own observer) */
  var items = Array.prototype.slice.call(grid.children);
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) { items.forEach(function (n) { n.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  items.forEach(function (n) { io.observe(n); });
})();
