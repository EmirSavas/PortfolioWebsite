/*
  RESOURCES – PDF PREVIEW (PDF.js, same vendored copy as the CV viewer)
  - Pages are drawn on canvas with a real, selectable text layer on top.
  - Link layer: web/mail links open safely in a new tab, links inside the PDF jump to their page.
  - Only pages near the screen are drawn; pages that scroll far away are released again.
  - Page navigation, zoom, fit width / fit page, full screen, download and "open in new tab".
  - Loaded on demand by resource-page.js when a PDF block comes near the screen.
*/
import * as pdfjsLib from "./vendor/pdfjs/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdfjs/pdf.worker.min.mjs", import.meta.url).href;

var L = {
  label: "Document viewer", loading: "Loading document…", error: "This document could not be displayed here.",
  errorHelp: "You can still open or download the PDF.", page: "page", pages: "pages",
  prev: "Previous page", next: "Next page", zoomOut: "Zoom out", zoomIn: "Zoom in",
  fitWidth: "Fit to width", fitPage: "Fit to page", fullscreen: "Full screen", exitFullscreen: "Exit full screen",
  download: "Download PDF", open: "Open in new tab"
};
var I = {
  pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  fitPage: '<rect x="6" y="3" width="12" height="18" rx="1.500"/><path d="m9 9 3-3 3 3M9 15l3 3 3-3"/>',
  fitWidth: '<rect x="3" y="6" width="18" height="12" rx="1.500"/><path d="m9 9-3 3 3 3M15 9l3 3-3 3"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  exit: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5"/><path d="M4 20h16"/>',
  open: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
};

function el(tag, attrs, children) {
  var n = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    if (attrs[k] === null || attrs[k] === undefined) { return; }
    if (k === "text") { n.textContent = attrs[k]; }
    else if (k === "class") { n.className = attrs[k]; }
    else { n.setAttribute(k, attrs[k]); }
  });
  (children || []).forEach(function (c) { if (c) { n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); } });
  return n;
}
function icon(name) {
  var s = document.createElement("span");
  s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + I[name] + "</svg>";
  return s.firstChild;
}
function btn(name, label, cls) {
  var b = el("button", { type: "button", class: "v-btn" + (cls ? " " + cls : ""), "aria-label": label, title: label });
  b.appendChild(icon(name));
  return b;
}
function formatSize(bytes) {
  if (!bytes) { return ""; }
  if (bytes < 1024 * 1024) { return Math.max(1, Math.round(bytes / 1024)) + " KB"; }
  return (bytes / 1048576).toFixed(1) + " MB";
}

