/*
 * The case each hero role opens in the "Full cup" preview: a few numbers,
 * real screens or samples with short arrowed notes, and one line.
 * Every fact restates caseFacts.js, projects.js or the case study pages.
 *   nums:  up to three { v, l } with short labels
 *   shots: { label, src, alt, w, h, spots: [{ text, at: [x%, y%] }] }
 *          tap a dot and the note above the image points at it.
 *   diagram: "servicenow" draws the before and after instead of screens
 */
import { projects } from "./projects.js";
import { flow } from "./servicenow.js";

const p = (slug) => projects.find((x) => x.slug === slug);
const SCREEN = { w: 750, h: 1624 };

const XPLORE_BASE = {
  slug: "xplore-austin",
  title: "Xplore Austin",
  role: p("xplore-austin").role,
  when: p("xplore-austin").timeline,
  to: "/work/xplore",
};

export const HERO_CASES = {
  marketing: {
    slug: "servicenow",
    title: "ServiceNow Speakers Bureau",
    role: p("servicenow").role,
    when: p("servicenow").timeline,
    to: "/work/servicenow",
    gist: "Turned a dormant expert directory into a membership you earn.",
    nums: [
      { v: "15+", l: "stakeholder interviews" },
      { v: "8-step", l: "self-serve onboarding" },
      { v: "~10", l: "directors endorsed it" },
    ],
    diagram: "servicenow",
    steps: flow.after.steps.map((x) => ({ label: x.label, by: flow.legend[x.by] })),
  },
  product: {
    ...XPLORE_BASE,
    gist: "The UT app I designed, built and grew solo.",
    nums: [
      { v: "700+", l: "App Store downloads" },
      { v: "100K+", l: "views on one post" },
      { v: "2.5x", l: "as likely to return after a day-one open" },
    ],
    shots: [
      { label: "Home", src: "/projects/xplore-austin/screens/app-home.jpg", alt: "Xplore home screen with live deals and pop-ups this week", ...SCREEN, spots: [
        { text: "Live deals first", at: [30, 46] },
        { text: "Guest-first sign in", at: [82, 12] },
        { text: "Pop-ups this week", at: [30, 71] },
      ] },
      { label: "Ranked list", src: "/projects/xplore-austin/screens/app-list.jpg", alt: "Every Matcha in Austin, Ranked list in the app", ...SCREEN, spots: [
        { text: "Ranked, not reviewed", at: [14, 33] },
        { text: "Exactly what to order", at: [62, 42] },
      ] },
      { label: "Instagram", src: "/projects/xplore-austin/insights/insights-matcha.jpg", alt: "Instagram insights for the matcha ranking post", w: 788, h: 1453, spots: [
        { text: "100K+ views, $0 ads", at: [84, 53] },
        { text: "96.3% non-followers", at: [86, 65] },
      ] },
    ],
  },
  comms: {
    slug: "harkey",
    title: "Harkey Institute",
    role: p("harkey").role,
    when: p("harkey").timeline,
    to: "/projects/harkey",
    gist: "I designed and ran social and the content calendar for McCombs' entrepreneurship institute this fall.",
    nums: [
      { v: "100K+", l: "organic views, Texas Momentum" },
      { v: "~35%", l: "more CID registrations" },
    ],
    shots: [
      { label: "Flyer", src: "/projects/harkey/longhorn-market-flyer.png", alt: "Longhorn Market flyer I designed for the Harkey Institute", w: 1200, h: 1553, spots: [
        { text: "Flyer I designed", at: [40, 28] },
      ] },
      { label: "Stickers", src: "/projects/harkey/card.webp", alt: "Harkey sticker set: pennant, Hello I'm a Harkey funded founder, and street signs", w: 960, h: 600, spots: [
        { text: "Sticker set I made", at: [80, 28] },
      ] },
      { label: "Pennant", src: "/projects/harkey/pennant-sticker.png", alt: "Harkey pennant sticker", w: 1200, h: 1200, spots: [
        { text: "Pennant sticker", at: [40, 40] },
      ] },
    ],
  },
  innovation: {
    slug: "foundry",
    title: "Foundry",
    role: p("foundry").role,
    when: null,
    to: "/projects/foundry",
    gist: "I design and build websites for small businesses, branding included.",
    nums: [
      { v: "2", l: "client sites live" },
      { v: "$9,000", l: "saved per drill test, Texas Convergent" },
    ],
    shots: [
      { label: "Kake N Kream", src: "/projects/foundry/kakenkream.jpg", alt: "Kake N Kream bakery storefront", w: 1200, h: 750, spots: [
        { text: "Cart built in", at: [88, 8] },
        { text: "Custom cake requests", at: [53, 8] },
      ] },
      { label: "Mithas", src: "/projects/foundry/mithas.jpg", alt: "Mithas coffee syrups site", w: 1200, h: 750, spots: [
        { text: "Brand and site", at: [50, 34] },
        { text: "Order by DM", at: [57, 74] },
      ] },
      { label: "Dashboard", src: "/projects/foundry/kake-dashboard-demo.jpg", alt: "Kake N Kream order dashboard, shown with demo data", w: 1390, h: 1400, spots: [
        { text: "Order dashboard (demo data)", at: [50, 32] },
      ] },
    ],
  },
  ai: {
    ...XPLORE_BASE,
    gist: "Built Xplore end to end with Claude Code. At Harkey, I built Claude workflows that read the Meta analytics.",
    nums: [
      { v: "700+", l: "App Store downloads" },
      { v: "73 to 222", l: "campus events a month" },
    ],
    shots: [
      { label: "Home", src: "/projects/xplore-austin/screens/app-home.jpg", alt: "Xplore home screen", ...SCREEN, spots: [
        { text: "Built with Claude Code", at: [40, 20] },
        { text: "Pop-ups found by AI", at: [30, 71] },
      ] },
      { label: "Events", src: "/projects/xplore-austin/screens/app-events.jpg", alt: "Xplore events list with add to calendar, notify and share", ...SCREEN, spots: [
        { text: "Events added on autopilot", at: [40, 30] },
      ] },
    ],
  },
};
