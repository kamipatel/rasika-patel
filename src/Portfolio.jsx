/*
 * DESIGN RULES: DO NOT:
 * - Use "Hello, I'm" or "Hi, I'm" intros
 * - Use numbered sections (01, 02, 03)
 * - Use left-text right-portrait hero splits
 * - Use purple/blue gradients on dark backgrounds
 * - Use simple pill/badge tags for skills
 * - Use vertical timelines with dots and lines
 * - Use uniform card grids where every card looks identical
 * - Use generic subtitles like "Builder" / "Creator" / "Innovator"
 * - Use the same border-radius on everything
 * - Use cookie-cutter hover effects (scale 1.05 + shadow)
 *
 * INSTEAD:
 * - Break the grid: overlap elements, use asymmetry
 * - Mix scales dramatically: one huge element next to tiny details
 * - Use editorial typography: vary weights, sizes, and spacing
 *   within the same section
 * - Make each project feel different, not templated
 * - Use whitespace as a design element, not just padding
 * - Let the content dictate the layout, not a repeating pattern
 * - Reference magazine layouts, fashion sites, and agency portfolios
 *   not developer templates
 */
import { 
  useEffect, 
  useState, 
  useMemo, 
  useRef, 
  useCallback,
  useLayoutEffect
} from "react";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { Link } from "react-router-dom";
import { projects } from "./data/projects";
import Seo from "./components/Seo";
import { homeMeta } from "./lib/routeMeta";
import Reveal from "./components/Reveal";
import LiveTicket from "./components/LiveTicket";
import OrderHero from "./components/OrderHero";
import PourScroll from "./components/PourScroll";
import useLowPower from "./lib/useLowPower";
import AboutLabel from "./components/AboutLabel";
import SkillsOrder from "./components/SkillsOrder";
import PickupWindow from "./components/PickupWindow";
import WorkMenu from "./components/WorkMenu";
import Decisions from "./components/Decisions";

const STABLE_ICON_SLUGS = [
  "react", 
  "javascript", 
  "python", 
  "openai", 
  "openjdk", 
  "postgresql",
  "figma",
  "canva",
  "html5",
  "css3",
  "supabase",
  "anthropic",
  "googlegemini",
  "perplexity",
  "qualtrics",
  "nextdotjs",
  "vercel",
  "git",
];

/* ─── hooks ─── */
const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    setMatches(mql.matches);
    const handler = (e) => setMatches(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);
  return matches;
};

/* ─── data ─── */
const HERO_NAME_GRADIENT = {
  background: "linear-gradient(135deg, #B7D46F, #7FA650, #E3EBA6)",
  backgroundSize: "200% 200%", animation: "gradShift 6s ease infinite",
  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
};

/* ─── animation helpers ─── */
/* Same 500ms ease-out reveal as lib/animation.js. */
const springConfig = { duration: 0.5, ease: [0.23, 1, 0.32, 1] };

/* ─── components ─── */

function SplitReveal({ text, style = {}, charDelay = 0.035, baseDelay = 0, reduced = false }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  if (reduced) {
    return (
      <motion.span
        ref={ref}
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.01 }}
        style={{ display: "inline-block", ...style }}
      >
        {text}
      </motion.span>
    );
  }

  return (
    <span ref={ref} style={{ display: "inline-block", ...style }}>
      {text.split("").map((c, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: "105%" }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: "105%" }}
          transition={{
            type: "spring",
            stiffness: 60,
            damping: 20,
            delay: baseDelay + i * charDelay,
          }}
          style={{
            display: "inline-block",
            whiteSpace: c === " " ? "pre" : "normal",
          }}
        >
          {c === " " ? "\u00A0" : c}
        </motion.span>
      ))}
    </span>
  );
}

function SkillRow({ group, index, reduced, isMobile }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.08 });
  return (
    <motion.div
      ref={ref}
      className="skill-grid"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={isInView ? { opacity: 1, y: 0 } : undefined}
      transition={reduced ? { duration: 0.01 } : { ...springConfig, delay: index * 0.07 }}
      style={{
        display: "grid", 
        gridTemplateColumns: isMobile ? "1fr" : "180px 1fr", 
        gap: isMobile ? "12px" : "20px", 
        alignItems: isMobile ? "start" : "center",
        padding: isMobile ? "20px 0" : "24px 0", 
        borderBottom: "1px solid var(--border)",
      }}
    >
      <span style={{
        fontFamily: "var(--mono)", fontSize: "14px", letterSpacing: "2.5px",
        textTransform: "uppercase", color: "var(--accent)", fontWeight: 700,
      }}>{group.label}</span>
      <motion.div
        style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: reduced ? 0 : 0.04 } },
        }}
      >
        {group.items.map((s) => (
          <SkillChip key={s} name={s} reduced={reduced} />
        ))}
      </motion.div>
    </motion.div>
  );
}

