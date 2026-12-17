/*
 * Content for the /work/xplore case study.
 * Every number here comes from a dated source (App Store, Supabase, PostHog,
 * GitHub, or Instagram) as of Nov 4 2026. Update numbers here only; the page
 * reads everything from this file.
 */

export const APP_STORE_URL = "https://apps.apple.com/us/app/xplore-austin/id6758564187";
export const INSTAGRAM_URL = "https://www.instagram.com/xplore.austin/";

export const hero = {
  eyebrow: "Case study",
  title: "Xplore Austin",
  deck: "I built the app UT students open to see what's on near campus today. Solo, with Claude Code, from first idea to the App Store.",
  roles: ["Founder", "Product", "Design", "Code with Claude Code", "Growth"],
  dates: "Feb 2025 – Present",
  screens: [
    { src: "/projects/xplore-austin/screens/app-list.jpg", alt: "Every Matcha in Austin, Ranked: a ranked list in the Xplore app with what to order at each spot" },
    { src: "/projects/xplore-austin/screens/app-home.jpg", alt: "Xplore home screen: what's on near campus today, with live deals and pop-ups this week" },
  ],
};

export const proof = [
  { value: "1,136", label: "People who used the app" },
  { value: "1 in 3", label: "Came back more than once (372)" },
  { value: "700+", label: "App Store downloads" },
  { value: "100K+", label: "Views on our matcha rankings post" },
];

export const SOURCES_NOTE =
  "People and return visits are from PostHog, test traffic removed (Dec 10 2026). Downloads are from the App Store. The matcha post's views and shares, and the follower count, are from Instagram Insights.";

/* The three things a recruiter should leave with. Tones map to the site-wide
   highlight colors: ai = violet, product = green, growth = orange. */
export const tldr = [
  {
    tone: "ai",
    target: "ai",
    title: "Built and run with AI",
    points: [
      "Shipped the whole app solo with Claude Code.",
      "An AI pipeline now adds campus events for me. 73 a month by hand became 222 a month on autopilot.",
    ],
  },
  {
    tone: "product",
    target: "decisions",
    title: "Decisions made from data",
    points: [
      "85 people tried Pick For Me. 250 opened deals. So I pivoted to pop-ups and free stuff.",
      "A 43% drop at the login wall made the app guest-first.",
    ],
  },
  {
    tone: "growth",
    target: "growth",
    title: "Grown on Instagram, no ads",
    points: [
      "Grew the account to 200K+ organic views with zero paid spend, including 127K in a 30-day period.",
      "One ranked list hit 100K+ views and 3.7K+ shares.",
    ],
  },
];

export const timeline = [
  { date: "Feb 2025", text: "Starts as my SELL Fellowship project" },
  { date: "Dec 2025", text: "First usability test with a student" },
  { date: "Jan 2026", text: "First code, written with Claude" },
  { date: "Feb 2026", text: "Fixes 5 App Store review issues, then launches" },
  { date: "Mar 2026", text: "200+ downloads in the first 3 weeks" },
  { date: "Sept 2026", text: "Back to school: monthly users go from 133 to 326" },
  { date: "Fall 2026", text: "Pivots to pop-ups and free stuff" },
  { date: "Nov 2026", text: "Payments go live for businesses" },
  { date: "Dec 2026", text: "Free stuff alerts go live" },
];

export const chapters = [
  { id: "problem", num: "01", label: "Problem" },
  { id: "product", num: "02", label: "Product" },
  { id: "ai", num: "03", label: "Built with AI" },
  { id: "decisions", num: "04", label: "Decisions" },
  { id: "growth", num: "05", label: "Growth" },
  { id: "traction", num: "06", label: "Traction" },
  { id: "business", num: "07", label: "Business" },
  { id: "pitch", num: "08", label: "The pitch" },
  { id: "lessons", num: "09", label: "Lessons" },
];

export const problem = {
  headline: "Students and local spots keep missing each other.",
  quote:
    "Most of the new places that I try were places that my friends recommended to me.",
  source: "Kevin Smith, UT sophomore",
  body: "Students don't know what's on nearby, and the local and student-run spots three blocks from campus can't reach them.",
};

