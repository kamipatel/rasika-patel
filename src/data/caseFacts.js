/*
 * Problem, decisions, impact, case structure and before/after pairs.
 *
 * Every line below restates a fact that is already in this repo or in the
 * resume. Where a part has no real fact it is left out, and the page simply
 * skips it. The source of each part is noted in a comment.
 *
 * Shape:
 *   problem        one or two sentences
 *   decisions      short list
 *   impact         [{ value, label }]  plus optional impactNote
 *   structure      [{ label, text }]   labels: Market, Audience, Positioning,
 *                                      Go-to-market, My role, Results
 *   beforeAfter    [{ label, before, after, beforeN?, afterN?, note? }]
 *                  only where the starting number is already stated.
 *                  beforeN / afterN draw the bars and are never shown as text.
 *
 * Market is left out everywhere: no project's data states a market size or
 * market fact.
 */

/* The deep case studies. They lead the Work rail in this order. */
export const FEATURED_CASES = [
  "xplore-austin",
  "servicenow",
  "center-for-integrated-design",
  "texas-convergent",
];

export const caseFacts = {
  /* src/data/xplore.js: problem, decisions, growth, tldr, proof; resume.js */
  "xplore-austin": {

    problem:
      "Students don't know what's on near campus, and the local and student-run spots three blocks away can't reach them. I launched a decision engine first. Students wanted pop-ups and free stuff.",
    decisions: [
      "Pivoted to pop-ups and free stuff after 85 people tried Pick For Me but 250 opened deals.",
      "Made the app guest-first after 43% of new people dropped off at the login wall.",
      "Rebuilt Home to lead with live deals and events, because new people who open one on day one come back 2.5x as often (20% vs 8%).",
      "Bet on ranked lists over crowd reviews: 11 reviews a month, but one ranked list got 100K+ views.",
    ],
    impact: [
      { value: "1,136", label: "people used the app" },
      { value: "1 in 3", label: "came back more than once" },
      { value: "700+", label: "App Store downloads" },
      { value: "100K+", label: "views on the matcha rankings post" },
    ],
    structure: [
      { label: "Audience", text: "UT students, and the local spots trying to reach them." },
      { label: "Positioning", text: "What's on near campus today: pop-ups, deals, and free stuff." },
      { label: "Go-to-market", text: "Instagram with $0 in ads. The full ranking goes on slide one." },
      { label: "My role", text: "Founder: product, design, code with Claude Code, growth." },
      { label: "Results", text: "1,136 people used it and 1 in 3 came back. 700+ downloads. 100K+ views on one post." },
    ],
    beforeAfter: [
      { label: "Instagram followers", before: "440", after: "1.3K+", beforeN: 440, afterN: 1379, note: "Mar to Nov 2026" },
      { label: "Views per post, same topic", before: "6,407", after: "119,185", beforeN: 6407, afterN: 119185, note: "Mar 31 first version, Aug 31 full ranking on slide one" },
      { label: "Campus events added a month", before: "73", after: "222", beforeN: 73, afterN: 222, note: "By hand, then on autopilot" },
    ],
  },

  /* src/data/servicenow.js: context, breaking, reframe, flow, impact; resume.js */
  servicenow: {
    problem:
      "The Speakers Bureau was meant to be where coordinators find internal experts for C-suite and VP-level customer meetings. 90 to 95% of ~450 profiles were dormant, and coordinators worked around it using 7+ informal channels.",
    decisions: [

      "Moved from open nomination to a selective, application-based model: membership you earn, not a form you fill out.",
      "Ran 15+ stakeholder interviews in two rounds, first to diagnose and then to co-design the fix.",
      "Built an 8-step self-serve onboarding flow and an AI roleplay-scored certification, replacing manual processes.",
      "Sequenced the nominated path first.",
    ],
    impact: [
      { value: "4", label: "root causes of underuse diagnosed" },
      { value: "8-step", label: "self-serve onboarding flow" },
      { value: "5", label: "lifecycle emails" },
    ],
    impactNote: "The model was endorsed by about 10 directors and handed to the internal tech team to build.",
    structure: [
      { label: "Audience", text: "Briefing coordinators, and the internal experts who speak to C-suite and VP-level customers." },
      { label: "Positioning", text: "Membership should be something you earn, not a form you fill out." },
      { label: "My role", text: "Marketing Associate Intern. Led the rebuild, May to Aug 2026." },
      { label: "Results", text: "4 root causes diagnosed, an 8-step onboarding flow and 5 lifecycle emails delivered. Endorsed and handed off to be built." },
    ],
    beforeAfter: [
      { label: "Handoffs", before: "6 untracked", after: "1 tracked path", note: "Nomination form to training email, now an 8-step flow" },
    ],
  },

  /* resume.js (CID entry), projects.js */
  "center-for-integrated-design": {
    decisions: [
      "Designed digital marketing assets in Figma and Canva for CID programs and events.",
      "Worked with the CID team on visual strategy and branding to raise campus-wide engagement.",
    ],
    impact: [{ value: "~35%", label: "increase in registration over 2 semesters" }],
    structure: [
      { label: "My role", text: "Undergraduate Marketing Assistant, Oct 2025 to May 2026. Figma and Canva assets for CID programs and events." },
      { label: "Results", text: "Registration up ~35% over 2 semesters." },

    ],
  },

  /* resume.js (Texas Convergent entry), projects.js (HerdUp, Well Water Finders) */
  "texas-convergent": {
    decisions: [
      "HerdUp: designed the UI in Figma. Students add their major and interests, then follow orgs and see their events.",
      "Well Water Finders: streamlined the user flow in Figma for a groundwater startup.",
    ],
    impact: [
      { value: "$9,000", label: "saved per groundwater drill test (Well Water Finders)" },
    ],
    structure: [
      { label: "Audience", text: "HerdUp, a platform with 24K+ UT users, and a groundwater startup's clients." },
      { label: "My role", text: "UX Design Consultant, Fall 2024 to Fall 2025." },
      { label: "Results", text: "A clearer flow saved the client $9,000 per groundwater drill test." },
    ],
  },

  /* projects.js (desc), resume.js (Harkey entry) */
  harkey: {
    decisions: [
      "Designed the Longhorn Market flyer and sticker set, plus posters, handouts, and merch for Institute programs.",
      "Managed the content calendar and tracked post performance by format and channel.",
      "Built Claude workflows that read the Institute's Meta analytics and show what's working.",
    ],
  },

  /* projects.js (desc, sites), resume.js (Foundry entry) */
  foundry: {
    decisions: [

      "Designed and built each site end to end, from branding to launch, on a React and Vercel stack.",
      "Built an internal order dashboard for Kake N Kream. The preview shows demo data, not real orders.",
    ],
    impact: [{ value: "2", label: "client sites delivered" }],
  },

  /* resume.js (Texas Momentum entry), projects.js */
  "texas-momentum": {
    decisions: [
      "Managed marketing and creative strategy for 40+ student interns across two program cycles.",
      "Led branding and outreach for a 24-hour Build-a-thon.",
    ],
    impact: [
      { value: "60%", label: "higher event turnout" },
      { value: "100K+", label: "organic views" },
      { value: "60+", label: "Build-a-thon participants, with 4 sponsors" },
    ],
  },

  /* resume.js (SELL entry), projects.js */
  "sell-fellowship": {
    decisions: [
      "Mentor fellows through the Incubator, the build-and-launch phase, advising on product development and go-to-market.",
      "As Creative Lead, designed social, web, print and merch assets to promote programs and recruit fellows.",
    ],
  },

  /* resume.js (AMA entry), projects.js */
  ama: {
    decisions: [
      "Optimized Baya Systems' SEO strategy.",
      "Built a data-driven content roadmap and an analytics dashboard.",

    ],
    impact: [
      { value: "+40%", label: "organic traffic" },
      { value: "10+", label: "key terms ranked higher on Google" },
      { value: "+25%", label: "engagement rate" },
      { value: "+18%", label: "click-through rate" },
    ],
  },

  /* resume.js (Cultured Carrot entry), projects.js */
  "cultured-carrot": {
    decisions: [
      "Independently managed the stall at 3 farmers market locations.",
      "Rebranded the packaging, posters and social visuals.",
    ],
    impact: [
      { value: "121%", label: "sales increase" },
      { value: "200+", label: "repeat customers in 7 months" },
    ],
  },

  /* projects.js (desc), resume.js (HerdUp bullet) */
  herdup: {
    decisions: [
      "Designed high-fidelity wireframes and the UI in Figma.",
      "Students add their major and interests, then follow orgs and see their events.",
    ],
    structure: [
      { label: "Audience", text: "UT students looking for orgs. HerdUp has 24K+ UT users." },
      { label: "My role", text: "UX Design Consultant at Texas Convergent, Jan to Dec 2025. Wireframes and UI in Figma." },
    ],
  },

  /* projects.js (desc, impact), resume.js (Well Water Finders bullet) */
  "well-water-finders": {

    decisions: [
      "Streamlined the user flow in Figma.",
      "Designed the full UI flow for a groundwater startup.",
    ],
    impact: [{ value: "$9,000", label: "saved per groundwater drill test" }],
  },
};
