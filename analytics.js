/* Privacy-friendly analytics (Umami, no cookies). Does nothing until a Website ID is set in content.js. */
(function () {
  "use strict";
  var A = (window.SITE && window.SITE.analytics) || {};
  var ID = A.umamiWebsiteId;
  if (!ID) { return; }

  /* Your own visits: open emirsavas.dev/?notrack=1 once on each of your browsers/phones and they stop being counted
     (?notrack=0 turns it back on). Umami itself reads the "umami.disabled" flag. */
  try {
    var nt = new URLSearchParams(location.search).get("notrack");
    if (nt === "1") { localStorage.setItem("umami.disabled", "1"); }
    else if (nt === "0") { localStorage.removeItem("umami.disabled"); }
  } catch (e) { /* storage blocked: ignore */ }

  /* Bots and automated browsers (link previews, crawlers, uptime/security scanners) are dropped before anything is sent */
  var ua = navigator.userAgent || "";
  var isBot = navigator.webdriver === true ||
    /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|python|curl|wget|phantom|puppeteer|playwright|selenium/i.test(ua) ||
    (screen.width === 800 && screen.height === 600);
  // Search queries stay private: the /search/?q=... address is sent without the query (also as a referrer)
  function stripSearch(u) { return typeof u === "string" ? u.replace(/(\/search\/?)\?[^#]*/, "$1") : u; }
  window.__umamiBeforeSend = function (type, payload) {
    if (isBot) { return null; }
    if (payload) { payload.url = stripSearch(payload.url); payload.referrer = stripSearch(payload.referrer); }
    return payload;
  };

  var queue = [];
  function send(name, data) {
    try {
      if (window.umami && typeof window.umami.track === "function") { window.umami.track(name, data || {}); }
      else { queue.push([name, data]); }
    } catch (e) { /* analytics must never break the page */ }
  }

  var s = document.createElement("script");
  s.defer = true;
  s.src = A.scriptUrl || "https://cloud.umami.is/script.js";
  s.setAttribute("data-website-id", ID);
  if (A.domains) { s.setAttribute("data-domains", A.domains); }   // ignores localhost, github.io previews, etc.
  s.setAttribute("data-exclude-hash", "true");                     // "/#projects" and "/" are the same page, not two
  s.setAttribute("data-do-not-track", "true");                     // respects the browser's Do Not Track setting
  s.setAttribute("data-before-send", "__umamiBeforeSend");         // bot filter above
  s.onload = function () { queue.splice(0).forEach(function (q) { send(q[0], q[1]); }); };
  // Chrome sometimes loads a page in secret while the address is still being typed ("prerendering").
  // Nothing is counted until the page is really opened, so a visit in Umami is always a page somebody opened.
  if (document.prerendering) {
    document.addEventListener("prerenderingchange", function () { document.head.appendChild(s); }, { once: true });
  } else { document.head.appendChild(s); }

  var path = location.pathname;
  var m = path.match(/projects\/([^/]+)/);
  var project = m ? m[1] : null;
  if (project === "ember-born") { project = "emberborn"; }          // old address, same game
  var page = project || "home";

  /* Where visitors came from: ?ref=company-name on a link you send is recorded as an event */
  try {
    var ref = new URLSearchParams(location.search).get("ref");
    if (ref) { send("campaign_visit", { ref: ref.slice(0, 60) }); }
  } catch (e) { /* ignore */ }

  var movingOn = false;

  /* Clicks. One delegated listener covers buttons that are built by script after load. */
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("a, button") : null;
    if (!t) { return; }
    var href = t.getAttribute("href") || "";
    if (t.tagName === "A" && t.host === location.host && t.target !== "_blank" && t.pathname !== location.pathname) { movingOn = true; } // another page of this site: not a quick exit
    var label = (t.getAttribute("aria-label") || t.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);

    if (t.matches(".hero .btn-primary")) { return send("cta_view_projects"); }
    if (t.matches(".hero .btn")) { return send("cta_view_cv"); }
    if (t.closest("#nav")) { return send("nav_click", { to: href }); }
    if (t.matches(".pbanner")) { return send("project_open", { project: (href.match(/projects\/([^/]+)/) || [])[1] || href }); }
    if (t.matches(".cv-download, .v-btn-dl")) { return send("cv_download"); }
    if (t.matches(".v-btn, .v-exit")) { return send("cv_viewer_action", { action: label }); }
    if (t.id === "ct-mail-link") { return send("contact_email_click"); }
    if (t.id === "ct-copy") { return send("contact_email_copy"); }
    if (t.id === "ct-in") { return send("contact_linkedin_click"); }
    if (t.matches(".back")) { return send("project_back", { project: project }); }
    if (t.matches(".pgal-card")) { return send("project_gallery_open", { project: project }); }
    if (t.matches(".pvid-full")) { return send("project_video_fullscreen", { project: project }); }
    if (t.matches(".pvid-mute") && t.getAttribute("aria-pressed") === "true") { return send("project_video_unmute", { project: project }); }
    if (t.matches(".pvid-play")) { return send("project_video_play", { project: project }); }
    if (t.matches(".store-badge") || t.closest(".plinks")) { return send("project_link_click", { project: project, link: label }); }
    if (t.target === "_blank" && /^https?:/.test(href)) { return send("outbound_click", { to: href.replace(/^https?:\/\//, "").slice(0, 80) }); }
  }, true);

  /* Which sections were actually looked at (once per visit each) */
  if ("IntersectionObserver" in window && !project) {
    var seen = {}, timers = {};
    // a section counts as "looked at" once it covers the middle of the screen for ~1.2 s, so scrolling past it does not count.
    // (a plain "40% visible" rule never fired for sections taller than the screen, like Experience)
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var id = e.target.id;
        if (e.isIntersecting && !seen[id]) {
          timers[id] = setTimeout(function () { seen[id] = 1; send("section_view", { section: id }); }, 1200);
        } else if (!e.isIntersecting && timers[id]) { clearTimeout(timers[id]); timers[id] = 0; }
      });
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    ["top", "about", "projects", "experience", "cv", "contact"].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) { io.observe(n); }
    });
  }

  /* How far down the page, and how long they stayed */
  var maxDepth = 0, marks = [25, 50, 75, 100], sent = {};
  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (h <= 0) { return; }
    var p = Math.min(100, Math.round(window.scrollY / h * 100));
    if (p > maxDepth) { maxDepth = p; }
    // page_depth combines both, so Umami's Properties view can show "blast-defence 75%" etc. directly
    marks.forEach(function (m) { if (p >= m && !sent[m]) { sent[m] = 1; send("scroll_depth", { depth: m, page: page, page_depth: page + " " + m + "%" }); } });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Time on page as milestones (like scroll depth): "reached 3s", "reached 10s"...
     Each one is sent once per page view, while the visitor is still on the page, so nothing is lost when they leave
     and nobody is counted twice. Only time with the tab actually visible counts. */
  var MILESTONES = [[3, "3s"], [10, "10s"], [30, "30s"], [60, "1min"], [180, "3min"], [300, "5min"]];
  var visible = 0, since = document.visibilityState === "visible" ? Date.now() : 0, next = 0, tick = 0;
  function check() {
    var ms = visible + (since ? Date.now() - since : 0);
    while (next < MILESTONES.length && ms >= MILESTONES[next][0] * 1000) {
      var label = MILESTONES[next][1];
      send("time_on_page", { page: page, time: label, page_time: page + " " + label });
      next++;
    }
    if (next >= MILESTONES.length) { clearInterval(tick); }
  }
  tick = setInterval(function () { if (since) { check(); } }, 1000);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") { if (since) { visible += Date.now() - since; since = 0; } }
    else if (!since) { since = Date.now(); }
    if (since && inBackground) { inBackground = false; send("background_tab_seen", { page: page }); }
  });

  /* Very short or empty visits, explained:
     - opened_in_background: the page was opened in a tab nobody was looking at (background_tab_seen follows if they switch to it)
     - quick_exit: they left the site in under 10 seconds. Says how many seconds the page was on screen and how far down they got */
  var inBackground = document.visibilityState === "hidden" && !document.prerendering;
  if (inBackground) { send("opened_in_background", { page: page }); }
  var exitSent = false;
  window.addEventListener("pagehide", function () {
    var ms = visible + (since ? Date.now() - since : 0);
    if (exitSent || movingOn || ms >= 10000) { return; }
    exitSent = true;
    var sec = Math.round(ms / 1000);
    send("quick_exit", { page: page, seconds: sec, depth: maxDepth, page_seconds: page + " " + sec + "s" });
  });
})();
