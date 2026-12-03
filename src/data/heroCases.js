/*
 * The case each hero role opens in the "Full cup" preview.
 * Built only from facts already on the site: caseFacts.js, projects.js and
 * the case study pages. Nothing new is claimed here.
 *   media:   a real screen or asset from that project, or null
 *   results: up to three verified numbers from that case
 *   also:    verified proof from other projects that fits the same role
 */
import { caseFacts } from "./caseFacts.js";
import { projects } from "./projects.js";

const p = (slug) => projects.find((x) => x.slug === slug);
const xp = caseFacts["xplore-austin"];
const sn = caseFacts.servicenow;

const XPLORE = {
  slug: "xplore-austin",
  title: "Xplore Austin",
  role: p("xplore-austin").role,
  when: p("xplore-austin").timeline,
  to: "/work/xplore",
  media: { src: "/projects/xplore-austin/screens/app-home.jpg", alt: "Xplore home screen: what's on near campus today, with live deals and pop-ups this week", phone: true },
  problemLabel: "The problem",
  problem: xp.problem,
  results: xp.impact.slice(0, 3),
};

export const HERO_CASES = {
  marketing: {
    slug: "servicenow",
    title: "ServiceNow Speakers Bureau",
    role: p("servicenow").role,
    when: p("servicenow").timeline,
    to: "/work/servicenow",
    media: null,
    problemLabel: "The problem",
    problem: sn.problem,
    did: sn.decisions.slice(0, 3),
    results: [
      { value: "15+", label: "stakeholder interviews, in two rounds" },
      { value: "8-step", label: "self-serve onboarding flow" },
      { value: "~10", label: "directors endorsed the model" },
    ],
    also: [
      { value: "100K+ views", label: "on one Xplore post, with $0 in ads" },
      { value: "Sales up 121%", label: "after I rebranded The Cultured Carrot" },
    ],
  },
  product: {
    ...XPLORE,
    did: xp.decisions,
  },
  comms: {
    slug: "harkey",
    title: "Harkey Institute",
    role: p("harkey").role,
    when: p("harkey").timeline,
    to: "/projects/harkey",
    media: { src: "/projects/harkey/longhorn-market-flyer.png", alt: "Longhorn Market flyer I designed for the Harkey Institute" },
    problemLabel: "The job",
    problem: p("harkey").desc,
    did: caseFacts.harkey.decisions,
    results: [],
    also: [
      { value: "150K+ views", label: "on Texas Momentum content, all organic" },
      { value: "Registration up ~35%", label: "for CID events, with my Figma and Canva assets" },
    ],
  },
  innovation: {
    slug: "foundry",
    title: "Foundry",
    role: p("foundry").role,
    when: null,
    to: "/projects/foundry",
    media: { src: "/projects/foundry/kakenkream.jpg", alt: "Kake N Kream bakery storefront I designed and built" },
    problemLabel: "The job",
    problem: p("foundry").desc,
    did: caseFacts.foundry.decisions,
    results: caseFacts.foundry.impact,
    also: [
      { value: "$9,000 saved", label: "per drill test, from one clearer UX flow at Texas Convergent" },
      { value: "SELL Fellowship", label: "I mentor fellows through build and launch" },
    ],
  },
  ai: {
    ...XPLORE,
    did: [
      "Built the app end to end with Claude Code: product, design, code and growth.",
      xp.decisions[0],
      "At Harkey, I built Claude workflows that read our Meta analytics and show what's working.",
    ],
  },
};
