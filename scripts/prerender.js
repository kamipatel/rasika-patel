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
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { ALL_ROUTES, PRERENDER_ROUTES } from "../src/lib/routeMeta.js";
import { absoluteUrl } from "../src/lib/site.js";
import { homeStaticBody, servicenowStaticBody, servicenowFirstFrame, xploreFirstFrame } from "../src/lib/staticBodies.js";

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
const HOME_PRELOAD = '<link rel="preload" as="image" href="/hero-me.webp" imagesrcset="/hero-me-760.webp 511w, /hero-me.webp 753w" imagesizes="(max-width: 760px) 240px, 350px" fetchpriority="high" />';

/*
 * A static first frame for the homepage hero, painted inside #root before the
 * JS arrives. It matches the React hero's opening state (outlined name, line,
 * two buttons, the latte), so when React mounts and replaces it the name just
 * starts pouring. Nothing in it is interactive beyond plain links.
 */
const HOME_FIRST_FRAME = `<style>
.pf{background:#CBD981;color:#17301F;font-family:'Outfit',sans-serif}
.pf-w{box-sizing:border-box;max-width:1400px;margin:0 auto;min-height:min(100dvh,880px);padding:104px clamp(24px,4.5vw,64px) 56px;display:grid;grid-template-columns:minmax(0,1fr) minmax(340px,400px) minmax(300px,340px);gap:clamp(28px,3vw,44px);align-items:center}
.pf h1{margin:0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:clamp(52px,5.2vw,80px);line-height:.94;letter-spacing:-.045em;color:transparent;-webkit-text-stroke:1.5px #17301F}
.pf h1 small{display:block;font:600 20px/1.3 'Outfit',sans-serif;letter-spacing:0;color:#17301F;-webkit-text-stroke:0;margin-bottom:14px}
.pf h1 span{display:block}
.pf p{font-size:20px;line-height:1.4;max-width:30ch;margin:20px 0 0}
.pf-l{display:flex;gap:6px 20px;flex-wrap:wrap}.pf-l a{color:#17301F;font-weight:600;font-size:16px;text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:4px;padding:10px 0}
.pf-r{position:relative;height:clamp(440px,58vh,560px);padding-bottom:44px;box-sizing:border-box;display:flex;justify-content:flex-start;align-items:flex-end}
.pf-r img{position:relative;z-index:0;height:100%;width:auto;margin-left:calc((clamp(440px,58vh,560px) - 44px)*-.188)}
.pf-g{position:relative;z-index:1;height:100%;width:clamp(190px,15vw,236px);border:4px solid #17301F;border-top-width:0;border-radius:6px 6px 52px 52px;overflow:hidden;background:rgba(251,253,244,.55)}
.pf-g i{position:absolute;inset:0;background:#4A6B2F;transform-origin:bottom;transform:scaleY(.82)}
.pf-g b{position:absolute;left:0;right:0;bottom:0;height:34%;background:rgba(251,253,244,.72)}
.pf-c{min-height:420px}
@media (max-width:1099px){.pf-w{grid-template-columns:minmax(0,1fr) minmax(260px,340px)}.pf-c{display:none}}
@media (max-width:760px){.pf-w{grid-template-columns:minmax(0,1fr);padding:92px 20px 40px;gap:24px;min-height:0}.pf h1{font-size:clamp(48px,14vw,64px)}.pf-r{height:min(96vw,400px);margin-top:60px;justify-content:center}.pf-g{width:min(42vw,170px)}.pf-r img{margin-left:calc((min(96vw,400px) - 44px)*-.188)}}
@media (prefers-reduced-motion:reduce){.pf h1{color:#17301F;-webkit-text-stroke:0}}
</style><section class="pf" aria-label="Hero section"><div class="pf-w"><div><h1><small>Hi, I’m Rasika Patel, a marketing junior at UT Austin.</small><span>What can I</span><span>make you?</span></h1><p>I build apps, then I get people to use them. Looking for a summer 2027 internship.</p><p class="pf-l"><a href="#work">Selected work</a><a href="/resume">Résumé</a></p></div><div class="pf-r" aria-hidden="true"><div class="pf-g"><i></i><b></b></div><img src="/hero-me.webp" srcset="/hero-me-760.webp 511w, /hero-me.webp 753w" sizes="(max-width: 760px) 240px, 350px" alt="" width="753" height="1120"></div><div class="pf-c"></div></div></section>`;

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
  if (route.noindex) {
    html = replaceOne(html, /<\/head>/g, `  <meta name="robots" content="noindex" />\n  </head>`, "</head>");
  }
  return html;
}

