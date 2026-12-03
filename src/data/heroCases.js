/*
 * The case each hero role opens in the "Full cup" preview: a few numbers,
 * real screens or samples with short arrowed notes, and one line.
 * Every fact restates caseFacts.js, projects.js or the case study pages.
 *   nums:  up to three { v, l } with short labels
 *   shots: { src, alt, w, h, note: { text, at: [x%, y%] target, pin: x% } }
 *          the note sits above the image; its arrow points at `at`.
 *   diagram: "servicenow" draws the before and after instead of screens
 */
import { projects } from "./projects.js";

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
      { src: "/projects/xplore-austin/screens/app-home.jpg", alt: "Xplore home screen with live deals and pop-ups this week", ...SCREEN, note: { text: "Live deals first", at: [32, 45], pin: 62 } },
      { src: "/projects/xplore-austin/screens/app-list.jpg", alt: "Every Matcha in Austin, Ranked list in the app", ...SCREEN, note: { text: "Ranked, not reviewed", at: [26, 33], pin: 50 } },
      { src: "/projects/xplore-austin/insights/insights-matcha.jpg", alt: "Instagram insights for the matcha ranking post", w: 788, h: 1453, note: { text: "100K+ views, $0 ads", at: [82, 53], pin: 50 } },
    ],
  },
  comms: {
    slug: "harkey",
    title: "Harkey Institute",
    role: p("harkey").role,
    when: p("harkey").timeline,
    to: "/projects/harkey",
    gist: "I run social and the content calendar for McCombs' entrepreneurship institute.",
    nums: [
      { v: "150K+", l: "organic views, Texas Momentum" },
      { v: "~35%", l: "more CID registrations" },
    ],
    shots: [
      { src: "/projects/harkey/longhorn-market-flyer.png", alt: "Longhorn Market flyer I designed for the Harkey Institute", w: 1200, h: 1553, note: { text: "Flyer I designed", at: [26, 43], pin: 55 } },
      { src: "/projects/harkey/card.webp", alt: "Harkey sticker set: pennant, Hello I'm a Harkey funded founder, and street signs", w: 960, h: 600, note: { text: "Sticker set I made", at: [22, 45], pin: 40 } },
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
      { src: "/projects/foundry/kakenkream.jpg", alt: "Kake N Kream bakery storefront", w: 1200, h: 750, note: { text: "Cart + custom cake orders", at: [88, 8], pin: 62 } },
      { src: "/projects/foundry/mithas.jpg", alt: "Mithas coffee syrups site", w: 1200, h: 750, note: { text: "Brand and site", at: [50, 34], pin: 38 } },
      { src: "/projects/foundry/kake-dashboard-demo.jpg", alt: "Kake N Kream order dashboard, shown with demo data", w: 1390, h: 1400, note: { text: "Order dashboard (demo data)", at: [50, 30], pin: 50 } },
    ],
  },
  ai: {
    ...XPLORE_BASE,
    gist: "Built Xplore end to end with Claude Code. At Harkey, Claude reads our Meta analytics.",
    nums: [
      { v: "700+", l: "App Store downloads" },
      { v: "73 to 222", l: "campus events a month" },
    ],
    shots: [
      { src: "/projects/xplore-austin/screens/app-home.jpg", alt: "Xplore home screen", ...SCREEN, note: { text: "Built with Claude Code", at: [40, 20], pin: 35 } },
      { src: "/projects/xplore-austin/screens/app-events.jpg", alt: "Xplore events list with add to calendar, notify and share", ...SCREEN, note: { text: "Events added on autopilot", at: [40, 30], pin: 65 } },
    ],
  },
};