export const product = {
  headline: "I launched a decision engine. Students wanted pop-ups and free stuff.",
  pivotLabel: "What the data said",
  principle:
    "85 people tried Pick For Me. 250 opened deals. So I rebuilt the app around what's on near campus today.",
  screens: [
    { src: "/projects/xplore-austin/screens/app-home.jpg", label: "Home", alt: "Home screen with live deals and pop-ups this week" },
    { src: "/projects/xplore-austin/screens/app-events.jpg", label: "Events", alt: "Events list with add to calendar, notify, and share buttons" },
    { src: "/projects/xplore-austin/screens/app-list.jpg", label: "Ranked lists", alt: "Every Matcha in Austin, Ranked list" },
    { src: "/projects/xplore-austin/screens/app-map.jpg", label: "Map", alt: "Map of happy hours, deals, and places around the UT campus" },
  ],
  screensCaption: "Screenshots of the live app, Nov 2026",
  features: [
    { icon: "zap", title: "Right now", text: "Live deals, happy hours, and events starting soon sit at the top of Home." },
    { icon: "gift", title: "Free stuff alerts", text: "A push when there's free food or free merch near campus. Live since Dec 2026." },
    { icon: "sparkles", title: "Vibe search", text: "A search typed in plain words, like \"somewhere quiet to study that's open now\".", ai: true },
    { icon: "ticket", title: "Show at the counter", text: "Deals open as a screen the cashier can read in one glance." },
    { icon: "calendar", title: "Pop-ups and events", text: "A calendar of what's coming up (99 events were listed in early Nov). Pop-ups only show on the map while they're live." },
    { icon: "list", title: "Ranked lists", text: "My taste, in order, with exactly what to get. Never for sale." },
  ],
};

export const ai = {
  headline: "I built it solo with AI. Then I taught AI to run it.",
  intro: "I'm a marketing major, so I learned to run AI like an engineering team.",
  shipSteps: [
    { title: "One sentence", text: "I describe the feature the way a user would." },
    { title: "Spec from real data", text: "Claude checks the live database and analytics, then writes a scoped prompt." },
    { title: "Build in its own lane", text: "A Claude Code session builds it on its own branch, with tests." },
    { title: "Plugged into the stack", text: "Claude works with Supabase, Vercel, and PostHog through MCPs." },
    { title: "Verified live", text: "Claude checks it against production before I merge." },
  ],
  shipStats: [
    { value: "30+", label: "Production deploys, Aug 28 to Sept 15 2026" },
    { value: "18", label: "Database migrations, same stretch" },
  ],
  vibe: {
    title: "Example search",
    query: "somewhere quiet to study that's open now",
    filters: ["Study spot", "Quiet", "Open now", "Near campus"],
    note: "A search typed in plain words, shown with four filters.",
    meta: "Illustration, not a screenshot",
  },
  pipeline: {
    title: "The event pipeline runs itself",
    steps: [
      "A vendor posts a pop-up on Instagram",
      "An AI assistant spots it and sends it to me",
      "Claude adds it to the app with the right time, place, and no duplicates",
      "It shows up on Home",
      "The next morning's push tells students",
    ],
    chart: {
      title: "Events added to the app per month",
      bars: [
        { label: "Sept 2026", value: 73, note: "Mostly by hand" },
        { label: "Oct 2026", value: 222, note: "AI pipeline on" },
      ],
      takeaway: "3x the events with no typing.",
    },
  },
  scheduled: [
    { day: "Sun", text: "Sweep UT calendars for new events" },
    { day: "Wed", text: "Add more campus events to the week" },
    { day: "Mon", text: "Health check on the automations" },
    { day: "Fri", text: "Analytics report in my inbox" },
  ],
  tools: ["Supabase", "Vercel", "PostHog", "Stripe", "GitHub", "Gmail", "Google Calendar", "Canva"],
  toolsNote: "Claude works directly inside these tools through MCP connectors.",
};

export const decisions = {
  headline: "I let the data make the calls.",
  cards: [
    {
      metric: "43%",
      saw: "of new people dropped off at the login wall.",
      did: "Made the app guest-first. Browse freely, sign in only to save or review.",
    },
    {
      metric: "2.5x",
      saw: "New people who opened a place, event, or deal on day one came back 2.5x as often (20% vs 8%). A comparison, not a tested cause.",
      did: "Rebuilt Home to lead with live deals and events.",
    },
    {
      metric: "6x",
      saw: "Events got 6x the taps of weekly specials (28.6% vs 4.7%).",
      did: "Automated the event supply to add more campus events each week.",
    },
    {
      metric: "11",
      saw: "reviews written a month. But one ranked list got 100K+ views.",
      did: "Bet on ranked lists over crowd reviews. Paid spots sit beside a list, never inside it.",
    },
  ],
  cut: "Also cut: DMs, a friend feed, and leaderboards. Almost no one used them.",
};

