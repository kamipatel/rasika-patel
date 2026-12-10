import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Zap } from "lucide-react";
import Reveal from "../components/Reveal";
import { Flips, PickOne } from "../components/kit";
import Seo from "../components/Seo";
import { servicenowMeta } from "../lib/routeMeta";
import { BASE_CSS } from "../components/servicenow/styles";
import { Eyebrow, Lead, PullQuote, Section } from "../components/servicenow/primitives";
import ChannelsDiagram from "../components/servicenow/ChannelsDiagram";
import TwoPaths from "../components/servicenow/TwoPaths";
import FlowCompare from "../components/servicenow/FlowCompare";
import ApplicationMockup from "../components/servicenow/ApplicationMockup";
import OnboardingMockup, { CertificationGate } from "../components/servicenow/OnboardingMockup";
import EmailCompare, { ManagerNote } from "../components/servicenow/EmailCompare";
import RatingsMockup from "../components/servicenow/RatingsMockup";
import ExpertiseNote from "../components/servicenow/ExpertiseNote";
import Timeline from "../components/servicenow/Timeline";
import ImpactStats from "../components/servicenow/ImpactStats";
import DocTiles from "../components/servicenow/DocTiles";
import {
  alsoThisSummer, application, breaking, context, dataWork, discovery, flow,
  handoff, hero, impact, lessons, acceptance, onboarding, paths, reframe,
  timeline, trust,
} from "../data/servicenow";
import { shots } from "../data/shots";

/*
 * ServiceNow case study. Each section is a label, a one-line heading, a few
 * short sentences, then a visual. All visuals live in
 * components/servicenow/; all copy lives in data/servicenow.js.
 */

const HERO_CSS = `
.sn-hero { position: relative; overflow: hidden; padding: clamp(112px, 13vw, 160px) 0 clamp(52px, 7vw, 92px); }
.sn-hero-glow { position: absolute; top: -30%; right: -10%; width: min(720px, 90vw); height: min(720px, 90vw); background: radial-gradient(circle, rgba(183,212,111, 0.10), transparent 62%); filter: blur(70px); pointer-events: none; }
.sn-back { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; font-family: var(--mono); font-size: var(--sn-small); letter-spacing: 1.5px; text-transform: uppercase; color: var(--text-mid); margin-bottom: 48px; padding: 10px 20px; border-radius: 100px; border: 1px solid var(--border); transition: color 200ms var(--mx-ease-out), background-color 200ms var(--mx-ease-out), border-color 200ms var(--mx-ease-out); }
.sn-h1 { font-family: var(--display); font-weight: 800; font-size: clamp(38px, 7vw, 88px); letter-spacing: -0.04em; line-height: 0.98; color: var(--text-light); margin: 18px 0 26px; max-width: 980px; }
.sn-deck { font-family: var(--body); font-weight: 300; font-size: clamp(19px, 2.4vw, 28px); line-height: 1.4; color: var(--text-light); max-width: 760px; margin: 0; }
.sn-meta { display: flex; flex-wrap: wrap; gap: 6px 12px; margin: 30px 0 0; padding: 0; list-style: none; font-family: var(--mono); font-size: var(--sn-small); letter-spacing: 0.1em; line-height: 1.6; text-transform: uppercase; color: var(--text-dim); }
.sn-meta li:not(:last-child)::after { content: "\\00B7"; margin-left: 12px; }
.sn-tldr { padding: 8px 0 24px; }
.sn-tldr-title { font-family: var(--display); font-weight: 800; font-size: clamp(26px, 3vw, 34px); letter-spacing: -0.02em; margin: 0 0 16px; color: var(--text-light); }
.sn-tldr-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin: 0; }
.sn-tldr-grid > div { background: var(--mx-foam); border: 2px solid var(--mx-ink); border-radius: 22px; padding: 20px; box-shadow: 5px 5px 0 var(--mx-leaf); }
.sn-tldr-grid dt { font-family: var(--mono); font-size: 13px; font-weight: 700; color: var(--accent); margin-bottom: 8px; }
.sn-tldr-grid dd { margin: 0; font-family: var(--body); font-size: 17px; line-height: 1.45; color: var(--mx-ink); }
.sn-more { margin: 24px 0; }
.sn-more > summary { list-style: none; cursor: pointer; display: flex; flex-wrap: wrap; align-items: baseline; gap: 12px; padding-top: 20px; padding-bottom: 20px; border-top: 2px solid var(--mx-ink); border-bottom: 2px solid var(--mx-ink); font-family: var(--display); font-weight: 800; font-size: clamp(22px, 2.4vw, 28px); color: var(--mx-ink); }
.sn-more > summary::-webkit-details-marker { display: none; }
.sn-more > summary::before { content: "+"; font-family: var(--mono); width: 1.2em; }
.sn-more[open] > summary::before { content: "\\2212"; }
.sn-more > summary small { font-family: var(--body); font-weight: 400; font-size: 16px; opacity: .75; }
.sn-more > summary:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 2px; }
@media (max-width: 820px) { .sn-tldr-grid { grid-template-columns: minmax(0, 1fr); } }
.sn-slides { padding: 24px 0 32px; }
.sn-slides-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin: 0; padding: 0; list-style: none; }
.sn-slide { margin: 0; background: var(--mx-foam); border: 2px solid var(--mx-ink); border-radius: 22px; padding: 10px; box-shadow: 5px 5px 0 var(--mx-leaf); }
.sn-slide img { display: block; width: 100%; height: auto; aspect-ratio: 1512 / 850; object-fit: cover; border-radius: 12px; border: 1px solid rgb(0 0 0 / 0.12); }
.sn-slide-link { display: block; border-radius: 12px; }
.sn-slide-link:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 3px; }
.sn-slide figcaption { font-family: var(--body); font-size: 16px; line-height: 1.4; color: var(--mx-ink); padding: 12px 6px 4px; }
@media (max-width: 820px) { .sn-slides-grid { grid-template-columns: minmax(0, 1fr); } }
`;

