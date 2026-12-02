/*
 * Head-only prerender.
 *
 * The app is a client-rendered SPA, so every route was served the same
 * dist/index.html — meaning its homepage canonical and Open Graph tags. That
 * is invisible to Google (it renders JS and picks up the tags Helmet injects)
 * but decisive for LinkedIn, iMessage, Twitter and Facebook, none of which
 * execute JavaScript. They only ever saw the homepage preview.
 *
 * This writes one static HTML file per route, byte-identical to the built
 * shell except for the head tags Helmet owns. Vercel matches real files ahead
 * of the SPA rewrite in vercel.json, so those files are what crawlers receive,
 * while the app still boots and Helmet keeps client-side navigation correct.
 *
 * Route metadata comes from src/lib/routeMeta.js — the same module the React
 * pages use — so the static and runtime tags cannot drift apart.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { ALL_ROUTES, PRERENDER_ROUTES } from "../src/lib/routeMeta.js";
import { absoluteUrl } from "../src/lib/site.js";
import { homeStaticBody, servicenowStaticBody } from "../src/lib/staticBodies.js";

const DIST = path.resolve("dist");
const SHELL = path.join(DIST, "index.html");

/*
 * No-JS fallback bodies, keyed by route path. Each is written as a <noscript>
 * after the React root, so visitors with JS never see it and every route not
 * listed here stays byte-identical to the shell apart from its head tags.
 */
const STATIC_BODIES = { "/": homeStaticBody, "/work/servicenow": servicenowStaticBody };

/*
 * Only the homepage paints the hero portrait, so only its HTML preloads the
 * first frame. It then downloads alongside the JS instead of after React mounts.
 */
const HOME_PRELOAD = '<link rel="preload" as="image" href="/hero-latte.webp" fetchpriority="high" />';

/*
 * A static first frame for the homepage hero, painted inside #root before the
 * JS arrives. It matches the React hero's opening state (outlined name, line,
 * two buttons, the latte), so when React mounts and replaces it the name just
 * starts pouring. Nothing in it is interactive beyond plain links.
 */
const HOME_FIRST_FRAME = `<style>
.pf{min-height:min(100dvh,860px);background:#CBD981;color:#17301F;display:grid;grid-template-columns:1.08fr .92fr;overflow:hidden}
.pf-l{padding:120px clamp(24px,5vw,72px) 56px max(clamp(24px,6vw,88px),calc(50vw - 700px));display:flex;flex-direction:column;justify-content:center}
.pf h1{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:clamp(96px,13.2vw,210px);line-height:.84;letter-spacing:-.055em;margin:0;color:transparent;-webkit-text-stroke:1.5px #17301F}
.pf h1 span{display:block}
.pf p{font-family:'Outfit',sans-serif;font-size:clamp(22px,2.3vw,32px);line-height:1.22;max-width:17em;margin:38px 0 0}
.pf-c{display:inline-block;margin-top:24px;font:700 14px 'IBM Plex Mono',monospace;background:#17301F;color:#CBD981;border-radius:999px;padding:9px 18px;transform:rotate(-1.5deg)}
.pf ul{list-style:none;margin:18px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px 22px;font:17px/1.3 'Outfit',sans-serif}
.pf ul b{font:800 22px 'Bricolage Grotesque',sans-serif;letter-spacing:-.02em}
.pf-b{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:30px}
.pf-b a{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:10px;font:700 14px 'IBM Plex Mono',monospace;text-decoration:none;color:#17301F;border:1.5px solid #17301F}
.pf-b a:first-child{background:#17301F;color:#CBD981}
.pf-r{position:relative}
.pf-r img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 60%;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 18%);mask-image:linear-gradient(to right,transparent 0,#000 18%)}
@media (max-width:768px){.pf{grid-template-columns:1fr;min-height:auto}.pf-l{padding:96px 24px 28px}.pf h1{font-size:clamp(76px,23vw,120px)}.pf p{font-size:21px;margin-top:26px}.pf-r img{position:relative;height:min(92vw,520px);-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 14%);mask-image:linear-gradient(to bottom,transparent 0,#000 14%)}}
@media (prefers-reduced-motion:reduce){.pf h1{color:#17301F;-webkit-text-stroke:0}}
</style><section class="pf" aria-label="Hero section"><div class="pf-l"><h1><span>Rasika</span><span>Patel.</span></h1><p>I build apps, then I get people to use them.</p><div><span class="pf-c">Summer 2027 intern: marketing, PM, comms, innovation, AI</span></div><ul><li><b>700+</b>&nbsp;downloads on my app</li><li><b>100K+</b>&nbsp;views on one post, $0 in ads</li><li><b>ServiceNow</b>&nbsp;marketing intern</li></ul><div class="pf-b"><a href="#work">See my work</a><a href="/RasikaPatelResume.pdf">Resume (PDF)</a></div></div><div class="pf-r"><img src="/hero-latte.webp" alt="" width="1000" height="1250"></div></section>`;

