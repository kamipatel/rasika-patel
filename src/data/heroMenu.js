/*
 * The hero's "build your order" menu. Every figure here is already on the
 * site (projects.js, Decisions.jsx, the Xplore and ServiceNow case studies).
 * Plain JS so the prerender script could import it too.
 *   quick: one proof for the "Quick sip" size
 *   full:  up to three proofs for the "Full cup" size
 *   level: how full the mini cup gets (0 to 1)
 *   tag:   optional brand a proof came from
 */
export const HERO_MENU = [
  {
    id: "marketing", label: "Marketing", drink: "a marketing latte", fill: "#4A6B2F", level: 0.82,
    cta: { label: "Read the ServiceNow case study", to: "/work/servicenow" },
    /* A mixed card: three wins from three places, so it is headed "Today's
       Specials", each win carries its brand, and the preview button names
       the one case it opens. */
    specials: "Today's Specials",
    previewLabel: "Preview the ServiceNow case",
    quick: [{ big: "200K+ organic views", tag: "Xplore", small: "on Instagram, with $0 in ads." }],
    full: [
      { big: "200K+ organic views", tag: "Xplore", small: "across Xplore's Instagram, $0 in ads. Separately, putting the full ranking on slide one took one topic from 6.4K to 119K views." },
      { big: "Sales up 121%", tag: "The Cultured Carrot", small: "after I rebranded a farmers market stall's packaging and posters.", to: "/projects/cultured-carrot" },
      { big: "~10 directors", tag: "ServiceNow", small: "endorsed the Speakers Bureau model I designed. A stakeholder decision, not a launch." },
    ],
  },
  {
    id: "product", label: "Product", drink: "a product matcha", fill: "#2f5a1f", level: 0.9,
    cta: { label: "Read the Xplore case study", to: "/work/xplore" },
    quick: [{ big: "700+ downloads", small: "on the UT app I built solo." }],
    full: [
      { big: "700+ downloads", small: "on Xplore Austin, built solo with Claude Code." },
      { big: "43% drop-off", small: "at the login wall, so I made the app guest-first." },
      { big: "20% vs 8%", small: "came back when new people opened something on day one, vs when they didn't. So Home leads with live deals now." },
    ],
  },
  {
    id: "comms", label: "Comms", drink: "a comms cold foam", fill: "#7FA650", level: 0.7,
    cta: { label: "See my Harkey work", to: "/projects/harkey" },
    quick: [{ big: "Harkey Institute", small: "I designed and ran social and the content calendar at McCombs this fall." }],
    full: [
      { big: "Harkey Institute", small: "I designed and ran social and the content calendar at McCombs this fall." },
      { big: "100K+ views", small: "on Texas Momentum content, all organic." },
      { big: "Registration up ~35%", small: "for CID events, with assets I made in Figma and Canva." },
    ],
  },
  {
    id: "innovation", label: "Innovation", drink: "an innovation tonic", fill: "#B7D46F", level: 0.76,
    cta: { label: "See Foundry", to: "/projects/foundry" },
    quick: [{ big: "SELL Fellowship", small: "I mentor fellows through build and launch." }],
    full: [
      { big: "SELL Fellowship", small: "I mentor fellows through build and launch." },
      { big: "2 client sites", small: "live through Foundry, my web design business." },
      { big: "$6K+ a month", small: "from an Etsy shop I built and grew with social and SEO." },
    ],
  },
  {
    id: "ai", label: "AI", drink: "an AI espresso", fill: "#17301F", level: 0.62,
    cta: { label: "Read the Xplore case study", to: "/work/xplore" },
    quick: [{ big: "Built with Claude", small: "Xplore went from idea to the App Store with Claude Code." }],
    full: [
      { big: "Built with Claude", small: "Xplore Austin went from idea to the App Store with Claude Code." },
      { big: "AI workflows", small: "I built Claude workflows that read the Harkey Institute's Meta analytics." },
    ],
  },
];