export function mount(host, opts) {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = window.matchMedia("(max-width: 47.99rem)");
  var fileUrl = new URL(opts.file, document.baseURI).href;
  var fileName = opts.fileName || decodeURIComponent(fileUrl.split("?")[0].split("/").pop());

  /* ---------- markup (reuses the CV viewer's look: .cv-viewer / .v-*) ---------- */
  var nameEl = el("div", { class: "v-name", text: opts.title || fileName, title: opts.title || fileName });
  var metaEl = el("div", { class: "v-meta", text: "PDF" });
  var prevBtn = btn("prev", L.prev), nextBtn = btn("next", L.next);
  var pageEl = el("div", { class: "v-page-count", "aria-live": "polite", text: "– / –" });
  var zoomOutBtn = btn("minus", L.zoomOut), zoomInBtn = btn("plus", L.zoomIn);
  var zoomEl = el("div", { class: "v-zoom", text: "100%" });
  var fitBtn = btn("fitPage", L.fitPage);
  var fullBtn = btn("full", L.fullscreen);
  var openBtn = el("a", { class: "v-btn rp-v-open", href: fileUrl, target: "_blank", rel: "noopener", "aria-label": L.open, title: L.open }, [icon("open")]);
  var dlBtn = opts.downloadable === false ? null : el("a", { class: "v-btn v-btn-dl", href: fileUrl, download: fileName, "aria-label": L.download, title: L.download }, [icon("download")]);
  var exitText = el("button", { type: "button", class: "v-exit" }, [icon("exit"), L.exitFullscreen]);

  var bar = el("div", { class: "v-bar", role: "toolbar", "aria-label": L.label }, [
    el("div", { class: "v-file" }, [
      el("span", { class: "v-file-ico", "aria-hidden": "true", text: "PDF" }),
      el("div", { class: "v-file-text" }, [nameEl, metaEl])
    ]),
    el("div", { class: "v-tools" }, [
      el("div", { class: "v-group v-nav" }, [prevBtn, pageEl, nextBtn]),
      el("div", { class: "v-group v-zoomgroup rp-v-zoom" }, [zoomOutBtn, zoomEl, zoomInBtn]),
      fitBtn, fullBtn, openBtn, dlBtn, exitText
    ])
  ]);
  var scrollEl = el("div", { class: "v-scroll", tabindex: "0", role: "document", "aria-label": (opts.title || fileName) + ", PDF" });
  var stateEl = el("div", { class: "v-state", role: "status" }, [el("span", { class: "v-spinner", "aria-hidden": "true" }), el("p", { text: L.loading })]);
  var viewer = el("div", { class: "cv-viewer rp-pdf", role: "region", "aria-label": L.label + ": " + (opts.title || fileName) }, [bar, el("div", { class: "v-body" }, [scrollEl, stateEl])]);
  if (opts.height && /^\d+(\.\d+)?(px|rem|vh|dvh)$/.test(String(opts.height))) { viewer.style.setProperty("--rp-pdf-h", opts.height); }
  host.replaceChildren(viewer);

  /* ---------- state ---------- */
  var pdf = null, loadingTask = null, pages = [], numPages = 0;
  var mode = "width", zoom = 1, scale = 1, baseW = 1, baseP = 1, current = 1;
  var STEPS = [0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3];
  var PAD = 20, MAX_BASE_WIDTH = 980;
  var io = null, ro = null, relayoutTimer = 0, scrollTick = false, destroyed = false;

  function fail(err) {
    if (window.console) { console.error("PDF preview:", err); }
    stateEl.className = "v-state is-error";
    stateEl.setAttribute("role", "alert");
    stateEl.replaceChildren(
      icon("pdf"),
      el("p", { class: "v-error-title", text: L.error }),
      el("p", { class: "v-error-help", text: L.errorHelp }),
      el("div", { class: "rp-pdf-err-actions" }, [
        el("a", { class: "btn", href: fileUrl, target: "_blank", rel: "noopener" }, [icon("open"), L.open]),
        opts.downloadable === false ? null : el("a", { class: "btn", href: fileUrl, download: fileName }, [icon("download"), L.download])
      ])
    );
    [prevBtn, nextBtn, zoomOutBtn, zoomInBtn, fitBtn].forEach(function (b) { b.disabled = true; });
  }

  /* ---------- load ---------- */
  loadingTask = pdfjsLib.getDocument({ url: fileUrl, isEvalSupported: false });
  loadingTask.promise.then(function (doc) {
    if (destroyed) { doc.destroy(); return; }
    pdf = doc; numPages = pdf.numPages;
    var jobs = [];
    for (var i = 1; i <= numPages; i++) { jobs.push(pdf.getPage(i)); }
    pdf.getDownloadInfo().then(function (info) {
      var size = formatSize(info && info.length);
      metaEl.textContent = ["PDF", numPages + " " + (numPages === 1 ? L.page : L.pages), size].filter(Boolean).join(" • ");
    }).catch(function () { metaEl.textContent = "PDF • " + numPages + " " + (numPages === 1 ? L.page : L.pages); });
    return Promise.all(jobs).then(setup);
  }).catch(fail);

  function setup(proxies) {
    proxies.forEach(function (pg, idx) {
      var vp = pg.getViewport({ scale: 1 });
      var wrap = el("div", { class: "v-pg", "data-page": String(idx + 1), role: "img", "aria-label": "Page " + (idx + 1) });
      var canvasBox = el("div", { class: "v-canvas" });
      var text = el("div", { class: "textLayer" });
      var links = el("div", { class: "v-links" });
      wrap.appendChild(canvasBox); wrap.appendChild(text); wrap.appendChild(links);
      wrap.removeAttribute("role"); // text layer is real text, no image role needed
      scrollEl.appendChild(wrap);
      pages.push({ num: idx + 1, proxy: pg, vp: vp, el: wrap, canvasBox: canvasBox, text: text, links: links, visible: false, renderedScale: 0, token: 0, task: null });
    });
    stateEl.remove();
    viewer.classList.add("is-ready");

    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var p = pages[Number(en.target.getAttribute("data-page")) - 1];
        p.visible = en.isIntersecting;
        if (p.visible) { renderPage(p); } else { releasePage(p); }
      });
    }, { root: scrollEl, rootMargin: "120% 0px" });
    pages.forEach(function (p) { io.observe(p.el); });

    ro = new ResizeObserver(function () { window.clearTimeout(relayoutTimer); relayoutTimer = window.setTimeout(layout, 80); });
    ro.observe(scrollEl);
    layout(); updateCurrent(); wire();
  }

  /* ---------- layout and zoom ---------- */
  function computeBases() {
    var first = pages[0].vp;
    var availW = Math.max(120, scrollEl.clientWidth - PAD * 2);
    var availH = Math.max(120, scrollEl.clientHeight - PAD * 2);
    baseW = Math.min(availW, MAX_BASE_WIDTH) / first.width;
    baseP = Math.min(baseW, Math.min(availH / first.height, availW / first.width));
  }
  function layout() {
    if (!pages.length || destroyed) { return; }
    computeBases();
    scale = mode === "width" ? baseW : mode === "page" ? baseP : baseW * zoom;
    pages.forEach(function (p) {
      p.el.style.width = Math.floor(p.vp.width * scale) + "px";
      p.el.style.height = Math.floor(p.vp.height * scale) + "px";
      p.el.style.setProperty("--scale-factor", String(scale));
      if (p.visible) { renderPage(p); }
    });
    zoomEl.textContent = Math.round((scale / baseW) * 100) + "%";
    fitBtn.replaceChildren(icon(mode === "width" ? "fitPage" : "fitWidth"));
    var fl = mode === "width" ? L.fitPage : L.fitWidth;
    fitBtn.setAttribute("aria-label", fl); fitBtn.title = fl;
    zoomOutBtn.disabled = scale / baseW <= STEPS[0] + 0.001;
    zoomInBtn.disabled = scale / baseW >= STEPS[STEPS.length - 1] - 0.001;
    var cp = pages[current - 1];
    if (cp) { scrollEl.scrollTop = Math.max(0, cp.el.offsetTop - PAD); }
  }
  function stepZoom(dir) {
    var rel = scale / baseW, next = rel, i;
    if (dir > 0) { for (i = 0; i < STEPS.length; i++) { if (STEPS[i] > rel + 0.01) { next = STEPS[i]; break; } } }
    else { for (i = STEPS.length - 1; i >= 0; i--) { if (STEPS[i] < rel - 0.01) { next = STEPS[i]; break; } } }
    if (Math.abs(next - 1) < 0.001) { mode = "width"; zoom = 1; } else { mode = "custom"; zoom = next; }
    layout();
  }

  /* ---------- rendering (only near the screen) ---------- */
  function renderPage(p) {
    if (p.renderedScale === scale) { return; }
    var myScale = scale, token = ++p.token;
    if (p.task) { try { p.task.cancel(); } catch (e) { /* finished */ } }
    var vp = p.proxy.getViewport({ scale: myScale });
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var canvas = document.createElement("canvas");
    canvas.width = Math.floor(vp.width * dpr); canvas.height = Math.floor(vp.height * dpr);
    canvas.style.width = "100%"; canvas.style.height = "100%";
    var task = p.proxy.render({ canvasContext: canvas.getContext("2d"), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null });
    p.task = task;
    task.promise.then(function () {
      if (token !== p.token) { return; }
      p.task = null;
      p.canvasBox.replaceChildren(canvas);
      p.renderedScale = myScale;
      p.el.classList.add("is-drawn");
      return Promise.all([drawText(p, vp, token), drawLinks(p, vp, token)]);
    }).catch(function (err) {
      if (err && err.name === "RenderingCancelledException") { return; }
      if (window.console) { console.error("PDF page render:", err); }
    });
  }
  function drawText(p, vp, token) {
    var container = el("div", { class: "textLayer" });
    var layer = new pdfjsLib.TextLayer({ textContentSource: p.proxy.streamTextContent(), container: container, viewport: vp });
    return layer.render().then(function () {
      if (token !== p.token) { return; }
      container.style.setProperty("--scale-factor", String(vp.scale));
      p.text.replaceWith(container);
      p.text = container;
    });
  }
  // Link annotations: external links (http/https/mailto only) and links to other pages of the same PDF
  function drawLinks(p, vp, token) {
    return p.proxy.getAnnotations({ intent: "display" }).then(function (list) {
      if (token !== p.token) { return; }
      var frag = document.createDocumentFragment();
      list.forEach(function (a) {
        if (a.subtype !== "Link" || !a.rect) { return; }
        var r = vp.convertToViewportRectangle(a.rect);
        var box = "left:" + Math.min(r[0], r[2]) + "px;top:" + Math.min(r[1], r[3]) + "px;width:" + Math.abs(r[2] - r[0]) + "px;height:" + Math.abs(r[3] - r[1]) + "px";
        var link = null;
        var url = a.url || a.unsafeUrl;
        if (url) {
          if (!/^(https?:|mailto:)/i.test(url)) { return; }
          link = el("a", { href: url, target: "_blank", rel: "noopener noreferrer", "aria-label": url.replace(/^mailto:/i, "") });
        } else if (a.dest) {
          link = el("a", { href: "#", "aria-label": "Go to linked page" });
          link.addEventListener("click", function (e) { e.preventDefault(); goToDest(a.dest); });
        }
        if (!link) { return; }
        link.style.cssText = box;
        frag.appendChild(link);
      });
      p.links.replaceChildren(frag);
    }).catch(function () { /* no links */ });
  }
  function goToDest(dest) {
    var get = typeof dest === "string" ? pdf.getDestination(dest) : Promise.resolve(dest);
    get.then(function (d) {
      if (!Array.isArray(d) || !d.length) { return; }
      var ref = d[0];
      return (typeof ref === "object" && ref !== null ? pdf.getPageIndex(ref) : Promise.resolve(Number(ref))).then(function (i) { goTo(i + 1); });
    }).catch(function () { /* broken destination */ });
  }
  function releasePage(p) {
    if (!p.renderedScale && !p.task) { return; }
    p.token++;
    if (p.task) { try { p.task.cancel(); } catch (e) { /* done */ } p.task = null; }
    p.canvasBox.replaceChildren();
    p.links.replaceChildren();
    var empty = el("div", { class: "textLayer" });
    p.text.replaceWith(empty); p.text = empty;
    p.renderedScale = 0;
    p.el.classList.remove("is-drawn");
  }

  /* ---------- navigation ---------- */
  function goTo(n) {
    n = Math.max(1, Math.min(numPages, n));
    scrollEl.scrollTo({ top: Math.max(0, pages[n - 1].el.offsetTop - PAD), behavior: reduceMotion ? "auto" : "smooth" });
    setCurrent(n);
  }
  function setCurrent(n) {
    current = n;
    pageEl.textContent = n + " / " + numPages;
    prevBtn.disabled = n <= 1;
    nextBtn.disabled = n >= numPages;
  }
  function updateCurrent() {
    var line = scrollEl.scrollTop + scrollEl.clientHeight * 0.35, found = 1;
    for (var i = 0; i < pages.length; i++) { if (pages[i].el.offsetTop <= line) { found = pages[i].num; } }
    if (found !== current || !pageEl.dataset.ready) { pageEl.dataset.ready = "1"; setCurrent(found); }
  }

  /* ---------- full screen ---------- */
  var fallbackFull = false;
  function isFull() { return document.fullscreenElement === viewer || fallbackFull; }
  function syncFull() {
    var on = isFull();
    viewer.classList.toggle("is-full", on);
    document.body.classList.toggle("lock", fallbackFull);
    fullBtn.replaceChildren(icon(on ? "exit" : "full"));
    var l = on ? L.exitFullscreen : L.fullscreen;
    fullBtn.setAttribute("aria-label", l); fullBtn.title = l;
    window.setTimeout(layout, 60);
  }
  function toggleFull() {
    if (isFull()) {
      if (document.fullscreenElement) { document.exitFullscreen(); } else { fallbackFull = false; syncFull(); }
      return;
    }
    if (viewer.requestFullscreen) { viewer.requestFullscreen().catch(function () { fallbackFull = true; syncFull(); }); }
    else { fallbackFull = true; syncFull(); }
  }

  /* ---------- wiring ---------- */
  function onSmall() { if (small.matches && mode === "custom") { mode = "width"; zoom = 1; layout(); } }
  function wire() {
    prevBtn.addEventListener("click", function () { goTo(current - 1); });
    nextBtn.addEventListener("click", function () { goTo(current + 1); });
    zoomInBtn.addEventListener("click", function () { stepZoom(1); });
    zoomOutBtn.addEventListener("click", function () { stepZoom(-1); });
    fitBtn.addEventListener("click", function () { mode = mode === "width" ? "page" : "width"; zoom = 1; layout(); });
    fullBtn.addEventListener("click", toggleFull);
    exitText.addEventListener("click", toggleFull);
    document.addEventListener("fullscreenchange", syncFull);
    small.addEventListener("change", onSmall);
    scrollEl.addEventListener("scroll", function () {
      if (scrollTick) { return; }
      scrollTick = true;
      window.requestAnimationFrame(function () { scrollTick = false; updateCurrent(); });
    }, { passive: true });
    viewer.addEventListener("keydown", function (e) {
      if (e.target.closest("a, button") && e.target !== scrollEl) { return; }
      if (e.key === "+" || e.key === "=") { e.preventDefault(); stepZoom(1); }
      else if (e.key === "-") { e.preventDefault(); stepZoom(-1); }
      else if (e.key === "0") { e.preventDefault(); mode = "width"; zoom = 1; layout(); }
      else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && scrollEl.scrollWidth <= scrollEl.clientWidth + 1) {
        e.preventDefault(); goTo(current + (e.key === "ArrowRight" ? 1 : -1));
      } else if (e.key === "Escape" && fallbackFull) { fallbackFull = false; syncFull(); }
    });
  }

  /* ---------- cleanup ---------- */
  function destroy() {
    if (destroyed) { return; }
    destroyed = true;
    [io, ro].forEach(function (o) { if (o) { o.disconnect(); } });
    pages.forEach(function (p) { if (p.task) { try { p.task.cancel(); } catch (e) { /* done */ } } try { p.proxy.cleanup(); } catch (e) { /* done */ } });
    document.removeEventListener("fullscreenchange", syncFull);
    small.removeEventListener("change", onSmall);
    if (loadingTask) { loadingTask.destroy(); }
    else if (pdf) { pdf.destroy(); }
  }
  window.addEventListener("pagehide", function (e) { if (!e.persisted) { destroy(); } });
  return { destroy: destroy };
}
