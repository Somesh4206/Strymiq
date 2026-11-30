/**
 * scripts/seed-universe.ts — seed the Universe Map with a curated,
 * human-reviewed story universe.
 *
 * Currently seeds the Marvel Cinematic Universe graph centred on
 * "Avengers: Doomsday": 22 titles across storyline clusters, 14 recurring
 * characters, ~40 typed connections (with confidence + spoiler levels) and
 * a curated watch roadmap for the Doomsday focus.
 *
 * All relationship data is editorial: every connection carries a
 * confidence level so the graph never presents a fan theory as fact.
 * Series posters + TVMaze deep-links are enriched lazily server-side
 * (see src/lib/universe/tvmaze-enrich.ts) — the seed stays offline-safe.
 *
 * Run: bun run seed:universe
 */

import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const UNIVERSE_SLUG = "mcu";
const FOCUS_SLUG = "avengers-doomsday";

type Kind = "MOVIE" | "SERIES";
type Status = "RELEASED" | "UPCOMING" | "IN_DEVELOPMENT";

interface SeedMedia {
  slug: string;
  title: string;
  kind: Kind;
  year?: number;
  endYear?: number;
  overview: string;
  cluster: string;
  accent: string;
  releaseOrder?: number;
  tvSearchQuery?: string;
  status?: Status;
}

interface SeedCharacter {
  slug: string;
  name: string;
  subtitle: string;
  colorKey: string;
  appearances: Array<{ media: string; role: "MAIN" | "RECURRING" | "CAMEO" }>;
}

interface SeedConnection {
  from: string;
  to: string;
  type: string;
  label: string;
  explanation: string;
  confidence?: "CONFIRMED" | "LIKELY" | "UNVERIFIED";
  spoilerLevel?: "NONE" | "MILD" | "MAJOR";
  evidenceUrl?: string;
}

interface SeedRoadmapItem {
  media: string;
  priority: "ESSENTIAL" | "RECOMMENDED" | "OPTIONAL";
  reason: string;
}