/** Escape a value for use inside a double-quoted HTML attribute. */
const attr = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Escape a value for use as HTML text content. */
const text = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/**
 * Replace exactly one tag, matched by the data-rh marker Helmet uses to claim
 * the static tags. Throws when a tag is missing or duplicated so a change to
 * index.html can never silently produce wrong output.
 */
function replaceOne(html, pattern, replacement, label) {
  const matches = html.match(pattern);
  if (!matches || matches.length !== 1) {
    throw new Error(
      `prerender: expected exactly 1 "${label}" tag in dist/index.html, found ${
        matches ? matches.length : 0
      }. Did the head in index.html change?`
    );
  }
  return html.replace(pattern, replacement);
}

function buildHead(shell, route) {
  const url = absoluteUrl(route.path);
  const description = route.description;
  const metaDescription = route.metaDescription ?? description;

  let html = shell;
  html = replaceOne(
    html,
    /<title data-rh="true">[\s\S]*?<\/title>/g,
    `<title data-rh="true">${text(route.title)}</title>`,
    "title"
  );
  html = replaceOne(
    html,
    /<meta data-rh="true" name="description" content="[^"]*" \/>/g,
    `<meta data-rh="true" name="description" content="${attr(metaDescription)}" />`,
    "description"
  );
  html = replaceOne(
    html,
    /<link data-rh="true" rel="canonical" href="[^"]*" \/>/g,
    `<link data-rh="true" rel="canonical" href="${attr(url)}" />`,
    "canonical"
  );
  html = replaceOne(
    html,
    /<meta data-rh="true" property="og:title" content="[^"]*" \/>/g,
    `<meta data-rh="true" property="og:title" content="${attr(route.title)}" />`,
    "og:title"
  );
  html = replaceOne(
    html,
    /<meta data-rh="true" property="og:description" content="[^"]*" \/>/g,
    `<meta data-rh="true" property="og:description" content="${attr(description)}" />`,
    "og:description"
  );
  html = replaceOne(
    html,
    /<meta data-rh="true" property="og:url" content="[^"]*" \/>/g,
    `<meta data-rh="true" property="og:url" content="${attr(url)}" />`,
    "og:url"
  );
  html = replaceOne(
    html,
    /<meta data-rh="true" name="twitter:title" content="[^"]*" \/>/g,
    `<meta data-rh="true" name="twitter:title" content="${attr(route.title)}" />`,
    "twitter:title"
  );
  html = replaceOne(
    html,
    /<meta data-rh="true" name="twitter:description" content="[^"]*" \/>/g,
    `<meta data-rh="true" name="twitter:description" content="${attr(description)}" />`,
    "twitter:description"
  );
  return html;
}

function withStaticBody(html, route) {
  const build = STATIC_BODIES[route.path];
  if (!build) return html;
  return replaceOne(
    html,
    /<div id="root"><\/div>/g,
    `<div id="root"></div>\n    <noscript>${build()}</noscript>`,
    "root"
  );
}

/**
 * The sitemap is generated from the same route list, so adding a project can
 * never leave it behind the way a hand-maintained public/sitemap.xml did.
 */
function writeSitemap() {
  const priority = (path) =>
    path === "/" ? "1.0" : path.startsWith("/work/") || path === "/resume" ? "0.9" : "0.8";
  const body = ALL_ROUTES.map(
    (r) => `  <url>\n    <loc>${absoluteUrl(r.path)}</loc>\n    <priority>${priority(r.path)}</priority>\n  </url>`
  ).join("\n");
  writeFileSync(
    path.join(DIST, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    "utf8"
  );
  console.log(`  sitemap.xml with ${ALL_ROUTES.length} urls`);
}

const shell = readFileSync(SHELL, "utf8");

for (const route of PRERENDER_ROUTES) {
  const outDir = path.join(DIST, route.path.replace(/^\//, ""));
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, "index.html"), withStaticBody(buildHead(shell, route), route), "utf8");
  console.log(`  prerendered ${route.path}`);
}

// "/" is the shell itself, so it is rewritten last, after every route has been
// built from the untouched shell.
const homeShell = replaceOne(shell, /<\/head>/g, `  ${HOME_PRELOAD}\n  </head>`, "</head>");
const homeWithBody = withStaticBody(homeShell, { path: "/" });
writeFileSync(SHELL, replaceOne(homeWithBody, /<div id="root"><\/div>/g, `<div id="root">${HOME_FIRST_FRAME}</div>`, "home first frame"), "utf8");

writeSitemap();

console.log(`prerender: wrote ${PRERENDER_ROUTES.length} route(s)`);
