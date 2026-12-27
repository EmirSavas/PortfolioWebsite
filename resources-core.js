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
  var DATE_RE = /^\d{4}-\d{2}(-\d{2})?$/;   // the day is optional: "2026-05" shows as May 2026

  var categories = (DATA.categories || []).slice();
  var catById = {};
  categories.forEach(function (c) { catById[c.id] = c; });

  function projectById(id) {
    var items = (window.SITE && window.SITE.en && window.SITE.en.projects.items) || [];
    for (var i = 0; i < items.length; i++) { if (items[i].id === id) { return items[i]; } }
    return null;
  }
  function projectTitle(id) { var p = projectById(id); return p ? p.title : ""; }
  function fileType(file, type) { return String(type || String(file).split("?")[0].split("#")[0].split(".").pop() || "").toLowerCase(); }
  function fileName(file) { try { return decodeURIComponent(String(file).split("?")[0].split("/").pop()); } catch (e) { return String(file).split("/").pop(); } }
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
    if (!DATE_RE.test(r.publishedAt || "")) { problems.push("publishedAt must be YYYY-MM-DD or YYYY-MM"); }
    if (r.updatedAt && !DATE_RE.test(r.updatedAt)) { problems.push("updatedAt must be YYYY-MM-DD or YYYY-MM"); }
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
      relatedProjects: related.map(function (pid) {
        var p = projectById(pid);
        return { id: pid, title: p.title, url: ROOT + "projects/" + pid + "/", image: asset(p.banner || p.bg || ""), logo: asset(p.logo || ""), description: p.short || "" };
      }),
      // Attachments: files that belong to the resource. Blocks point at them by id (a PDF preview, download cards);
      // whatever no block shows is listed once at the bottom of the page. Old { label, file, type } entries still work.
      attachments: (r.attachments || []).filter(function (a) { return a && a.file; }).map(function (a, n) {
        var type = fileType(a.file, a.type);
        return {
          id: String(a.id || "file-" + (n + 1)),
          title: a.title || a.label || fileName(a.file),
          label: a.title || a.label || "",
          file: asset(a.file),
          fileName: fileName(a.file),
          type: type,
          description: a.description || "",
          size: a.size || "",
          downloadable: a.downloadable !== false,
          previewable: a.previewable === true || (a.previewable !== false && type === "pdf")
        };
      }),
      subtitle: r.subtitle || "",
      layout: r.layout === "wide" ? "wide" : "article",
      blocks: Array.isArray(r.blocks) ? r.blocks.slice() : [],
      series: r.series || "",
      url: ROOT + "resources/" + id + "/"
    });
  });

  // newest first by the date written on the resource; same date = the one added later comes first
  var published = all.filter(function (r) { return r.status === "published"; })
    .sort(function (a, b) { return b.publishedAt.localeCompare(a.publishedAt) || all.indexOf(b) - all.indexOf(a); });
  published.forEach(function (r, i) { r.featured = i === 0; });   // the most recent one gets the large card and the "Latest" label
  var featured = published[0] || null;

  /* No published resource: no Resources item in the menu either */
  if (!published.length) {
    if (window.SITE && window.SITE.en.nav) { window.SITE.en.nav = window.SITE.en.nav.filter(function (n) { return n.href !== "#resources"; }); }
    Array.prototype.forEach.call(document.querySelectorAll('#nav a[href$="#resources"]'), function (a) { a.parentNode.removeChild(a); });
  }

  function formatDate(iso) {
    if (!DATE_RE.test(iso || "")) { return ""; }
    var p = iso.split("-");
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +(p[2] || 1)));
    try { return d.toLocaleDateString("en-US", p[2] ? { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" } : { year: "numeric", month: "long", timeZone: "UTC" }); }
    catch (e) { return iso; }
  }

  window.SiteResources = {
    root: ROOT,
    pageUrl: ROOT + "resources/",
    categories: categories,
    category: function (id) { return catById[id] || null; },
    published: function () { return published.slice(); },      // newest first, drafts never included
    featured: function () { return featured; },
    project: projectById,
    asset: asset,
    bySlug: function (slug) { return published.filter(function (r) { return r.slug === slug; })[0] || null; },
    // the published resources right before and after this one (newest first order)
    neighbours: function (slug) {
      for (var i = 0; i < published.length; i++) {
        if (published[i].slug === slug) { return { newer: published[i - 1] || null, older: published[i + 1] || null }; }
      }
      return { newer: null, older: null };
    },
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