const MEDIA: SeedMedia[] = [
  // -- Focus ---------------------------------------------------------------
  {
    slug: "avengers-doomsday",
    title: "Avengers: Doomsday",
    kind: "MOVIE",
    year: 2026,
    overview:
      "The Avengers, the Thunderbolts, the Fantastic Four, the X-Men and the Wakandans converge against Doctor Doom in the MCU's next ensemble crossover.",
    cluster: "core",
    accent: "violet",
    status: "UPCOMING",
  },

  // -- Multiverse saga -----------------------------------------------------
  {
    slug: "loki-s1",
    title: "Loki — Season 1",
    kind: "SERIES",
    year: 2021,
    overview:
      "An alternate Loki is arrested by the Time Variance Authority and uncovers the machinery that guards the Sacred Timeline.",
    cluster: "multiverse",
    accent: "emerald",
    releaseOrder: 1,
    tvSearchQuery: "Loki",
  },
  {
    slug: "loki-s2",
    title: "Loki — Season 2",
    kind: "SERIES",
    year: 2023,
    overview:
      "Loki races to save the TVA and ends the season holding the multiverse together as the God of Stories.",
    cluster: "multiverse",
    accent: "emerald",
    releaseOrder: 2,
    tvSearchQuery: "Loki",
  },
  {
    slug: "doctor-strange-mom",
    title: "Doctor Strange in the Multiverse of Madness",
    kind: "MOVIE",
    year: 2022,
    overview:
      "America Chavez's multiverse-hopping power puts every universe at risk and introduces incursions to the MCU.",
    cluster: "multiverse",
    accent: "rose",
  },
  {
    slug: "avengers-endgame",
    title: "Avengers: Endgame",
    kind: "MOVIE",
    year: 2019,
    overview:
      "The surviving Avengers undo the Snap in a time-heist across their own history — the saga's emotional finale.",
    cluster: "multiverse",
    accent: "violet",
  },
  {
    slug: "avengers-infinity-war",
    title: "Avengers: Infinity War",
    kind: "MOVIE",
    year: 2018,
    overview:
      "Thanos gathers the Infinity Stones and snaps half of all life away — the cliffhanger Endgame resolves.",
    cluster: "multiverse",
    accent: "violet",
  },
  {
    slug: "spider-man-nwh",
    title: "Spider-Man: No Way Home",
    kind: "MOVIE",
    year: 2021,
    overview:
      "A botched memory spell cracks the multiverse open and pulls visitors from other universes into the MCU.",
    cluster: "multiverse",
    accent: "rose",
  },
  {
    slug: "doctor-strange",
    title: "Doctor Strange",
    kind: "MOVIE",
    year: 2016,
    overview:
      "A surgeon's journey into the mystic arts introduces the multiverse concept to the MCU for the first time.",
    cluster: "multiverse",
    accent: "rose",
  },

  // -- New Avengers / Thunderbolts -----------------------------------------
  {
    slug: "thunderbolts",
    title: "Thunderbolts*",
    kind: "MOVIE",
    year: 2025,
    overview:
      "Yelena, Bucky, Red Guardian, Ghost and U.S. Agent are thrown together and emerge as the New Avengers.",
    cluster: "new-avengers",
    accent: "amber",
  },
  {
    slug: "captain-america-brave-new-world",
    title: "Captain America: Brave New World",
    kind: "MOVIE",
    year: 2025,
    overview:
      "Sam Wilson's first big-screen outing as Captain America, carrying the wing and the shield into a global crisis.",
    cluster: "new-avengers",
    accent: "amber",
  },
  {
    slug: "falcon-winter-soldier",
    title: "The Falcon and the Winter Soldier",
    kind: "SERIES",
    year: 2021,
    overview:
      "Sam Wilson decides whether to take up the Captain America mantle while Bucky makes peace with his past.",
    cluster: "new-avengers",
    accent: "amber",
    tvSearchQuery: "The Falcon and the Winter Soldier",
  },
  {
    slug: "civil-war",
    title: "Captain America: Civil War",
    kind: "MOVIE",
    year: 2016,
    overview:
      "The Avengers fracture over the Sokovia Accords — and introduce both Black Panther and Spider-Man.",
    cluster: "new-avengers",
    accent: "amber",
  },

  // -- Fantastic Four -------------------------------------------------------
  {
    slug: "fantastic-four-first-steps",
    title: "The Fantastic Four: First Steps",
    kind: "MOVIE",
    year: 2025,
    overview:
      "Marvel's First Family arrives in the MCU, facing Galactus in a retro-futuristic 1960s setting.",
    cluster: "fantastic-four",
    accent: "teal",
  },

  // -- X-Men ----------------------------------------------------------------
  {
    slug: "deadpool-wolverine",
    title: "Deadpool & Wolverine",
    kind: "MOVIE",
    year: 2024,
    overview:
      "Deadpool drags a burned-out Wolverine across the multiverse — the widest MCU/Fox crossover to date.",
    cluster: "x-men",
    accent: "rose",
  },
  {
    slug: "x-men",
    title: "X-Men",
    kind: "MOVIE",
    year: 2000,
    overview:
      "The film that launched the modern superhero era: mutants step into the open under Professor X and Magneto.",
    cluster: "x-men",
    accent: "teal",
  },
  {
    slug: "x2",
    title: "X2: X-Men United",
    kind: "MOVIE",
    year: 2003,
    overview:
      "The X-Men ally with Magneto's Brotherhood against a common threat in the acclaimed sequel.",
    cluster: "x-men",
    accent: "teal",
  },
  {
    slug: "days-of-future-past",
    title: "X-Men: Days of Future Past",
    kind: "MOVIE",
    year: 2014,
    overview:
      "Wolverine's consciousness travels back in time to rewrite a Sentinel-ruled future — Fox's timeline reset.",
    cluster: "x-men",
    accent: "teal",
  },

  // -- Wakanda ---------------------------------------------------------------
  {
    slug: "black-panther",
    title: "Black Panther",
    kind: "MOVIE",
    year: 2018,
    overview:
      "T'Challa takes the throne of Wakanda and defines the nation's place in the world.",
    cluster: "wakanda",
    accent: "amber",
  },
  {
    slug: "wakanda-forever",
    title: "Black Panther: Wakanda Forever",
    kind: "MOVIE",
    year: 2022,
    overview:
      "Wakanda mourns T'Challa and faces Namor's Talokan as Shuri steps into the Panther mantle.",
    cluster: "wakanda",
    accent: "amber",
  },

  // -- Vision / Wanda saga ----------------------------------------------------
  {
    slug: "avengers-aou",
    title: "Avengers: Age of Ultron",
    kind: "MOVIE",
    year: 2015,
    overview:
      "Ultron's rise births both Vision and the Maximoff twins — the origin point of the Wanda/Vision saga.",
    cluster: "vision-saga",
    accent: "violet",
  },
  {
    slug: "wandavision",
    title: "WandaVision",
    kind: "SERIES",
    year: 2021,
    overview:
      "Wanda rewrites a whole town into sitcom realities to live out her life with Vision — and creates the Scarlet Witch.",
    cluster: "vision-saga",
    accent: "violet",
    tvSearchQuery: "WandaVision",
  },
  {
    slug: "agatha-all-along",
    title: "Agatha All Along",
    kind: "SERIES",
    year: 2024,
    overview:
      "Agatha Harkness walks the Witches' Road in the spellbinding spin-off of WandaVision.",
    cluster: "vision-saga",
    accent: "violet",
    tvSearchQuery: "Agatha All Along",
  },
  {
    slug: "vision-quest",
    title: "Vision Quest",
    kind: "SERIES",
    year: 2026,
    overview:
      "The announced WandaVision spin-off following White Vision's search for meaning (in development).",
    cluster: "vision-saga",
    accent: "violet",
    tvSearchQuery: "Vision Quest",
    status: "IN_DEVELOPMENT",
  },

  // -- Foundations ------------------------------------------------------------
  {
    slug: "the-avengers",
    title: "The Avengers",
    kind: "MOVIE",
    year: 2012,
    overview:
      "Earth's mightiest heroes assemble for the first time — the Battle of New York changes everything.",
    cluster: "foundations",
    accent: "violet",
  },
];

