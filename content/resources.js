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
    publishedAt: "2026-12-06",                 // YYYY-MM-DD, or YYYY-MM to show only the month. Resources are sorted by this date, newest first
    updatedAt: "",                             // optional, YYYY-MM-DD
    tags: ["Level Design", "Match-3"],
    keywords: [],                              // optional extra words for search, not shown
    coverImage: "assets/resources/royal-match-deconstruction/cover.webp",   // optional (16:9 works best)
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
    { type: "gallery", layout: "grid", images: [{ src: "...", alt: "...", caption: "" }], caption: "" }   // layout: grid or carousel; add  shape: "portrait"  for phone screenshots (3-4 in a row)
    { type: "split", side: "left", image: { src: "...", alt: "..." }, title: "", text: ["Paragraph", "Paragraph"] }
    { type: "video", src: "assets/resources/<id>/clip.mp4", poster: "...", aspect: "16:9", caption: "", autoplay: false }
    { type: "videos", items: [{ src: "...", poster: "...", aspect: "9:16", caption: "" }, { ... }] }   // 2 or 3 videos side by side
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
    { id: "research", label: "Research", icon: "compass" },
    { id: "creatives", label: "Store & Creatives", icon: "video" },
    { id: "liveops", label: "LiveOps & Monetization", icon: "chart" }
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
      coverImage: "assets/resources/blast-defence-concept/cover-2.webp",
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
    },
    {
      id: "blast-defence-gdd",
      title: "Blast Defence — Game Design Document",
      subtitle: "Game Design & Documentation",
      category: "design-documents",
      summary: "How the Blast Defence idea became a clear set of rules, so the whole team could picture the same game before kickoff.",
      publishedAt: "2026-06",
      updatedAt: "",
      tags: ["Game Design", "GDD", "Hybrid-casual", "AI Tools"],
      keywords: ["Game Design Document", "Kickoff", "Dock", "Shooter", "Tank Enemies", "Hidden Shooters", "Linked Shooters", "Turkish"],
      coverImage: "assets/resources/blast-defence-gdd/cover-2.webp",
      status: "published",
      layout: "article",
      relatedProjectIds: ["blast-defence"],
      attachments: [
        { id: "gdd", title: "Game Design Document · Version 1", file: "assets/resources/blast-defence-gdd/blast-defence-gdd-v1.pdf",
          type: "pdf", description: "In Turkish", size: "", downloadable: true, previewable: true }
      ],
      blocks: [
        { type: "paragraph", text: "After the initial concept, Blast Defence moved into a more detailed design phase. The Game Idea document introduced the concept. This one had to explain the game itself: how it is played, what it includes, and what makes it challenging." },
        { type: "paragraph", text: "I created it to show the whole team the game I had in mind as clearly as possible, and to start the project's kickoff." },
        { type: "link", resource: "blast-defence-concept" },

        { type: "heading", text: "01 — How the Game Works", level: 2 },
        { type: "paragraph", text: "The player defends against waves of colored stickman enemies by choosing which shooters to bring into play. The GDD turned that idea into clear rules:" },
        { type: "list", items: [
          "**Shooters:** They fire automatically, but only at enemies of their own color. Their ammunition is limited and they disappear when it runs out, so every shooter is a resource.",
          "**Pull & deck:** Shooters wait in lines, and only the one at the front of each line can be selected. To reach a shooter further back, the player has to use the ones in front of it first.",
          "**Dock:** Selected shooters go into a dock with five slots. When the dock is full, no new shooter can be taken.",
          "**Enemies:** They arrive in waves and keep moving toward the player. If they reach the defence line, the level is lost."
        ] },
        { type: "paragraph", text: "The difficulty comes from the limited dock and the fixed order working together. The player has to answer the enemies on screen while planning for the next wave. Later levels add more colors, denser waves, and special enemy types." },
        { type: "heading", text: "Obstacles", level: 3 },
        { type: "list", items: [
          "**Tank Enemies:** They need several hits, and a number on them shows how many.",
          "**Hidden Shooters:** Their color stays hidden behind a question mark until they reach the front of the line, so the player has to take a risk.",
          "**Linked Shooters:** Two shooters are tied together. They can only be selected when both are at the front and the dock has enough empty slots."
        ] },

        { type: "heading", text: "02 — The Document", level: 2 },
        { type: "paragraph", text: "Because this document was more detailed than the first one, the team asked me to write it in Turkish. The original is below, and the section above covers its main points in English." },
        { type: "pdf", attachmentId: "gdd", caption: "" },

        { type: "heading", text: "03 — Design Approach", level: 2 },
        { type: "paragraph", text: "I drew basic sketches myself to explain specific mechanics, and used AI tools to turn ideas into visuals that show how the game could look. Screenshots from existing games are included as references." },
        { type: "paragraph", text: "One of the most valuable parts of the document was the conversation it opened. With the rules written down, we could go beyond the idea and discuss the more technical side of the game as a team." },

        { type: "heading", text: "04 — Outcome", level: 2 },
        { type: "paragraph", text: "The GDD gave the team one shared picture of Blast Defence and became the starting point for the project's kickoff." }
      ],
      series: ""
    },
    {
      id: "blast-defence-store-video",
      title: "Blast Defence — Store Gameplay Video",
      subtitle: "Product Analysis & Creative Direction",
      category: "creatives",
      summary: "The store page was not showing the game well enough, so I planned and edited a 30-second gameplay video for it.",
      publishedAt: "2026-07",
      updatedAt: "",
      tags: ["Store Page", "Product Analysis", "Video Editing"],
      keywords: ["App Store", "Google Play", "Gameplay Video", "ASO", "Tank Enemies", "Hidden Shooters", "Linked Shooters", "Frozen Shooters"],
      coverImage: "assets/resources/blast-defence-store-video/cover.webp",
      status: "published",
      layout: "article",
      relatedProjectIds: ["blast-defence"],
      attachments: [],
      blocks: [
        { type: "paragraph", text: "By this point, Blast Defence was no longer a document or a prototype. It was not the final version yet, but it was a much more developed game, and its store page was not showing that." },

        { type: "heading", text: "01 — Why a Video?", level: 2 },
        { type: "paragraph", text: "While analyzing the store data, I saw that the page was not turning enough of its visitors into players. Blast Defence is easier to understand when you see it moving: you pick a shooter, it fires at its own color, and the next choice is already waiting. I decided the page needed a gameplay video and had one added." },

        { type: "heading", text: "02 — The Video", level: 2 },
        { type: "paragraph", text: "The video is entirely my work, from the idea and the structure to the final edit. It shows three different levels in 30 seconds." },
        { type: "video", src: "assets/resources/blast-defence-store-video/store-video.mp4", poster: "assets/resources/blast-defence-store-video/store-video-poster.webp", aspect: "6:13", caption: "Blast Defence store gameplay video, 30 seconds.", autoplay: false },
        { type: "list", items: [
          "**Level 29:** Opens directly with gameplay, so the color matching is clear from the first seconds.",
          "**Level 30, Super Hard:** Raises the tension with a harder board and Tank Enemies.",
          "**Level 25, Hard:** Clears the enemies one color after another, then closes with the logo, the game icon, and a Play button."
        ] },

        { type: "heading", text: "03 — From Document to Game", level: 2 },
        { type: "paragraph", text: "The Tank Enemies, Hidden Shooters, and Linked Shooters described in the Game Design Document can all be seen in the video, now working in the real game." },
        { type: "link", resource: "blast-defence-gdd" },

        { type: "heading", text: "04 — Outcome", level: 2 },
        { type: "paragraph", text: "The video had a positive effect on the store page. I followed the results in the data, but the numbers are confidential, so I cannot share them here." }
      ],
      series: ""
    },
    {
      id: "blast-defence-boss-fight",
      title: "Blast Defence — Boss Fight",
      subtitle: "Game Design & Feature Development",
      category: "design-documents",
      summary: "How I designed a boss level for Blast Defence, from the first concept boards to the version in the game, and an AI-made ad idea built around it.",
      publishedAt: "2026-08",
      updatedAt: "",
      tags: ["Game Design", "Boss Fight", "AI Tools", "Ad Concept"],
      keywords: ["Crystal Golem", "Boss Level", "Phases", "Feature Design", "Ad Creative", "Marketing", "Concept Art"],
      coverImage: "assets/resources/blast-defence-boss-fight/cover.webp",
      status: "published",
      layout: "article",
      relatedProjectIds: ["blast-defence"],
      attachments: [],
      blocks: [
        { type: "paragraph", text: "I introduced boss fights to Blast Defence as special levels that players meet from time to time. The goal was to break the usual rhythm with one big enemy, while keeping the rule players already know: match the color." },

        { type: "heading", text: "01 — The Design", level: 2 },
        { type: "paragraph", text: "The boss is a stone golem with a glowing core in its chest. I planned the fight around a few simple rules:" },
        { type: "list", items: [
          "**One active core:** Only shooters of the same color can damage it.",
          "**Phases:** Each core is one segment of the boss's health bar. When a core breaks, the boss jumps back and returns with a new color.",
          "**Attacks:** The boss sends colored enemies and crystals toward the dock, so the player has to defend and attack at the same time.",
          "**Pressure:** The boss moves closer with each phase. If it reaches the dock, the level is lost."
        ] },
        { type: "heading", text: "From First Idea to Final Direction", level: 3 },
        { type: "paragraph", text: "I used AI tools to turn these rules into concept boards. The first board explains the full flow of the fight, with a detailed, moss-covered golem." },
        { type: "image", src: "assets/resources/blast-defence-boss-fight/concept-1.webp", alt: "First Boss Fight concept board: main concept, six-step phase flow, boss attacks, approach mechanic and visual references", caption: "First concept board. Select it to read the details.", credit: "", width: "normal" },
        { type: "paragraph", text: "The second board simplifies the idea. The golem became bolder and easier to read on a small screen, closer to the game's own visual style, and its core turned into a crystal." },
        { type: "image", src: "assets/resources/blast-defence-boss-fight/concept-2.webp", alt: "Second Boss Fight concept board: Crystal Golem, phases, attacks, core damage, health bar and boss distance", caption: "Second concept board: the Crystal Golem.", credit: "", width: "normal" },

        { type: "heading", text: "02 — In the Game", level: 2 },
        { type: "split", side: "right", image: { src: "assets/resources/blast-defence-boss-fight/in-game.webp", alt: "Boss Fight level in Blast Defence: stone golem with a purple core, colored enemies, a green crystal and shooters in the dock" }, title: "", text: [
          "The feature was then developed and added to the game. The main ideas of the design are easy to recognize: the golem, its colored core, the segmented health bar, and the crystals falling between the enemies.",
          "Numbers on the core and the crystals show how many hits are left, just like on the Tank Enemies. The boss level also works together with the game's other obstacles, such as caged and locked shooters."
        ] },

        { type: "heading", text: "03 — An Ad Idea Made with AI", level: 2 },
        { type: "paragraph", text: "A giant boss is also a strong moment for an ad. To show how the feature could be used in marketing, I made a 10-second reference video with AI. It starts with a small wave, the crowd grows, and then the boss walks in." },
        { type: "video", src: "assets/resources/blast-defence-boss-fight/ad-reference.mp4", poster: "assets/resources/blast-defence-boss-fight/ad-reference-poster.webp", aspect: "9:16", caption: "AI-generated ad reference. It is not real gameplay.", autoplay: false },

        { type: "heading", text: "04 — Outcome", level: 2 },
        { type: "paragraph", text: "The Boss Fight went from an idea to a playable part of Blast Defence. The concept boards made the rules clear before development, and the video gave a quick picture of how the feature could be advertised." }
      ],
      series: ""
    },
    {
      id: "blast-defence-marketing",
      title: "Blast Defence — Marketing Creatives",
      subtitle: "Creative Strategy & AI Production",
      category: "creatives",
      summary: "How I made ads for Blast Defence: AI-made videos, and an AI idea that we rebuilt with real gameplay by changing the game for the ad.",
      publishedAt: "2026-08",
      updatedAt: "",
      tags: ["Marketing", "AI Tools", "Ad Creatives", "Creative Direction"],
      keywords: ["Satisfaction", "Satisfying", "User Acquisition", "UA", "Video Ads", "Generative AI", "Gameplay Ads", "Frustration", "Fail Ads"],
      coverImage: "assets/resources/blast-defence-marketing/cover.webp",
      status: "published",
      layout: "article",
      relatedProjectIds: ["blast-defence"],
      attachments: [],
      blocks: [
        { type: "paragraph", text: "For Blast Defence, I also worked on the ads. I looked for ideas in two ways: making videos with AI, and building ads around the real game. In the best case, the two came together: an idea started as an AI video and ended as real gameplay." },

        { type: "heading", text: "01 — Ads Made with AI", level: 2 },
        { type: "paragraph", text: "AI let me show the game from angles it does not have. The camera follows the ball out of the shooter, the enemies break into pieces, and the Tank Enemy fills the screen. Both videos are 15 seconds long and close with the game's logo and the store buttons." },
        { type: "videos", items: [
          { src: "assets/resources/blast-defence-marketing/ai-ad.mp4", poster: "assets/resources/blast-defence-marketing/ai-ad-poster.webp", aspect: "9:16", caption: "**Fully AI:** every scene is generated." },
          { src: "assets/resources/blast-defence-marketing/hybrid-ad.mp4", poster: "assets/resources/blast-defence-marketing/hybrid-ad-poster.webp", aspect: "9:16", caption: "**AI and gameplay:** an AI opening, then a real level from the game." }
        ] },

        { type: "heading", text: "02 — From an AI Idea to Real Gameplay", level: 2 },
        { type: "paragraph", text: "The second direction was satisfaction: ads that are simply enjoyable to watch. I first made a short AI reference to show the feeling I wanted. Tight, colorful rows of enemies walk in and get cleared line by line." },
        { type: "video", src: "assets/resources/blast-defence-marketing/satisfaction-reference.mp4", poster: "assets/resources/blast-defence-marketing/satisfaction-reference-poster.webp", aspect: "9:16", caption: "The AI reference. It is not real gameplay.", autoplay: false },

        { type: "heading", text: "Changing the Game for the Ad", level: 3 },
        { type: "paragraph", text: "A normal level could not create this feeling, so I had special versions of the game prepared for these videos:" },
        { type: "list", items: [
          "**More ammunition:** Each shooter starts with 100 shots, instead of the few shots it has in a normal level.",
          "**A full dock:** Five shooters in five colors fire at the same time.",
          "**Crowded waves:** Enemies arrive in tight rows, so the screen is always full of color."
        ] },

        { type: "heading", text: "The Result", level: 3 },
        { type: "paragraph", text: "Both videos below were recorded in the real game. The first one stays close to the reference. The second one takes the idea further, with Tank Enemies and bosses that keep getting bigger until one of them reaches the dock. It ends with a failed level on purpose. This small frustration makes viewers feel they could do better, and want to try it themselves." },
        { type: "videos", items: [
          { src: "assets/resources/blast-defence-marketing/satisfaction-ad-1.mp4", poster: "assets/resources/blast-defence-marketing/satisfaction-ad-1-poster.webp", aspect: "9:16", caption: "**Color rows:** the reference, rebuilt in the game." },
          { src: "assets/resources/blast-defence-marketing/satisfaction-ad-2.mp4", poster: "assets/resources/blast-defence-marketing/satisfaction-ad-2-poster.webp", aspect: "9:16", caption: "**Growing bosses:** a later version, with a planned fail at the end." }
        ] },

        { type: "heading", text: "03 — Outcome", level: 2 },
        { type: "paragraph", text: "The finished videos were published as real ads for Blast Defence. The work also gave me a simple way of working: try an idea quickly with AI, then bring the strong ones into the game." },
        { type: "link", resource: "blast-defence-boss-fight" }
      ],
      series: ""
    },
    {
      id: "blast-defence-liveops",
      title: "Blast Defence — LiveOps & New Content",
      subtitle: "LiveOps Design & Content Planning",
      category: "liveops",
      summary: "How I planned and designed the next steps of Blast Defence: new map themes, power-ups, a season pass, a store and an animated main menu.",
      publishedAt: "2026-09",
      updatedAt: "",
      tags: ["LiveOps", "Monetization", "Game Design", "Product Management"],
      keywords: ["Power-Up", "Booster", "Blast Pass", "Battle Pass", "Season Pass", "Store", "Shop", "IAP", "Limited Time Offer", "Main Menu", "Diorama", "Gecko Out", "Map Themes", "Leaderboard", "Rate Us", "Minigun", "Magnet", "Freeze", "Barrier"],
      coverImage: "assets/resources/blast-defence-liveops/cover.webp",
      status: "published",
      layout: "article",
      relatedProjectIds: ["blast-defence"],
      attachments: [],
      blocks: [
        { type: "paragraph", text: "After Blast Defence reached good results in its metrics, we decided to keep growing the game with LiveOps and new content. I used the game's analytics reports to decide what to add next. All of the designs below are mine, and my team at the time built them." },

        { type: "heading", text: "01 — New Map Themes", level: 2 },
        { type: "paragraph", text: "At first, every level had the same blue look, so moving forward did not feel like going somewhere new. We added different map themes. The rules stay the same, but the colors and the world around the board change." },
        { type: "gallery", layout: "grid", shape: "portrait", images: [
          { src: "assets/resources/blast-defence-liveops/map-original.webp", alt: "Blast Defence level with the original plain blue map", caption: "**Before:** the original look" },
          { src: "assets/resources/blast-defence-liveops/map-desert.webp", alt: "Blast Defence level on the desert map with cacti and bones", caption: "Desert" },
          { src: "assets/resources/blast-defence-liveops/map-snow.webp", alt: "Blast Defence level on the snow map with pine trees and a snowman", caption: "Snow" },
          { src: "assets/resources/blast-defence-liveops/map-grass.webp", alt: "Blast Defence level on the grass map with rocks and plants", caption: "Grassland" }
        ], caption: "" },

        { type: "heading", text: "02 — Power-Ups", level: 2 },
        { type: "paragraph", text: "Power-ups give players a way out when a level gets difficult. They are always visible next to the board. When one runs out, its number turns into a plus button, so the player can get more at the moment they need it. This made them the base of the game's monetization." },
        { type: "image", src: "assets/resources/blast-defence-liveops/power-ups.webp", alt: "The five power-ups of Blast Defence: extra dock slot, barrier, magnet, freeze and minigun", caption: "From left to right: extra dock slot, barrier, magnet, freeze and minigun. The minigun makes the shooters in the dock fire faster for a short time. Here it has run out, so it shows the plus button.", credit: "", width: "normal" },

        { type: "heading", text: "03 — Pass, Store and Offers", level: 2 },
        { type: "paragraph", text: "Next, we built the systems around the levels. Each one has its own job:" },
        { type: "list", items: [
          "**Blast Pass:** A season with daily rewards. The free side gives a reason to come back every day, and the premium side shows what the player could get in addition.",
          "**Store:** One place for all bundles, such as coins with unlimited lives, or a set of every power-up.",
          "**Limited Time Offer:** A small bundle with a countdown, shown on the main menu."
        ] },
        { type: "gallery", layout: "grid", shape: "portrait", images: [
          { src: "assets/resources/blast-defence-liveops/blast-pass.webp", alt: "Blast Pass screen with free and premium daily rewards", caption: "Blast Pass" },
          { src: "assets/resources/blast-defence-liveops/store.webp", alt: "Store screen with two starter bundles on market stalls", caption: "Store" },
          { src: "assets/resources/blast-defence-liveops/limited-offer.webp", alt: "Limited Time Offer pop-up with unlimited lives and coins", caption: "Limited Time Offer" }
        ], caption: "Screens from a test build. The prices are not the real ones." },
        { type: "paragraph", text: "These are only some examples. We also added leaderboards, a share button, a Rate Us window and other small features." },

        { type: "heading", text: "04 — An Animated Main Menu", level: 2 },
        { type: "split", side: "right", image: { src: "assets/resources/blast-defence-liveops/main-menu.webp", alt: "Blast Defence main menu with an animated diorama: three shooters firing at small enemies on a stepped platform" }, title: "", text: [
          "I did not want the main menu to be only a screen with a Play button. Inspired by *Gecko Out*, I designed a small animated diorama in the middle of it.",
          "Shooters stand on the upper step and fire at the enemies below, so the menu explains the game without any text. It is also a small spoiler for the next level: it shows the colors, the enemy types and how many columns of shooters the player will get."
        ] },

        { type: "heading", text: "05 — Outcome", level: 2 },
        { type: "paragraph", text: "Blast Defence grew from a set of levels into a game with its own world, economy and daily rhythm. For me, the most important part was the order of the work: first look at the data, then decide what to build." },
        { type: "link", resource: "blast-defence-boss-fight" }
      ],
      series: ""
    }
  ]
};
