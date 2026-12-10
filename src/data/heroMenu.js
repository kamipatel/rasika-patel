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
    quick: [{ big: "300K+ organic views", tag: "Xplore", small: "on Instagram, with $0 in ads." }],
    full: [
      { big: "300K+ organic views", tag: "Xplore", small: "on Instagram with $0 in ads. One post hit 100K+." },
      { big: "Sales up 121%", tag: "The Cultured Carrot", small: "after I rebranded a farmers market stall." },
      { big: "~10 directors", tag: "ServiceNow", small: "endorsed the Speakers Bureau model I designed at ServiceNow." },
    ],
  },
  {
    id: "product", label: "Product", drink: "a product matcha", fill: "#2f5a1f", level: 0.9,
    cta: { label: "Read the Xplore case study", to: "/work/xplore" },
    quick: [{ big: "700+ downloads", small: "on the UT app I built solo." }],
    full: [
      { big: "700+ downloads", small: "on Xplore Austin, built solo with Claude Code." },
      { big: "43% drop-off", small: "at the login wall, so I made the app guest-first." },
      { big: "2.5x", small: "as likely to come back if new people open something on day one." },
    ],
  },
  {
    id: "comms", label: "Comms", drink: "a comms cold foam", fill: "#7FA650", level: 0.7,
    cta: { label: "See my Harkey work", to: "/projects/harkey" },
    quick: [{ big: "Harkey Institute", small: "Social and the content calendar at McCombs." }],
    full: [
      { big: "Harkey Institute", small: "I run social and the content calendar at McCombs." },
      { big: "150K+ views", small: "on Texas Momentum content, all organic." },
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
      { big: "$9,000 saved", small: "per drill test, from one clearer UX flow at Texas Convergent." },
    ],
  },
  {
    id: "ai", label: "AI", drink: "an AI espresso", fill: "#17301F", level: 0.62,
    cta: { label: "Read the Xplore case study", to: "/work/xplore" },
    quick: [{ big: "Built with Claude", small: "Xplore went from idea to the App Store with Claude Code." }],
    full: [
      { big: "Built with Claude", small: "Xplore Austin went from idea to the App Store with Claude Code." },
      { big: "AI workflows", small: "Claude workflows that read our Meta analytics at Harkey." },
    ],
  },
];
