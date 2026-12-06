/*
  RESOURCES – CORE
  ----------------
  The one place that reads content/resources.js. Everything else (the /resources/ page, the footer link and,
  in later phases, the homepage, project pages and Global Search) asks this file for resources, so the rules
  (only published, newest first, one featured, stable URLs) live in a single spot.
*/
(function () {
  "use strict";
  var DATA = window.SITE_RESOURCES || { categories: [], items: [] };
  var me = document.currentScript;
  var ROOT = me && me.src ? me.src.replace(/[^\/]*$/, "") : "/";
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  var categories = (DATA.categories || []).slice();
  var catById = {};
  categories.forEach(function (c) { catById[c.id] = c; });

  function projectTitle(id) {
    var items = (window.SITE && window.SITE.en && window.SITE.en.projects.items) || [];
    for (var i = 0; i < items.length; i++) { if (items[i].id === id) { return items[i].title; } }
    return "";
  }
  function asset(src) { return !src ? "" : /^(https?:|data:|\/)/.test(src) ? src : ROOT + src; }

  // Check every entry once; broken or draft entries are left out of everything public
  var seen = {}, all = [];
  (DATA.items || []).forEach(function (r, i) {
    var id = String(r.id || r.slug || "").trim();
    var problems = [];
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) { problems.push("id must be lowercase-with-dashes"); }
    if (seen[id]) { problems.push("duplicate id"); }
    if (!r.title) { problems.push("missing title"); }
    if (!catById[r.category]) { problems.push("unknown category \"" + r.category + "\""); }
    if (!DATE_RE.test(r.publishedAt || "")) { problems.push("publishedAt must be YYYY-MM-DD"); }
    if (r.updatedAt && !DATE_RE.test(r.updatedAt)) { problems.push("updatedAt must be YYYY-MM-DD"); }
    if (problems.length) {
      if (window.console) { console.warn("[resources] item " + (i + 1) + " (" + (id || "no id") + ") skipped: " + problems.join(", ")); }
      return;
    }
    seen[id] = 1;
    var related = (r.relatedProjectIds || []).filter(projectTitle);
    all.push({
      id: id,
      slug: id,
      title: r.title,
      category: r.category,
      categoryLabel: catById[r.category].label,
      categoryIcon: catById[r.category].icon,
      summary: r.summary || "",
      publishedAt: r.publishedAt,
      updatedAt: r.updatedAt || "",
      tags: (r.tags || []).slice(),
      keywords: (r.keywords || []).slice(),
      coverImage: asset(r.coverImage),
      featured: r.featured === true,
      status: r.status === "published" ? "published" : "draft",
      relatedProjects: related.map(function (pid) { return { id: pid, title: projectTitle(pid), url: ROOT + "projects/" + pid + "/" }; }),
      attachments: (r.attachments || []).filter(function (a) { return a && a.file; }).map(function (a) {
        var ext = (a.type || String(a.file).split("?")[0].split(".").pop() || "").toLowerCase();
        return { label: a.label || "", file: asset(a.file), type: ext };
      }),
      series: r.series || "",
      url: ROOT + "resources/" + id + "/"
    });
  });

  var published = all.filter(function (r) { return r.status === "published"; })
    .sort(function (a, b) { return b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title); });
  var featured = published.filter(function (r) { return r.featured; })[0] || null;

  function formatDate(iso) {
    if (!DATE_RE.test(iso || "")) { return ""; }
    var p = iso.split("-");
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    try { return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }); }
    catch (e) { return iso; }
  }

  window.SiteResources = {
    root: ROOT,
    pageUrl: ROOT + "resources/",
    categories: categories,
    category: function (id) { return catById[id] || null; },
    published: function () { return published.slice(); },      // newest first, drafts never included
    featured: function () { return featured; },
    bySlug: function (slug) { return published.filter(function (r) { return r.slug === slug; })[0] || null; },
    forProject: function (projectId) { return published.filter(function (r) { return r.relatedProjects.some(function (p) { return p.id === projectId; }); }); },
    formatDate: formatDate
  };

  /* Footer entry point (home page): a "Resources" link, shown only once something is published */
  var foot = document.querySelector(".ct-foot");
  if (foot && published.length && !document.getElementById("ct-resources")) {
    var a = document.createElement("a");
    a.className = "ct-tag ct-res";
    a.id = "ct-resources";
    a.href = ROOT + "resources/";
    a.textContent = "Resources";
    var back = document.getElementById("ct-tag");
    foot.insertBefore(a, back || null);
  }
})();