function Hero() {
  return (
    <header className="sn-hero">
      <div className="sn-hero-glow" aria-hidden="true" />
      <div className="sn-wrap" style={{ position: "relative" }}>
        <Link to="/#work" aria-label="Back to work" className="sn-back clickable">&larr; Back</Link>
        <Eyebrow>{hero.label}</Eyebrow>
        <h1 className="sn-h1">{hero.title}</h1>
        <p className="sn-deck">{hero.deck}</p>
        <ul className="sn-meta">{hero.meta.map((m) => <li key={m}>{m}</li>)}</ul>
        <ul className="sn-glance" aria-label="At a glance">
          {hero.glance.map((g) => <li key={g}>{g}</li>)}
        </ul>
      </div>
    </header>
  );
}

function InsightGrid({ reduced }) {
  return (
    <div className="sn-visual">
      <Flips hint="Why" items={discovery.insights.map((i) => ({ title: i.title, back: i.detail }))} />
      <Reveal delay={0.1} reduced={reduced}>
        <p className="sn-callout">
          <Zap size={18} aria-hidden="true" />
          <span><strong>{discovery.quickWin.label}</strong> {discovery.quickWin.text}</span>
        </p>
      </Reveal>
    </div>
  );
}

function RootCauses() {
  return (
    <div className="sn-visual">
      <PickOne label="Root causes" items={breaking.columns.map((c) => ({ title: c.name, text: c.detail }))} />
    </div>
  );
}

function Reframe({ reduced }) {
  return (
    <Section id="reframe" label={reframe.label} reduced={reduced}>
      <Reveal delay={0.05} reduced={reduced}>
        <p className="sn-statement">{reframe.statement}</p>
      </Reveal>
      <div className="sn-visual">
        <PickOne
          label="What the new model adds"
          items={reframe.points.map((p) => ({ title: p.split(" ")[0], text: p }))}
        />
      </div>
    </Section>
  );
}

function Lessons() {
  return (
    <div className="sn-visual">
      <Flips hint="Why" items={lessons.items.map((l) => ({ title: l.title, back: l.detail || breaking.lead }))} />
    </div>
  );
}

