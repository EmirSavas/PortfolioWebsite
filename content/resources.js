/*
  RESOURCES – CONTENT
  -------------------
  Every resource (game analysis, design document, prototype, research...) is one entry in "items" below.
  The Resources page, its detail pages and the footer link all read this list, so adding a resource never
  needs a change to the page code.

  TO ADD A RESOURCE
  1. Put its files in  assets/resources/<id>/   e.g. cover.webp, deconstruction.pdf, images/...
  2. Copy the template below into "items", fill it in, and keep  status: "draft"  until it is ready.
  3. Switch it to  status: "published", then run   node make_resource_pages.js
     That creates /resources/<id>/ and checks every block, link and file path (errors are listed by name).
     Drafts never appear anywhere on the site; unpublishing + running the script again removes the page.

  {
    id: "royal-match-deconstruction",          // unique and permanent: it is also the address (/resources/royal-match-deconstruction/)
    title: "Royal Match Deconstruction – Levels 1–100",
    subtitle: "",                              // optional, one line under the title
    category: "analysis",                      // one of the category ids below
    summary: "One or two sentences shown on the card and at the top of the page.",
    publishedAt: "2026-12-06",                 // YYYY-MM-DD
    updatedAt: "",                             // optional, YYYY-MM-DD
    tags: ["Level Design", "Match-3"],
    keywords: [],                              // optional extra words for search, not shown
    coverImage: "assets/resources/royal-match-deconstruction/cover.webp",   // optional (16:9 works best)
    featured: false,                           // true = the large card at the top (only the newest featured one is used)
    status: "draft",                           // "draft" or "published"
    layout: "article",                         // "article" (reading width, contents sidebar when there are 3+ headings) or "wide"
    relatedProjectIds: [],                     // optional, project ids from content.js, e.g. ["blast-defence"]
    attachments: [                             // optional: the resource's files. Blocks point at them by id.
      { id: "deck", title: "Full deconstruction", file: "assets/resources/royal-match-deconstruction/deconstruction.pdf",
        type: "pdf", description: "", size: "", downloadable: true, previewable: true }
    ],                                         // files no block shows are listed once at the bottom of the page
    blocks: [ ],                               // the page body, top to bottom (see BLOCKS)
    series: ""                                 // optional, for future collections
  }

  BLOCKS  (text may use **bold**, *italic*, `code` and [label](https://... or projects/blast-defence/); no HTML)
    { type: "paragraph", text: "..." }
    { type: "heading", text: "Early levels", level: 2 }                    // 2 or 3, feeds the contents sidebar
    { type: "list", items: ["One", { text: "Two", items: ["Nested"] }] }   // add  ordered: true  for 1. 2. 3.
    { type: "quote", text: "...", cite: "Who said it" }
    { type: "callout", tone: "info", title: "Optional", text: "..." }      // tone: info, tip, warning, insight
    { type: "divider" }
    { type: "image", src: "assets/resources/<id>/shot.webp", alt: "What it shows", caption: "", credit: "", width: "normal" }  // or "wide"
    { type: "gallery", layout: "grid", images: [{ src: "...", alt: "...", caption: "" }], caption: "" }   // layout: grid or carousel
    { type: "split", side: "left", image: { src: "...", alt: "..." }, title: "", text: ["Paragraph", "Paragraph"] }
    { type: "video", src: "assets/resources/<id>/clip.mp4", poster: "...", aspect: "16:9", caption: "", autoplay: false }
    { type: "pdf", attachmentId: "deck", caption: "" }                      // full PDF viewer, PDF must be in attachments
    { type: "files", title: "Downloads", attachments: ["deck"] }           // download cards
    { type: "table", headers: ["Level", "Moves"], rows: [["1", "20"]], caption: "" }
    { type: "link", project: "blast-defence" }   // or  resource: "<id>"   or  href: "https://...", title: "...", description: "..."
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