function SkillChip({ name, reduced }) {
  return (
    <motion.span
      variants={
        reduced
          ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.01 } } }
          : { hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: springConfig } }
      }
      whileHover={reduced ? undefined : { background: "var(--surface-hover)", borderColor: "var(--accent)", y: -2 }}
      style={{
        display: "inline-block",
        fontFamily: "var(--mono)", fontSize: "15px", fontWeight: 500,
        letterSpacing: "0.2px",
        color: "var(--text-light)",
        cursor: "default",
        padding: "10px 24px",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "100px",
        backdropFilter: "blur(4px)",
      }}
    >
      {name}
    </motion.span>
  );
}

function DrawLine({ reduced }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <motion.div
      ref={ref}
      initial={{ scaleX: 0 }}
      animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
      transition={reduced ? { duration: 0.01 } : { ...springConfig }}
      style={{
        height: "1px",
        background: "var(--border)",
        transformOrigin: "left",
      }}
    />
  );
}

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      style={{
        position: "fixed", top: 0, left: 0, right: 0, height: "3px",
        background: "var(--accent)", transformOrigin: "0%", scaleX,
        zIndex: 200,
      }}
    />
  );
}

/*
 * html has scroll-behavior: smooth, so a page's scrollTo(0, 0) on mount glides
 * up from the About section. Jumping in the commit that swaps the route puts
 * the linked page at the top before its first paint, and leaves the homepage
 * in place while it fades out.
 */
