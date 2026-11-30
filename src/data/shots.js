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
    tools: ["Claude Code", "Supabase", "Vercel", "PostHog"],
    result: "700+ App Store downloads",
  },
  servicenow: {
    kind: "plate",
    plate: { top: "Open nomination", mid: "became", bottom: "Application-based" },
    note: "Internal tools, so no screenshots here. The case study uses recreated mockups.",
  },
  harkey: {
    kind: "poster",
    images: [{ src: `${P}/harkey/longhorn-market-flyer.png`, alt: "Longhorn Market flyer I designed for the Harkey Institute" }],
    tools: ["Claude", "Airtable"],
  },
  foundry: {
    kind: "browsers",
    images: [
      { src: `${P}/foundry/mithas.jpg`, alt: "Mithas coffee syrups website", url: "mithas-coffee-syrups.vercel.app" },
      { src: `${P}/foundry/kakenkream.jpg`, alt: "Kake N Kream bakery website", url: "kakenkream.com" },
    ],
    tools: ["React", "Vercel"],
  },
  "texas-momentum": {
    kind: "poster",
    images: [{ src: `${P}/texas-momentum/recruitment-timeline.png`, alt: "Texas Momentum recruitment timeline post" }],
  },
  "sell-fellowship": {
    kind: "poster",
    images: [{ src: `${P}/sell-fellowship/001.png`, alt: "SELL Fellowship coffee chat social graphic" }],
  },
  "center-for-integrated-design": {
    kind: "poster",
    square: true,
    images: [{ src: `${P}/center-for-integrated-design/004.png`, alt: "Why CID? social graphic for the Center for Integrated Design" }],
    tools: ["Figma", "Canva"],
  },
  "texas-convergent": {
    kind: "dark",
    images: [{ src: `${P}/herdup/004.png`, alt: "HerdUp app screens: discover orgs, browse by category" }],
    tools: ["Figma"],
  },
  ama: {
    kind: "plate",
    plate: { top: "SEO rework", mid: "plus a", bottom: "content roadmap" },
    note: "For Baya Systems. Consulting work, so there is no screenshot to show.",
  },
  "cultured-carrot": {
    kind: "poster",
    images: [{ src: `${P}/cultured-carrot/001.png`, alt: "The Cultured Carrot product poster" }],
  },
};