const CHARACTERS: SeedCharacter[] = [
  {
    slug: "loki",
    name: "Loki",
    subtitle: "God of Stories",
    colorKey: "emerald",
    appearances: [
      { media: "loki-s1", role: "MAIN" },
      { media: "loki-s2", role: "MAIN" },
      { media: "the-avengers", role: "MAIN" },
      { media: "avengers-doomsday", role: "MAIN" },
    ],
  },
  {
    slug: "doctor-strange",
    name: "Doctor Strange",
    subtitle: "Sorcerer Supreme",
    colorKey: "rose",
    appearances: [
      { media: "doctor-strange", role: "MAIN" },
      { media: "doctor-strange-mom", role: "MAIN" },
      { media: "spider-man-nwh", role: "RECURRING" },
      { media: "avengers-infinity-war", role: "RECURRING" },
    ],
  },
  {
    slug: "wanda-maximoff",
    name: "Wanda Maximoff",
    subtitle: "The Scarlet Witch",
    colorKey: "rose",
    appearances: [
      { media: "avengers-aou", role: "MAIN" },
      { media: "wandavision", role: "MAIN" },
      { media: "doctor-strange-mom", role: "MAIN" },
      { media: "agatha-all-along", role: "CAMEO" },
    ],
  },
  {
    slug: "vision",
    name: "Vision",
    subtitle: "Synthezoid",
    colorKey: "violet",
    appearances: [
      { media: "avengers-aou", role: "MAIN" },
      { media: "wandavision", role: "MAIN" },
      { media: "vision-quest", role: "MAIN" },
      { media: "avengers-doomsday", role: "MAIN" },
    ],
  },
  {
    slug: "thor",
    name: "Thor",
    subtitle: "God of Thunder",
    colorKey: "amber",
    appearances: [
      { media: "the-avengers", role: "MAIN" },
      { media: "avengers-aou", role: "MAIN" },
      { media: "avengers-infinity-war", role: "MAIN" },
      { media: "avengers-endgame", role: "MAIN" },
      { media: "avengers-doomsday", role: "MAIN" },
    ],
  },
  {
    slug: "iron-man",
    name: "Tony Stark",
    subtitle: "Iron Man",
    colorKey: "amber",
    appearances: [
      { media: "the-avengers", role: "MAIN" },
      { media: "avengers-aou", role: "MAIN" },
      { media: "civil-war", role: "MAIN" },
      { media: "avengers-endgame", role: "MAIN" },
    ],
  },
  {
    slug: "captain-america",
    name: "Steve Rogers",
    subtitle: "Captain America",
    colorKey: "teal",
    appearances: [
      { media: "the-avengers", role: "MAIN" },
      { media: "avengers-aou", role: "MAIN" },
      { media: "civil-war", role: "MAIN" },
      { media: "avengers-endgame", role: "MAIN" },
    ],
  },
  {
    slug: "sam-wilson",
    name: "Sam Wilson",
    subtitle: "Captain America",
    colorKey: "teal",
    appearances: [
      { media: "falcon-winter-soldier", role: "MAIN" },
      { media: "captain-america-brave-new-world", role: "MAIN" },
      { media: "avengers-doomsday", role: "MAIN" },
    ],
  },
  {
    slug: "bucky-barnes",
    name: "Bucky Barnes",
    subtitle: "The Winter Soldier",
    colorKey: "slate",
    appearances: [
      { media: "civil-war", role: "RECURRING" },
      { media: "falcon-winter-soldier", role: "MAIN" },
      { media: "thunderbolts", role: "MAIN" },
      { media: "avengers-doomsday", role: "MAIN" },
    ],
  },
  {
    slug: "yelena-belova",
    name: "Yelena Belova",
    subtitle: "New Avengers leader",
    colorKey: "amber",
    appearances: [
      { media: "thunderbolts", role: "MAIN" },
      { media: "avengers-doomsday", role: "MAIN" },
    ],
  },
  {
    slug: "shuri",
    name: "Shuri",
    subtitle: "The Black Panther",
    colorKey: "violet",
    appearances: [
      { media: "black-panther", role: "RECURRING" },
      { media: "wakanda-forever", role: "MAIN" },
      { media: "avengers-doomsday", role: "MAIN" },
    ],
  },
  {
    slug: "wolverine",
    name: "Wolverine",
    subtitle: "Logan",
    colorKey: "amber",
    appearances: [
      { media: "x-men", role: "MAIN" },
      { media: "x2", role: "MAIN" },
      { media: "days-of-future-past", role: "MAIN" },
      { media: "deadpool-wolverine", role: "MAIN" },
    ],
  },
  {
    slug: "deadpool",
    name: "Deadpool",
    subtitle: "The Merc with a Mouth",
    colorKey: "rose",
    appearances: [
      { media: "deadpool-wolverine", role: "MAIN" },
    ],
  },
  {
    slug: "reed-richards",
    name: "Reed Richards",
    subtitle: "Mr. Fantastic",
    colorKey: "teal",
    appearances: [
      { media: "fantastic-four-first-steps", role: "MAIN" },
      { media: "doctor-strange-mom", role: "CAMEO" },
      { media: "avengers-doomsday", role: "MAIN" },
    ],
  },
  {
    slug: "agatha-harkness",
    name: "Agatha Harkness",
    subtitle: "The Witch of Westview",
    colorKey: "violet",
    appearances: [
      { media: "wandavision", role: "RECURRING" },
      { media: "agatha-all-along", role: "MAIN" },
    ],
  },
];