function AboutLink({ to, children }) {
  const clicked = useRef(false);

  useLayoutEffect(() => () => {
    if (clicked.current) window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <Link to={to} className="about-link" onClick={() => { clicked.current = true; }}>
      {children}
    </Link>
  );
}

/* ─── main ─── */
export default function Portfolio({ theme = "dark" }) {
  const [, setPearls] = useState(0);
  const [, setHeroPearls] = useState(0);
  const [formStatus, setFormStatus] = useState("idle");

  const prefersReduced = useReducedMotion();
  const reduced = !!prefersReduced;
  const isMobile = useMediaQuery("(max-width: 768px)");
  const lowPower = useLowPower();

  const featuredProjects = useMemo(() => projects.filter((p) => p.featured && !p.hideFromGrid), []);

  return (
    <motion.div
      key="main-content"
      initial={false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Seo {...homeMeta()} />

      {/* Scroll progress bar */}
      {!reduced && <ScrollProgressBar />}

      {/* pour scroll: the page fills with matcha as you scroll */}
      <PourScroll still={reduced || lowPower} />

      {/* grain overlay: hidden on mobile, reduced in light mode */}
      {!isMobile && (
        <div style={{
          position: "fixed", inset: "-50%", width: "200%", height: "200%",
          background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.025'/%3E%3C/svg%3E")`,
          pointerEvents: "none", zIndex: 9999, animation: "grain 5s steps(6) infinite",
          opacity: theme === "light" ? 0.15 : 0.55,
        }} />
      )}

      <main id="main" tabIndex={-1} style={{ outline: "none" }}>
        <OrderHero onPearl={() => setHeroPearls((n) => Math.min(n + 1, 6))} />
        {!isMobile && <LiveTicket isMobile={isMobile} />}

        {/* About: the cup label */}
        <div data-theme="dark" data-block="about" style={{ background: "var(--bg)", color: "var(--text-light)", position: "relative", zIndex: 10 }}>
        <section id="about" className="cup-pad" aria-label="About section" style={{ padding: "clamp(60px, 8vw, 96px) clamp(24px, 6vw, 80px) clamp(36px, min(5vw, 7vh), 72px)", maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 10 }}>
          <Reveal reduced={reduced}>
            <h2 style={{ fontFamily: "var(--display)", fontSize: "clamp(34px, 6vw, 64px)", fontWeight: 800, lineHeight: 1.02, letterSpacing: "-1.5px", margin: "0 0 40px", maxWidth: "18ch", overflowWrap: "break-word" }}>
              I build the product,{" "}
              <span style={{ color: "var(--text-dim)" }}>not just the campaign.</span>
            </h2>
          </Reveal>
          <AboutLabel />
        </section></div>

        {/* Decisions: the calls I made, for PM and marketing readers */}
        <div data-theme="light" data-block="decisions" style={{ background: "var(--mx-milk)", color: "var(--text-light)", position: "relative", zIndex: 10 }}>
        <section id="decisions" data-cup-avoid aria-labelledby="decisions-title" style={{ padding: "clamp(40px, min(6vw, 8vh), 88px) clamp(24px, 6vw, 80px)", maxWidth: "1400px", margin: "0 auto", position: "relative", zIndex: 10 }}>
          <Reveal reduced={reduced}>
            <h2 id="decisions-title" style={{ fontFamily: "var(--display)", fontSize: "clamp(34px, 6vw, 64px)", fontWeight: 800, lineHeight: 1.02, letterSpacing: "-1.5px", margin: "0 0 14px", maxWidth: "18ch", overflowWrap: "break-word" }}>
              The calls I made.
            </h2>
            <p style={{ margin: 0, maxWidth: "46ch", fontFamily: "var(--body)", fontSize: 19, lineHeight: 1.5 }}>
              Every one started with a number. Tap one for the detail.
            </p>
          </Reveal>
          <Decisions />
        </section></div>

        {/* Work: the menu board */}
        <div data-theme="light" data-block="work" style={{ background: "var(--mx-oat)", color: "var(--text-light)", position: "relative", zIndex: 10 }}>
        <section id="work" aria-label="Work section" style={{ padding: "clamp(36px, min(5vw, 7vh), 72px) 0 clamp(60px, 8vw, 96px)", position: "relative", zIndex: 10 }}>
          <div style={{ padding: "0 clamp(24px, 6vw, 80px)", maxWidth: "1200px", margin: "0 auto 32px" }}>
            <Reveal reduced={reduced}>
              <h2 style={{ fontFamily: "var(--display)", fontSize: "clamp(34px, 6vw, 64px)", fontWeight: 800, lineHeight: 1.02, letterSpacing: "-1.5px", margin: 0, maxWidth: "18ch", overflowWrap: "break-word" }}>
                The menu: selected work.
              </h2>
            </Reveal>
          </div>
          <WorkMenu projects={featuredProjects} still={reduced || lowPower} />
        </section></div>

        {/* Skills: the customizer */}
        <div data-theme="light" data-block="skills" style={{ background: "var(--mx-lime)", color: "var(--text-light)", position: "relative", zIndex: 10 }}>
        <section id="skills" className="cup-pad" aria-label="Skills section" style={{ padding: "clamp(60px, 8vw, 96px) clamp(24px, 6vw, 80px)", maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 10 }}>
          <Reveal reduced={reduced}>
            <h2 style={{ fontFamily: "var(--display)", fontSize: "clamp(34px, 6vw, 64px)", fontWeight: 800, lineHeight: 1.02, letterSpacing: "-1.5px", margin: "0 0 20px", maxWidth: "18ch", overflowWrap: "break-word" }}>
              Build your order.
            </h2>
          </Reveal>
          {/* range plus depth in one line: four fields, each tied to a project already on the site */}
          <p className="sk-range">
            <span><b>Marketing</b> <Link to="/work/servicenow">ServiceNow</Link></span>
            <span><b>Product</b> <Link to="/work/xplore">Xplore Austin</Link></span>
            <span><b>Design</b> <Link to="/projects/center-for-integrated-design">Center for Integrated Design</Link></span>
            <span><b>AI</b> <Link to="/work/xplore">Xplore, built with Claude Code</Link></span>
          </p>
          <SkillsOrder />
        </section></div>

        {/* Contact: the pickup window */}
        <div data-theme="dark" data-block="contact" style={{ background: "var(--bg)", color: "var(--text-light)", position: "relative", zIndex: 10 }}>
        <section id="contact" className="cup-pad" aria-label="Contact section" style={{ padding: "clamp(40px, 6vw, 80px) clamp(24px, 6vw, 80px) clamp(60px, 8vw, 100px)", maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 10 }}>
          <PickupWindow />
        </section></div>

      </main>

      {/* FOOTER */}
      <Reveal reduced={reduced}>
        <footer style={{ padding: "28px clamp(24px, 6vw, 80px)", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontFamily: "var(--display)", fontSize: "15px", fontWeight: 800 }}>
              <span style={{ color: "var(--accent)" }}>R</span>P
            </span>
            <span style={{ fontFamily: "var(--body)", fontSize: "14px", color: "var(--text-dim)" }}>© 2026 Rasika Patel</span>
          </div>
        </footer>
      </Reveal>
      {isMobile && <div aria-hidden="true" style={{ height: 64 }} />}
    </motion.div>
  );
}