/*
 * Case study first frames: painted inside #root so a cold visit to a case link
 * shows its title, role and summary at once, not a blank screen while the JS
 * loads. Each route also preloads its lazy page chunk and that chunk's imports,
 * so the real page arrives in one round trip instead of two.
 */
const CASE_FRAMES = {
  "/work/servicenow": { frame: servicenowFirstFrame, chunk: "ServiceNowCaseStudy" },
  "/work/xplore": { frame: xploreFirstFrame, chunk: "XploreCaseStudy" },
};

const ASSETS = path.join(DIST, "assets");

/** The chunk file for a lazy page, plus every chunk it imports, recursively. */
function chunkGraph(name) {
  const files = readdirSync(ASSETS);
  const entry = files.find((f) => f.startsWith(`${name}-`) && f.endsWith(".js"));
  if (!entry) throw new Error(`prerender: no built chunk for ${name}`);
  const seen = new Set();
  const visit = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const src = readFileSync(path.join(ASSETS, file), "utf8");
    for (const m of src.matchAll(/from\s*"\.\/([^"]+\.js)"/g)) visit(m[1]);
  };
  visit(entry);
  return [...seen];
}

function withCaseFrame(html, route) {
  const spec = CASE_FRAMES[route.path];
  if (!spec) return html;
  const preloads = chunkGraph(spec.chunk)
    .filter((f) => !html.includes(`/assets/${f}"`))
    .map((f) => `<link rel="modulepreload" crossorigin href="/assets/${f}" />`)
    .join("\n    ");
  html = replaceOne(html, /<\/head>/g, `  ${preloads}\n  </head>`, "</head>");
  return replaceOne(html, /<div id="root"><\/div>/g, `<div id="root">${spec.frame()}</div>`, "case first frame");
}

function withStaticBody(html, route) {
  const build = STATIC_BODIES[route.path];
  if (!build) return html;
  return replaceOne(
    html,
    /<\/body>/g,
    `  <noscript>${build()}</noscript>\n  </body>`,
    "</body>"
  );
}

/**
 * The sitemap is generated from the same route list, so adding a project can
 * never leave it behind the way a hand-maintained public/sitemap.xml did.
 */
function writeSitemap() {
  const priority = (path) =>
    path === "/" ? "1.0" : path.startsWith("/work/") || path === "/resume" ? "0.9" : "0.8";
  const body = ALL_ROUTES.filter((r) => !r.noindex).map(
    (r) => `  <url>\n    <loc>${absoluteUrl(r.path)}</loc>\n    <priority>${priority(r.path)}</priority>\n  </url>`
  ).join("\n");
  writeFileSync(
    path.join(DIST, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    "utf8"
  );
  console.log(`  sitemap.xml with ${ALL_ROUTES.filter((r) => !r.noindex).length} urls`);
}

const shell = readFileSync(SHELL, "utf8");

for (const route of PRERENDER_ROUTES) {
  const outDir = path.join(DIST, route.path.replace(/^\//, ""));
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, "index.html"), withStaticBody(withCaseFrame(buildHead(shell, route), route), route), "utf8");
  console.log(`  prerendered ${route.path}`);
}

// "/" is the shell itself, so it is rewritten last, after every route has been
// built from the untouched shell.
const homeShell = replaceOne(shell, /<\/head>/g, `  ${HOME_PRELOAD}\n  </head>`, "</head>");
const homeWithBody = withStaticBody(homeShell, { path: "/" });
writeFileSync(SHELL, replaceOne(homeWithBody, /<div id="root"><\/div>/g, `<div id="root">${HOME_FIRST_FRAME}</div>`, "home first frame"), "utf8");

writeSitemap();

console.log(`prerender: wrote ${PRERENDER_ROUTES.length} route(s)`);