const CONNECTIONS: SeedConnection[] = [
  // -- Direct story links into Doomsday --------------------------------------
  {
    from: "avengers-endgame",
    to: "avengers-doomsday",
    type: "SEQUEL",
    label: "Direct predecessor",
    explanation:
      "Endgame closed the Infinity Saga; Doomsday is the next Avengers ensemble chapter, set years later.",
    confidence: "CONFIRMED",
    spoilerLevel: "NONE",
  },
  {
    from: "avengers-infinity-war",
    to: "avengers-doomsday",
    type: "SEQUEL",
    label: "Saga lead-in",
    explanation:
      "Infinity War and Endgame form the two-part climax whose aftermath Doomsday builds on.",
    confidence: "CONFIRMED",
  },
  {
    from: "loki-s1",
    to: "avengers-doomsday",
    type: "MULTIVERSE",
    label: "Multiverse foundation",
    explanation:
      "Loki's TVA storyline and the Sacred Timeline lore define the multiverse rules Doomsday plays with. Tom Hiddleston is confirmed in the Doomsday cast.",
    confidence: "CONFIRMED",
    evidenceUrl: "https://www.marvel.com/movies/avengers-doomsday",
  },
  {
    from: "loki-s2",
    to: "avengers-doomsday",
    type: "MULTIVERSE",
    label: "Yggdrasill — the multiverse tree",
    explanation:
      "Season 2 ends with Loki personally sustaining the branching multiverse tree — the state of reality Doomsday inherits.",
    confidence: "CONFIRMED",
    spoilerLevel: "MAJOR",
  },
  {
    from: "doctor-strange-mom",
    to: "avengers-doomsday",
    type: "MULTIVERSE",
    label: "Incursions established",
    explanation:
      "Multiverse of Madness introduces incursions — colliding universes — a core threat for Doomsday's multiversal plot.",
    confidence: "LIKELY",
    spoilerLevel: "MILD",
  },
  {
    from: "spider-man-nwh",
    to: "avengers-doomsday",
    type: "MULTIVERSE",
    label: "Multiverse goes public",
    explanation:
      "No Way Home's cracked-open multiverse is the turning point that made universe-hopping an MCU-wide problem.",
    confidence: "CONFIRMED",
    spoilerLevel: "MILD",
  },
  {
    from: "thunderbolts",
    to: "avengers-doomsday",
    type: "POST_CREDIT",
    label: "Post-credit hand-off",
    explanation:
      "Thunderbolts* ends by rebranding the team as the New Avengers — and its post-credit scene points directly at the Fantastic Four's arrival, feeding into Doomsday.",
    confidence: "CONFIRMED",
    spoilerLevel: "MILD",
  },
  {
    from: "thunderbolts",
    to: "avengers-doomsday",
    type: "SHARED_CHARACTER",
    label: "New Avengers cast",
    explanation:
      "Yelena, Bucky, U.S. Agent, Ghost and Red Guardian are all confirmed in the Doomsday ensemble.",
    confidence: "CONFIRMED",
  },
  {
    from: "fantastic-four-first-steps",
    to: "avengers-doomsday",
    type: "STORY_REFERENCE",
    label: "First family joins",
    explanation:
      "The Fantastic Four's MCU debut directly precedes Doomsday — the whole team is confirmed in the Doomsday cast.",
    confidence: "CONFIRMED",
    evidenceUrl: "https://www.marvel.com/movies/avengers-doomsday",
  },
  {
    from: "captain-america-brave-new-world",
    to: "avengers-doomsday",
    type: "SHARED_CHARACTER",
    label: "Sam Wilson crossover",
    explanation:
      "Sam Wilson's Captain America era continues — Anthony Mackie is confirmed in the Doomsday cast.",
    confidence: "CONFIRMED",
  },
  {
    from: "wakanda-forever",
    to: "avengers-doomsday",
    type: "SHARED_CHARACTER",
    label: "Wakandan delegation",
    explanation:
      "Shuri, Okoye-side Wakandan characters and Namor's Talokan thread connect via confirmed cast members.",
    confidence: "CONFIRMED",
  },
  {
    from: "wandavision",
    to: "avengers-doomsday",
    type: "SHARED_CHARACTER",
    label: "Vision returns",
    explanation:
      "Paul Bettany's Vision is confirmed for Doomsday — WandaVision (and its White Vision thread) is his story bridge.",
    confidence: "CONFIRMED",
  },
  {
    from: "deadpool-wolverine",
    to: "avengers-doomsday",
    type: "MULTIVERSE",
    label: "Multiverse bridge",
    explanation:
      "Deadpool & Wolverine wired the Fox universe into the MCU's multiverse via the TVA — the mechanism Doomsday continues.",
    confidence: "LIKELY",
    spoilerLevel: "MILD",
  },
  {
    from: "vision-quest",
    to: "avengers-doomsday",
    type: "STORY_REFERENCE",
    label: "Unverified link",
    explanation:
      "Vision Quest is still in development; its importance to Doomsday is contextual (Vision's arc), not officially confirmed.",
    confidence: "UNVERIFIED",
  },

  // -- Intra-cluster chains ---------------------------------------------------
  {
    from: "avengers-infinity-war",
    to: "avengers-endgame",
    type: "SEQUEL",
    label: "Direct continuation",
    explanation: "Endgame picks up immediately after the Snap.",
    confidence: "CONFIRMED",
  },
  {
    from: "doctor-strange",
    to: "doctor-strange-mom",
    type: "SEQUEL",
    label: "Direct sequel",
    explanation: "Wanda's arc and the multiverse lore both escalate in the sequel.",
    confidence: "CONFIRMED",
  },
  {
    from: "spider-man-nwh",
    to: "doctor-strange-mom",
    type: "MULTIVERSE",
    label: "Spell fallout",
    explanation: "The failed memory spell in No Way Home is what destabilizes the multiverse in MoM.",
    confidence: "CONFIRMED",
    spoilerLevel: "MILD",
  },
  {
    from: "the-avengers",
    to: "avengers-aou",
    type: "SEQUEL",
    label: "Team's second outing",
    explanation: "Age of Ultron follows the assembled team and adds Wanda, Pietro and Vision.",
    confidence: "CONFIRMED",
  },
  {
    from: "the-avengers",
    to: "avengers-infinity-war",
    type: "SEQUEL",
    label: "Saga backbone",
    explanation: "The Battle of New York is the Avengers' origin and the Infinity Stones hunt's spark.",
    confidence: "CONFIRMED",
  },
  {
    from: "civil-war",
    to: "avengers-aou",
    type: "STORY_REFERENCE",
    label: "Accords aftermath",
    explanation: "The Sokovia Accords in Civil War are a direct consequence of Age of Ultron's destruction.",
    confidence: "CONFIRMED",
  },
  {
    from: "avengers-aou",
    to: "wandavision",
    type: "STORY_REFERENCE",
    label: "Vision & Wanda's origin",
    explanation: "WandaVision's whole premise — Wanda and Vision's impossible domestic life — is born here.",
    confidence: "CONFIRMED",
    spoilerLevel: "MILD",
  },
  {
    from: "wandavision",
    to: "doctor-strange-mom",
    type: "SEQUEL",
    label: "Scarlet Witch ascends",
    explanation: "Wanda's transformation into the Scarlet Witch carries straight into MoM.",
    confidence: "CONFIRMED",
    spoilerLevel: "MAJOR",
  },
  {
    from: "wandavision",
    to: "agatha-all-along",
    type: "SPINOFF",
    label: "Direct spin-off",
    explanation: "Agatha Harkness graduates from WandaVision neighbour to coven leader.",
    confidence: "CONFIRMED",
  },
  {
    from: "wandavision",
    to: "vision-quest",
    type: "SPINOFF",
    label: "Announced spin-off",
    explanation: "White Vision flew off at the end of WandaVision; Vision Quest is his announced continuation.",
    confidence: "LIKELY",
    spoilerLevel: "MILD",
  },
  {
    from: "civil-war",
    to: "thunderbolts",
    type: "SHARED_CHARACTER",
    label: "Bucky & John Walker",
    explanation: "The Thunderbolts' lineup is seeded by Civil War and Falcon/WS character turns.",
    confidence: "CONFIRMED",
  },
  {
    from: "falcon-winter-soldier",
    to: "captain-america-brave-new-world",
    type: "SEQUEL",
    label: "Sam accepts the shield",
    explanation: "The series ends with Sam as the new Captain America — the film is his first big mission.",
    confidence: "CONFIRMED",
  },
  {
    from: "falcon-winter-soldier",
    to: "thunderbolts",
    type: "SHARED_CHARACTER",
    label: "U.S. Agent & Val",
    explanation: "John Walker's U.S. Agent and Valentina's recruitment thread both start here.",
    confidence: "CONFIRMED",
  },
  {
    from: "black-panther",
    to: "wakanda-forever",
    type: "SEQUEL",
    label: "Direct sequel",
    explanation: "Wakanda Forever continues the nation's story and passes the Panther mantle.",
    confidence: "CONFIRMED",
  },
  {
    from: "x-men",
    to: "x2",
    type: "SEQUEL",
    label: "Direct sequel",
    explanation: "X2 deepens the mutant allegory with Stryker's purge plot.",
    confidence: "CONFIRMED",
  },
  {
    from: "x2",
    to: "days-of-future-past",
    type: "TIMELINE",
    label: "Timeline thread",
    explanation: "Days of Future Past resets the Fox timeline, keeping the 1973 events as the new trunk.",
    confidence: "CONFIRMED",
    spoilerLevel: "MILD",
  },
  {
    from: "x-men",
    to: "deadpool-wolverine",
    type: "MULTIVERSE",
    label: "Fox universe cameos",
    explanation:
      "Deadpool & Wolverine's cameos pull from the entire Fox X-Men era — the film is a send-off to that universe.",
    confidence: "CONFIRMED",
    spoilerLevel: "MILD",
  },
  {
    from: "days-of-future-past",
    to: "deadpool-wolverine",
    type: "TIMELINE",
    label: "Shared timeline logic",
    explanation: "Both films lean on timeline-rewriting as a plot engine.",
    confidence: "CONFIRMED",
  },
  {
    from: "fantastic-four-first-steps",
    to: "doctor-strange-mom",
    type: "MULTIVERSE",
    label: "Variant Reed cameo",
    explanation:
      "A Reed Richards variant appears in the Illuminati of Earth-838 — not the First Steps version, but the multiverse handshake between the concepts.",
    confidence: "CONFIRMED",
    spoilerLevel: "MILD",
  },
  {
    from: "avengers-endgame",
    to: "wandavision",
    type: "STORY_REFERENCE",
    label: "Grief aftermath",
    explanation: "WandaVision begins with Wanda processing her Endgame-era losses.",
    confidence: "CONFIRMED",
    spoilerLevel: "MILD",
  },
  {
    from: "avengers-endgame",
    to: "loki-s1",
    type: "TIMELINE",
    label: "Tesseract escape",
    explanation: "2012-Loki escapes with the Tesseract during Endgame's time heist, kicking off his series.",
    confidence: "CONFIRMED",
    spoilerLevel: "MILD",
  },
];