export const growth = {
  headline: "I grew it on Instagram with $0 in ads.",
  stats: [
    { value: "100K+", label: "Views on the matcha rankings post" },
    { value: "3.7K+", label: "Shares of that post" },
    { value: "2K+", label: "Saves of that post" },
    { value: "$0", label: "Spent on ads" },
  ],
  followers: {
    title: "Instagram followers",
    points: [
      { label: "Mar", value: 440 },
      { label: "Apr", value: 700 },
      { label: "Aug", value: 1000, approx: true },
      { label: "Nov", value: 1379 },
    ],
    annotation: "Summer in NYC, no posts. Still grew.",
  },
  formatTest: {
    title: "Same topic, two formats: views per post",
    bars: [
      { label: "Mar 31", value: 6407, note: "First version" },
      { label: "Aug 31", value: 119185, note: "Full ranking on slide one" },
    ],
    takeaway: "Same topic, full list on slide one: 18x the views.",
  },
  insights: [
    {
      image: "/projects/xplore-austin/insights/insights-matcha.jpg",
      url: "https://www.instagram.com/p/DctuGyyEc6x/",
      date: "Aug 31 2026",
      title: "The best matcha in Austin, ranked",
      lesson: "Put the whole ranked list on slide one.",
      stats: "100K+ views · 3.7K+ shares · 2K+ saves",
      alt: "Instagram Insights for the matcha ranking post",
    },
    {
      image: "/projects/xplore-austin/insights/insights-dine-in-dollars.jpg",
      url: "https://www.instagram.com/p/Dd1r4jYkdHo/",
      date: "Sept 28 2026",
      title: "Everywhere you can use your Dine In Dollars",
      lesson: "Solve a real student problem. 25 spots, most people use 4.",
      stats: "51,483 views · 873 shares · 433 saves",
      alt: "Instagram Insights for the Dine In Dollars post: 51,483 views, 93.7% from non-followers, 22,979 viewers",
    },
  ],
  learnings: [
    "Put the full ranking on slide one. Same topic got 18x the views.",
    "Lists travel. The matcha post got 3.7K+ shares.",
    "Solve a real student problem. The Dine In Dollars list hit 51K views.",
  ],
};

export const traction = {
  headline: "Usage follows the campus calendar.",
  body: "When there's something happening near campus, students open the app. So the job became keeping the calendar full, which is exactly what the AI pipeline does.",
  chart: {
    title: "People who opened Xplore each month, 2026",
    bars: [
      /* Same series as her Legacy Grant deck (PostHog, test traffic removed), Dec 10 2026. */
      { label: "Mar", value: 266 },
      { label: "Apr", value: 174 },
      { label: "May", value: 86 },
      { label: "Jun", value: 81 },
      { label: "Jul", value: 70 },
      { label: "Aug", value: 133 },
      { label: "Sept", value: 326 },
      { label: "Oct", value: 217 },
      { label: "Nov", value: 199 },
    ],
    annotations: [
      { at: "Mar", text: "Launch month" },
      { at: "Jun", text: "Summer in NYC, zero work" },
      { at: "Sept", text: "Welcome week + daily events" },
    ],
  },
};

export const business = {
  headline: "Only businesses pay.",
  cards: [
    { value: "$41.25", text: "What owners I surveyed said they'd pay each month, on average." },
    { value: "$20/mo", text: "Featured placement, live since Nov 2026, plus a $10 one-week boost." },
    { value: "Never", text: "Charge students, or sell a spot on a ranked list." },
  ],
};

export const lessons = {
  headline: "Three things I'd tell myself in January.",
  items: [
    { title: "Broken looks like boring.", text: "Three times, a feature \"nobody wanted\" was actually just broken. Check the plumbing before you kill the idea." },
    { title: "Coming back matters more than downloads.", text: "The hard part is what happens after day one." },
    { title: "Students follow taste.", text: "They won't write reviews. They will follow one person's ranked list." },
  ],
  next: "Next: hand daily operations to interns before I study abroad, land the first paying business, and connect Instagram so posting runs itself.",
};

/* Tappable notes for the screen explorer. Each note restates a feature above. */
export const screenSpots = {
  Home: [
    { x: 82, y: 9, text: "Guest-first. Sign in only to save or review." },
    { x: 30, y: 46, text: "Live deals sit at the top." },
    { x: 30, y: 71, text: "Pop-ups this week, right below." },
  ],
  Events: [
    { x: 30, y: 11, text: "List or calendar view." },
    { x: 86, y: 28, text: "Add to calendar, notify, or share." },
    { x: 20, y: 46, text: "Every campus event in one feed." },
  ],
  "Ranked lists": [
    { x: 14, y: 33, text: "My taste, in order." },
    { x: 62, y: 42, text: "Exactly what to order." },
    { x: 14, y: 77, text: "Never for sale." },
  ],
  Map: [
    { x: 22, y: 16, text: "Filter to what's open now." },
    { x: 16, y: 33, text: "Happy hours near campus." },
    { x: 40, y: 85, text: "What's live right now, in one line." },
  ],
};
