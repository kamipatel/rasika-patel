export const skillGroups = [
  { label: "Design", items: ["Figma", "Canva", "Illustrator", "Photoshop"] },
  { label: "Code", items: ["Python", "Java", "SQL", "HTML/CSS", "Next.js", "React", "React Native", "JavaScript"] },
  { label: "Analytics", items: ["PostHog", "Qualtrics", "Excel", "PowerPoint"] },
  { label: "Tools", items: ["VS Code", "Supabase", "Vercel", "Git", "Airtable"] },
  { label: "AI", items: ["Claude", "Claude Code", "MCP", "ChatGPT", "Gemini", "Perplexity"] },
];

/*
 * Where each tool shows up in real work. Only pairs the site's own project
 * data already states (tags, resume bullets, the Xplore case study). A tool
 * with no entry is listed but not claimed against a project.
 */
export const skillProof = {
  Figma: ["center-for-integrated-design", "texas-convergent"],
  Canva: ["center-for-integrated-design", "xplore-austin"],
  React: ["foundry"],
  JavaScript: ["foundry"],
  "HTML/CSS": ["foundry"],
  Vercel: ["foundry", "xplore-austin"],
  Supabase: ["xplore-austin"],
  PostHog: ["xplore-austin"],
  Airtable: ["harkey"],
  Claude: ["xplore-austin", "harkey"],
  "Claude Code": ["xplore-austin"],
  MCP: ["xplore-austin"],
  SQL: ["xplore-austin"],
  Qualtrics: ["xplore-austin"],
  Illustrator: ["center-for-integrated-design"],
  Photoshop: ["center-for-integrated-design"],
  ChatGPT: ["xplore-austin"],
  Gemini: ["xplore-austin"],
  Perplexity: ["xplore-austin"],
  "Next.js": ["xplore-austin"],
};

/* A short tag for what the tool did there, in her words (Dec 4, 2026). */
export const skillHow = {
  PostHog: "Product analytics",
  "Claude Code": "Built the app",
  MCP: "Connected tools",
  Supabase: "Backend",
  Airtable: "Content calendar",
  SQL: "Backend",
  Qualtrics: "Surveys",
  ChatGPT: "Image generation",
  Gemini: "Image generation",
  Perplexity: "Deep research",
  "Next.js": "App build",
};

/* Learned in class, not shipped in a project. Shown without the dot. */
export const skillClass = {
  Excel: { title: "MIS class", tag: "UT Austin" },
  Python: { title: "CS classes", tag: "4 semesters" },
  Java: { title: "CS classes", tag: "4 semesters, high school" },
};
