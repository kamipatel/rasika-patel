/*
 * No-JS fallbacks, injected by scripts/prerender.js as <noscript> blocks. Built
 * from the same data files as the React pages, so the numbers in the static
 * HTML cannot drift from the page.
 */
import { stats } from "../data/homeStats.js";
import { hero, impact, summary as snSummary } from "../data/servicenow.js";
import { hero as xpHero, proof as xpProof } from "../data/xplore.js";

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const list = (items) => `<ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;

/* index.css hides the cursor for the custom one, which needs JS, and the text
   color is set inside the React app. */
const OPEN = [
  "<style>*{cursor:auto!important}</style>",
  '<main style="color:#17301F;background:#F2F6E6;font-family:sans-serif;line-height:1.6;max-width:680px;margin:0 auto;padding:48px 24px">',
].join("");

export function homeStaticBody() {
  return [
    OPEN,
    "<h1>Rasika Patel</h1>",
    "<p>I build apps, then I get people to use them.</p>",
    list(stats.map((s) => `${s.val} ${s.label}`)),
    "</main>",
  ].join("");
}

export function servicenowStaticBody() {
  const { delivered, projected } = impact;
  return [
    OPEN,
    `<h1>${escapeHtml(hero.title)}</h1>`,
    `<p>${escapeHtml(hero.deck)}</p>`,
    `<p>${hero.meta.map(escapeHtml).join(" · ")}</p>`,
    list(hero.glance),
    `<h2>${escapeHtml(impact.label)}</h2>`,
    `<h3>${escapeHtml(delivered.label)}</h3>`,
    list([...delivered.stats.map((s) => `${s.value} ${s.label.toLowerCase()}`), delivered.outcome]),
    `<h3>${escapeHtml(projected.label)} (not measured)</h3>`,
    list(projected.stats.map((s) => `${s.value} ${s.label.toLowerCase()}`)),
    `<p>${escapeHtml(projected.note)}</p>`,
    "</main>",
  ].join("");
}

/*
 * Case study first frames. prerender.js paints one inside #root on
 * /work/servicenow and /work/xplore, so a cold visit shows the title, role and
 * 30-second summary while the JS downloads, instead of a blank page. React
 * replaces it on mount. Colors and type match each page's opening hero.
 * Plain links only, nothing that needs JS.
 */
const FRAME_CSS = `<style>
.cf{background:#F2F6E6;color:rgba(20,32,26,.92);font-family:'Outfit',sans-serif;min-height:100vh}
.cf-w{box-sizing:border-box;max-width:1200px;margin:0 auto;padding:clamp(112px,13vw,160px) clamp(20px,4vw,48px) 48px}
.cf a{color:inherit}
.cf-back{display:inline-block;font:600 14px/1 ui-monospace,monospace;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;padding:10px 20px;border:1px solid rgb(0 0 0 / .12);border-radius:100px;margin-bottom:40px}
.cf h1{margin:0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:clamp(38px,6.6vw,96px);line-height:.98;letter-spacing:-.03em;overflow-wrap:break-word}
.cf-deck{font-weight:300;font-size:clamp(19px,2vw,28px);line-height:1.4;max-width:34ch;margin:24px 0 0}
.cf-meta{font:500 15px/1.5 ui-monospace,monospace;margin:20px 0 0;max-width:70ch}
.cf h2{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:clamp(26px,3vw,34px);letter-spacing:-.02em;margin:56px 0 16px}
.cf ul{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:16px}
.cf li{background:#FBFDF4;border:2px solid #17301F;border-radius:22px;padding:20px;box-shadow:5px 5px 0 #4A6B2F;color:#17301F}
.cf li b{display:block;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:clamp(34px,4vw,48px);line-height:1}
.cf li span{display:block;font-size:17px;line-height:1.45;margin-top:8px}
</style>`;

function caseFrame({ title, deck, meta, summaryTitle, items }) {
  return [
    FRAME_CSS,
    '<main class="cf"><div class="cf-w">',
    '<a class="cf-back" href="/#work">&larr; Back</a>',
    `<h1>${escapeHtml(title)}</h1>`,
    `<p class="cf-deck">${escapeHtml(deck)}</p>`,
    `<p class="cf-meta">${meta.map(escapeHtml).join(" / ")}</p>`,
    `<h2>${escapeHtml(summaryTitle)}</h2>`,
    `<ul>${items.map((i) => `<li><b>${escapeHtml(i.big)}</b><span>${escapeHtml(i.sub)}</span></li>`).join("")}</ul>`,
    "</div></main>",
  ].join("");
}

export function servicenowFirstFrame() {
  return caseFrame({
    title: hero.title,
    deck: hero.deck,
    meta: hero.meta,
    summaryTitle: snSummary.title,
    items: snSummary.items,
  });
}

export function xploreFirstFrame() {
  return caseFrame({
    title: xpHero.title,
    deck: xpHero.deck,
    meta: [xpHero.roles.join(", "), xpHero.dates],
    summaryTitle: "In 30 seconds",
    items: xpProof.map((p) => ({ big: p.value, sub: p.label })),
  });
}