/* The full build, one visual at a time. */
function BuildTabs({ reduced }) {
  const TABS = [
    { id: "paths", label: "Two ways in", node: <TwoPaths data={paths} reduced={reduced} /> },
    { id: "flow", label: "New flow", node: <FlowCompare data={flow} reduced={reduced} /> },
    { id: "application", label: "Application", node: <ApplicationMockup data={application} reduced={reduced} /> },
    { id: "onboarding", label: "Onboarding", node: <><OnboardingMockup data={onboarding} reduced={reduced} /><CertificationGate gate={onboarding.gate} reduced={reduced} /></> },
    { id: "acceptance", label: "Emails", node: <><EmailCompare before={acceptance.before} after={acceptance.after} reduced={reduced} /><ManagerNote manager={acceptance.manager} reduced={reduced} /></> },
    { id: "trust", label: "Ratings", node: <RatingsMockup data={trust} reduced={reduced} /> },
    { id: "data", label: "Data work", node: <ExpertiseNote data={dataWork} reduced={reduced} /> },
    { id: "timeline", label: "Timeline", node: <Timeline phases={timeline.phases} reduced={reduced} /> },
    { id: "handoff", label: "Handoff", node: <DocTiles docs={handoff.docs} reduced={reduced} /> },
  ];
  const [tab, setTab] = useState("flow");
  const cur = TABS.find((t) => t.id === tab);
  return (
    <section id="build" aria-labelledby="build-title" className="sn-section">
      <div className="sn-wrap">
        <Eyebrow>The build</Eyebrow>
        <h2 id="build-title" className="sn-h2">Tap through what I made.</h2>
        <div className="kit sn-visual">
          <div className="kit-pick-row" role="group" aria-label="Parts of the build">
            {TABS.map((t) => (
              <button key={t.id} type="button" className="kit-pick-btn" aria-pressed={t.id === tab} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>
        </div>
        <div key={tab} aria-live="polite">{cur.node}</div>
      </div>
    </section>
  );
}

function AlsoThisSummer({ reduced }) {
  return (
    <Reveal delay={0.05} reduced={reduced}>
      <ul className="sn-also sn-visual">
        {alsoThisSummer.items.map((item) => (
          <li key={item.kind}>
            <p className="sn-label">{item.kind}</p>
            <p className="sn-body">{item.text}</p>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

export default function ServiceNowCaseStudy() {
  const reduced = !!useReducedMotion();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <motion.div
      className="sn"
      initial={{ opacity: 0, y: reduced ? 0 : 30 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduced ? 0 : -20 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <Seo {...servicenowMeta()} />
      <style>{BASE_CSS + HERO_CSS}</style>

      <main id="main" style={{ minHeight: "100vh", paddingBottom: "80px" }}>
        <Hero />

        {/* In 30 seconds: the whole case for a recruiter who reads nothing else */}
        <section aria-labelledby="sn-tldr-title" className="sn-tldr">
          <div className="sn-wrap">
            <h2 id="sn-tldr-title" className="sn-tldr-title">In 30 seconds</h2>
            <Flips
              hint="More"
              items={[
                { big: "~450", sub: "speaker profiles, 90 to 95% dormant", backLabel: "The problem", back: "Coordinators worked around the platform to find experts for C-suite briefings." },
                { big: "15+", sub: "interviews, 4 root causes", backLabel: "What I did", back: "Moved the Bureau from open nomination to an application, with an 8-step onboarding flow and 5 lifecycle emails." },
                { big: "~10", sub: "directors endorsed it", backLabel: "What happened", back: "I presented in July. They handed it to the internal tech team to build." },
              ]}
            />
          </div>
        </section>

        {/* Real slides from the final presentation, beside the rebuilt mockups below */}
        <section aria-labelledby="sn-slides-title" className="sn-slides">
          <div className="sn-wrap">
            <h2 id="sn-slides-title" className="sn-tldr-title">From my final presentation</h2>
            <ul className="sn-slides-grid">
              {shots.servicenow.slides.map((s) => (
                <li key={s.src}>
                  <figure className="sn-slide">
                    <a href={s.src} target="_blank" rel="noopener" className="sn-slide-link clickable" aria-label={`${s.caption}, open full size in a new tab`}>
                      <img src={s.src} alt={s.alt} width="1512" height="850" loading="lazy" decoding="async" />
                    </a>
                    <figcaption>{s.caption}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Section id="context" label={context.label} heading={context.heading} reduced={reduced}>
          <ChannelsDiagram data={context.channels} reduced={reduced} />
        </Section>

        <Section id="discovery" label={discovery.label} heading={discovery.heading} reduced={reduced}>
          <PullQuote reduced={reduced}>{discovery.pull}</PullQuote>
          <InsightGrid reduced={reduced} />
        </Section>

        <Section id="breaking" label={breaking.label} heading={breaking.heading} reduced={reduced}>
          <RootCauses reduced={reduced} />
        </Section>

        <Reframe reduced={reduced} />

        <Section id="impact" label={impact.label} reduced={reduced}>
          <ImpactStats delivered={impact.delivered} projected={impact.projected} reduced={reduced} />
        </Section>

        <BuildTabs reduced={reduced} />

        <Section id="lessons" label={lessons.label} reduced={reduced}>
          <Lessons reduced={reduced} />
        </Section>

        <Section id="also" label={alsoThisSummer.label} reduced={reduced}>
          <AlsoThisSummer reduced={reduced} />
          <Reveal delay={0.1} reduced={reduced}>
            <div className="sn-footer">
              <Link to="/#work" className="clickable is-primary">More work</Link>
              <Link to="/#contact" className="clickable is-ghost">Get in touch</Link>
            </div>
          </Reveal>
        </Section>
      </main>
    </motion.div>
  );
}
