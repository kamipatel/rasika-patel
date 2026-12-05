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
};
