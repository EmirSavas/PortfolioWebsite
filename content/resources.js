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
    publishedAt: "2026-12-06",                 // YYYY-MM-DD, or YYYY-MM to show only the month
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
    {
      id: "blast-defence-concept",
      title: "Blast Defence — From Game Idea to Prototype",
      subtitle: "Game Concept & Early Prototyping",
      category: "prototypes",
      summary: "Blast Defence is a hybrid-casual puzzle game concept built around combining shooter action with pull-based maze puzzle gameplay.",
      publishedAt: "2026-05",
      updatedAt: "",
      tags: ["Game Concept", "Prototyping", "Hybrid-casual", "AI Tools"],
      keywords: ["Game Idea", "Puzzle", "Shooter", "Color matching", "Stickman", "Claude", "Playable prototype"],
      coverImage: "assets/resources/blast-defence-concept/cover.webp",
      featured: true,
      status: "published",
      layout: "article",
      relatedProjectIds: ["blast-defence"],
      attachments: [
        { id: "game-idea", title: "Game Idea Presentation · Version 1", file: "assets/resources/blast-defence-concept/blast-defence-game-idea-v1.pdf",
          type: "pdf", description: "", size: "", downloadable: true, previewable: true }
      ],
      blocks: [
        { type: "paragraph", text: "The core shooter mechanic was inspired by *This is Blast!*, while the overall gameplay structure followed the pull-based maze puzzle approach commonly seen in hybrid-casual games. For the visual direction, I explored the idea of using large crowds of stickman characters, taking inspiration from *Count Masters*." },
        { type: "paragraph", text: "One of the key design decisions was the time-pressure system. Instead of relying on a traditional countdown timer, the sense of urgency was created through the movement speed of incoming enemies. Their advance became the player's timer, making every decision a race against the approaching threat." },
        { type: "paragraph", text: "This initial phase focused on defining the concept, establishing its main design pillars, and building an early playable prototype." },

        { type: "heading", text: "01 — Game Idea", level: 2 },
        { type: "paragraph", text: "The initial Game Idea document established the foundation of Blast Defence, defining its central gameplay concept and the mechanics that would shape the experience. I prepared it for an ideation meeting, where it was presented alongside other game concepts." },
        { type: "paragraph", text: "The concept combines a pull-based ammunition system with color-matching combat. Players extract shooters from a limited-capacity deck, choosing the right colors to counter incoming enemy waves. Since each decision affects the available space and remaining options, ammunition selection becomes an essential part of the gameplay challenge." },
        { type: "paragraph", text: "The document also outlines the key inspirations behind the concept and establishes the direction for the first prototype." },
        { type: "pdf", attachmentId: "game-idea", caption: "" },

        { type: "heading", text: "02 — AI-Assisted Prototype", level: 2 },
        { type: "paragraph", text: "With the core idea defined, the next step was to see how the proposed mechanics would translate into an actual gameplay experience." },
        { type: "paragraph", text: "I built a playable prototype with Claude to explore the interaction between the ammunition deck, shooter selection, color matching, and incoming enemy waves." },
        { type: "paragraph", text: "The video below is a recording of that prototype being played. I kept it quick on purpose: the goal was to bring something to the meeting that people could try for themselves, so they could feel the game instead of only reading about it." },
        { type: "video", src: "assets/resources/blast-defence-concept/prototype.mp4", poster: "assets/resources/blast-defence-concept/prototype-poster.webp", aspect: "9:16", caption: "Gameplay recording of the playable prototype, built with Claude", autoplay: false },

        { type: "heading", text: "03 — Outcome", level: 2 },
        { type: "paragraph", text: "The document and the prototype were made for one moment: presenting the idea to the managers who would decide which concepts moved forward. The document explained the idea, and the prototype let them experience it." },
        { type: "paragraph", text: "What I wanted to see was a hybrid-casual puzzle game with a tower defence concept, and the prototype showed the game the way I had imagined it." },
        { type: "paragraph", text: "The biggest challenge was pacing. When the game was too slow, players got bored. When it was too fast, they struggled. Since the enemies' speed is also the player's timer, finding the right balance took time." },
        { type: "paragraph", text: "The core structure changed very little during development. The game grew on top of this foundation, starting with the more detailed Game Design Document developed in the following phase." }
      ],
      series: ""
    }
  ]
};
