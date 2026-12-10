/*
 * Visual proof for each project card: real screenshots already in /public.
 * Plain JS so the prerender script can import it.
 *
 * kind:
 *   "phones"   app screens in phone frames
 *   "browsers" website screenshots in browser frames (url is the real site)
 *   "poster"   a flat designed piece (flyer, social post), shown as made
 *   "dark"     a screenshot that ships on its own black backdrop
 *   "plate"    no safe screenshot exists (internal work), so a typographic plate
 *              that only repeats wording already on the site
 *   "fan"      a drawn diagram (no screenshots exist): the channels from the case
 *              study's "Seven channels, one system" figure, converging on one box
 *   "search"   a drawn search card (consulting work, nothing to screenshot) that
 *              only repeats facts already on the site
 *
 * card / cover: one cover system for every work card. Three real pieces from
 * the project, fanned on one flat colour taken from that work, with the
 * site's ink outline and hard offset shadow. Composed only from the project's
 * own images in /public (script kept out of the repo). `cover` is the same
 * thing for the big featured cards.
 *
 * tools: only tools the site's own data names for that project (tags, resume
 * bullets, the Xplore case study). Projects without one show their focus tags.
 */

const P = "/projects";

export const shots = {
  "xplore-austin": {
    kind: "phones",
    images: [
      { src: `${P}/xplore-austin/screens/app-list.jpg`, alt: "Xplore app screen: Every Matcha in Austin, Ranked" },
      { src: `${P}/xplore-austin/screens/app-home.jpg`, alt: "Xplore home screen: what's on near campus today" },
    ],
    cover: { src: `${P}/xplore-austin/cover.webp`, w: 1280, h: 800 },
    tools: ["Claude Code", "Supabase", "Vercel", "PostHog"],
    result: "700+ App Store downloads",
  },
  servicenow: {
    kind: "fan",
    /* Shortened from the case study's "Seven channels, one system" figure. */
    fan: {
      from: ["Personal networks", "Word of mouth", "Who's-who doc", "Org chart searches", "Other request tools", "Advocate recs", "Internal AI tool"],
      to: ["One application-", "based Bureau"],
    },
    /* Real slides from her final intern presentation (Summer 2026), taken
       from her presentation video. The cover is the Application Form slide. */
    cover: { src: `${P}/servicenow/cover.webp`, w: 1280, h: 576 },
    slides: [
      { src: `${P}/servicenow/title.webp`, alt: "Title slide of my final intern presentation: Rebuilding the EBC Speakers Bureau, Summer 2026", caption: "The final presentation" },
      { src: `${P}/servicenow/application.webp`, alt: "Slide showing the speaker Application Form I designed, in four sections", caption: "The application I designed" },
      { src: `${P}/servicenow/onboarding.webp`, alt: "Slide showing the speaker Onboarding Form I designed, with fields pre-filled from the application", caption: "The onboarding I designed" },
    ],
  },
  harkey: {
    kind: "poster",
    images: [{ src: `${P}/harkey/longhorn-market-flyer.png`, alt: "Longhorn Market flyer I designed for the Harkey Institute" }],
    card: { src: `${P}/harkey/cover.webp`, wide: `${P}/harkey/cover-wide.webp`, alt: "Stickers I designed for the Harkey Institute" },
    cover: { src: `${P}/harkey/cover.webp`, w: 1280, h: 800 },
    tools: ["Claude", "Airtable"],
  },
  foundry: {
    kind: "browsers",
    images: [
      { src: `${P}/foundry/mithas.jpg`, alt: "Mithas coffee syrups website", url: "mithas-coffee-syrups.vercel.app" },
      { src: `${P}/foundry/kakenkream.jpg`, alt: "Kake N Kream bakery website", url: "kakenkream.com" },
    ],
    cover: { src: `${P}/foundry/cover.webp`, w: 1320, h: 600 },
    card: { src: `${P}/foundry/cover.webp`, wide: `${P}/foundry/cover.webp`, alt: "Mithas and Kake N Kream sites I built" },
    tools: ["React", "Vercel"],
  },
  "texas-momentum": {
    kind: "poster",
    images: [{ src: `${P}/texas-momentum/recruitment-timeline.png`, alt: "Texas Momentum recruitment timeline post" }],
    card: { src: `${P}/texas-momentum/cover.webp`, alt: "Two Texas Momentum recruiting flyers" },
  },
  "sell-fellowship": {
    kind: "poster",
    images: [{ src: `${P}/sell-fellowship/001.png`, alt: "SELL Fellowship coffee chat social graphic" }],
    card: { src: `${P}/sell-fellowship/cover.webp`, alt: "SELL Fellowship group photo from a post I made" },
  },
  "center-for-integrated-design": {
    kind: "poster",
    square: true,
    images: [{ src: `${P}/center-for-integrated-design/004.png`, alt: "Why CID? social graphic for the Center for Integrated Design" }],
    card: { src: `${P}/center-for-integrated-design/cover.webp`, alt: "Two CID social graphics" },
    tools: ["Figma", "Canva"],
  },
  "texas-convergent": {
    kind: "dark",
    images: [{ src: `${P}/herdup/004.png`, alt: "HerdUp app screens: discover orgs, browse by category" }],
    card: { src: `${P}/herdup/cover.webp`, alt: "Three HerdUp app screens" },
    tools: ["Figma"],
  },
  ama: {
    kind: "search",
    search: { query: "Baya Systems", site: "bayasystems.com", tag: "Organic traffic +40%" },
  },
  "cultured-carrot": {
    kind: "poster",
    images: [{ src: `${P}/cultured-carrot/001.png`, alt: "The Cultured Carrot product poster" }],
    card: { src: `${P}/cultured-carrot/cover.webp`, alt: "The Cultured Carrot dressings" },
  },
};