const ROADMAP: SeedRoadmapItem[] = [
  // -- Essential ---------------------------------------------------------------
  {
    media: "avengers-infinity-war",
    priority: "ESSENTIAL",
    reason: "The first half of the climax that leads directly into Endgame and Doomsday's stakes.",
  },
  {
    media: "avengers-endgame",
    priority: "ESSENTIAL",
    reason: "The Avengers' last assembly — Doomsday is its direct successor chapter.",
  },
  {
    media: "loki-s1",
    priority: "ESSENTIAL",
    reason: "Establishes the TVA, the Sacred Timeline and the rules of the multiverse.",
  },
  {
    media: "loki-s2",
    priority: "ESSENTIAL",
    reason: "Ends with Loki holding the multiverse tree together — the state of reality Doomsday inherits.",
  },
  {
    media: "doctor-strange-mom",
    priority: "ESSENTIAL",
    reason: "Introduces incursions — colliding universes — a core multiversal threat for Doomsday.",
  },
  {
    media: "thunderbolts",
    priority: "ESSENTIAL",
    reason: "Introduces the New Avengers; the post-credit scene points straight at Doomsday.",
  },
  {
    media: "fantastic-four-first-steps",
    priority: "ESSENTIAL",
    reason: "Marvel's First Family enter the MCU immediately before Doomsday — the team is confirmed in the cast.",
  },
  // -- Recommended ---------------------------------------------------------------
  {
    media: "the-avengers",
    priority: "RECOMMENDED",
    reason: "Where the team began — the Battle of New York echoes through every later crossover.",
  },
  {
    media: "avengers-aou",
    priority: "RECOMMENDED",
    reason: "The origin of Vision and Wanda — the emotional spine of the Vision saga.",
  },
  {
    media: "wandavision",
    priority: "RECOMMENDED",
    reason: "Vision's story continues here; Paul Bettany's White Vision carries into Doomsday.",
  },
  {
    media: "spider-man-nwh",
    priority: "RECOMMENDED",
    reason: "The moment the multiverse cracked open publicly — context for Doomsday's chaos.",
  },
  {
    media: "captain-america-brave-new-world",
    priority: "RECOMMENDED",
    reason: "Sam Wilson's Captain America era; confirmed cast overlap with Doomsday.",
  },
  {
    media: "wakanda-forever",
    priority: "RECOMMENDED",
    reason: "Wakanda's stakes and the Talokan thread; confirmed Wakandan cast in Doomsday.",
  },
  {
    media: "deadpool-wolverine",
    priority: "RECOMMENDED",
    reason: "The widest MCU–Fox multiverse bridge; the mechanism Doomsday continues.",
  },
  // -- Optional -----------------------------------------------------------------
  {
    media: "doctor-strange",
    priority: "OPTIONAL",
    reason: "Where the multiverse concept first entered the MCU.",
  },
  {
    media: "civil-war",
    priority: "OPTIONAL",
    reason: "The Thunderbolts' character roots (Bucky, John Walker) trace back here.",
  },
  {
    media: "falcon-winter-soldier",
    priority: "OPTIONAL",
    reason: "Sam Wilson's journey to the shield and the U.S. Agent setup.",
  },
  {
    media: "agatha-all-along",
    priority: "OPTIONAL",
    reason: "A fun detour into the witch side of the WandaVision aftermath.",
  },
  {
    media: "black-panther",
    priority: "OPTIONAL",
    reason: "Background for Wakanda's rise and Shuri's later arc.",
  },
  {
    media: "x-men",
    priority: "OPTIONAL",
    reason: "The Fox era's foundation — enriches the Deadpool & Wolverine cameos.",
  },
  {
    media: "x2",
    priority: "OPTIONAL",
    reason: "Often called the best of the original X-Men trilogy.",
  },
  {
    media: "days-of-future-past",
    priority: "OPTIONAL",
    reason: "The Fox timeline's own reset — a nice parallel to the MCU's multiverse mechanics.",
  },
  {
    media: "vision-quest",
    priority: "OPTIONAL",
    reason: "In development — watch if it lands before Doomsday; its link is unverified.",
  },
];

