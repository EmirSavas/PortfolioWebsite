/*
  RESOURCES – CONTENT
  -------------------
  Every resource (game analysis, design document, prototype, research...) is one entry in "items" below.
  The Resources page, the footer link and (later) the homepage, project pages and Global Search all read this list,
  so adding a resource never needs a change to the page code.

  TO ADD A RESOURCE
  1. Put its files in  assets/resources/<id>/   e.g. cover.webp, deconstruction.pdf, images/...
  2. Copy the template below into "items", fill it in, and keep  status: "draft"  until it is ready.
  3. Switch it to  status: "published"  to make it public. Drafts never appear anywhere on the site.

  {
    id: "royal-match-deconstruction",          // unique and permanent: it is also the address (/resources/royal-match-deconstruction/)
    title: "Royal Match Deconstruction – Levels 1–100",
    category: "analysis",                      // one of the category ids below
    summary: "One or two sentences shown on the card.",
    publishedAt: "2026-12-06",                 // YYYY-MM-DD
    updatedAt: "",                             // optional, YYYY-MM-DD
    tags: ["Level Design", "Match-3"],
    keywords: [],                              // optional extra words for search, not shown
    coverImage: "assets/resources/royal-match-deconstruction/cover.webp",   // optional (16:9 works best)
    featured: false,                           // true = the large card at the top (only the newest featured one is used)
    status: "draft",                           // "draft" or "published"
    relatedProjectIds: [],                     // optional, project ids from content.js, e.g. ["blast-defence"]
    attachments: [                             // optional
      { label: "Full deconstruction", file: "assets/resources/royal-match-deconstruction/deconstruction.pdf", type: "pdf" }
    ],
    series: ""                                 // optional, for future collections
  }
*/
window.SITE_RESOURCES = {
  // Categories (the filter pills). Add a new one here and it appears automatically.
  categories: [
    { id: "analysis", label: "Analysis", icon: "chart" },
    { id: "design-documents", label: "Design Documents", icon: "doc" },
    { id: "prototypes", label: "Prototypes & Experiments", icon: "flask" },
    { id: "research", label: "Research", icon: "compass" }
  ],

  items: [
  ]
};