async function main() {
  console.log("Seeding Universe Map…");

  // Idempotent: wipe and re-create this universe (editorial data is
  // fully owned by this script).
  await db.universe.deleteMany({ where: { slug: UNIVERSE_SLUG } });

  const universe = await db.universe.create({
    data: {
      slug: UNIVERSE_SLUG,
      name: "Marvel Cinematic Universe",
      tagline: "Six phases, one multiverse",
      description:
        "The connected storytelling universe of Marvel Studios — movies and Disney+ series bound by shared characters, timelines and an ever-expanding multiverse. The map is centred on Avengers: Doomsday, the next ensemble crossover.",
      accent: "violet",
      focusSlug: FOCUS_SLUG,
    },
  });

  const mediaIds = new Map<string, string>();
  for (const m of MEDIA) {
    const row = await db.universeMedia.create({
      data: {
        universeId: universe.id,
        slug: m.slug,
        title: m.title,
        kind: m.kind,
        year: m.year ?? null,
        endYear: m.endYear ?? null,
        overview: m.overview,
        cluster: m.cluster,
        accent: m.accent,
        releaseOrder: m.releaseOrder ?? null,
        tvSearchQuery: m.tvSearchQuery ?? "",
        status: m.status ?? "RELEASED",
      },
    });
    mediaIds.set(m.slug, row.id);
  }

  const characterIds = new Map<string, string>();
  for (const c of CHARACTERS) {
    const row = await db.universeCharacter.create({
      data: {
        universeId: universe.id,
        slug: c.slug,
        name: c.name,
        subtitle: c.subtitle,
        colorKey: c.colorKey,
      },
    });
    characterIds.set(c.slug, row.id);
    for (const ap of c.appearances) {
      const mediaId = mediaIds.get(ap.media);
      if (!mediaId) throw new Error(`Unknown media slug in appearance: ${ap.media}`);
      await db.characterAppearance.create({
        data: { characterId: row.id, mediaId, role: ap.role },
      });
    }
  }

  for (const c of CONNECTIONS) {
    const fromMediaId = mediaIds.get(c.from);
    const toMediaId = mediaIds.get(c.to);
    if (!fromMediaId || !toMediaId) throw new Error(`Unknown media slug in connection: ${c.from} → ${c.to}`);
    await db.universeConnection.create({
      data: {
        universeId: universe.id,
        fromMediaId,
        toMediaId,
        type: c.type,
        label: c.label,
        explanation: c.explanation,
        confidence: c.confidence ?? "CONFIRMED",
        spoilerLevel: c.spoilerLevel ?? "NONE",
        evidenceUrl: c.evidenceUrl ?? "",
      },
    });
  }

  const focusMediaId = mediaIds.get(FOCUS_SLUG);
  if (!focusMediaId) throw new Error(`Focus slug not found: ${FOCUS_SLUG}`);
  let order = 0;
  for (const r of ROADMAP) {
    const mediaId = mediaIds.get(r.media);
    if (!mediaId) throw new Error(`Unknown media slug in roadmap: ${r.media}`);
    await db.universeRoadmapItem.create({
      data: {
        universeId: universe.id,
        focusMediaId,
        mediaId,
        priority: r.priority,
        reason: r.reason,
        order: order++,
      },
    });
  }

  console.log(
    `Seeded "${universe.name}": ${MEDIA.length} titles, ${CHARACTERS.length} characters, ` +
      `${CONNECTIONS.length} connections, ${ROADMAP.length} roadmap entries (focus: ${FOCUS_SLUG}).`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
