import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { useReducedMotion, MotionConfig } from "framer-motion";
import Lenis from "./vendor/lenis.mjs";
import ClickSpark from "./components/bits/ClickSpark";
import Portfolio from "./Portfolio";
import NotFound from "./pages/NotFound";
/* Inner pages load on demand so the home page ships less JavaScript. */
const ProjectPage = lazy(() => import("./components/ProjectPage"));
const ResumePage = lazy(() => import("./components/ResumePage"));
const XploreCaseStudy = lazy(() => import("./pages/XploreCaseStudy"));
const ServiceNowCaseStudy = lazy(() => import("./pages/ServiceNowCaseStudy"));
const ArchivePage = lazy(() => import("./pages/ArchivePage"));
import PortfolioNav from "./components/PortfolioNav";
import PageTransition from "./components/PageTransition";
import { useHashScroll } from "./lib/useHashScroll";

const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(query);
    setMatches(mql.matches);
    const handler = (e) => setMatches(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);
  return matches;
};

/* Keeps a case study's static first frame up until its chunk arrives (main.jsx
   captures it). It only shows on the route it was rendered for, so it can
   cover more than one suspense on that page but never a different page. */
function RouteFallback() {
  const { pathname } = useLocation();
  const frame = typeof window !== "undefined" ? window.__firstFrame : "";
  if (frame && pathname.replace(/\/$/, "") === window.__firstFramePath) {
    return <div dangerouslySetInnerHTML={{ __html: frame }} />;
  }
  return <div style={{ minHeight: "100vh" }} />;
}

export default function App() {
  const [theme, setTheme] = useState("light");
  const [scrollY, setScrollY] = useState(0);
  const [activeNav, setActiveNav] = useState("hero");

  const location = useLocation();

  const isMobile = useMediaQuery("(max-width: 768px)");
  const reduced = !!useReducedMotion();

  useHashScroll(location.hash);

  /* Smooth inertial scrolling (lenis), desktop + full motion only. Exposed on
     window.__lenis so useHashScroll can route anchor jumps through it. */
  useEffect(() => {
    if (isMobile || reduced) return undefined;
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    window.__lenis = lenis;
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a) return;
      const el = document.querySelector(a.getAttribute("href"));
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -72 });
    };
    document.addEventListener("click", onClick);
    let raf;
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, [isMobile, reduced]);


  // Theme effect

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  // Scroll tracking
  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active nav section tracking
  useEffect(() => {
    const ids = ["hero", "about", "work", "skills", "contact"];
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveNav(e.target.id);
        }),
      { threshold: 0.1, rootMargin: "-10% 0px -10% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });

    return () => obs.disconnect();
  }, [location]);



  return (
    /* reducedMotion="user": every Framer Motion animation (nav, menus, previews,
       loops) drops its transform motion when the visitor asks for less motion.
       The CSS reduce rule in index.css can't reach these JS animations. */
    <MotionConfig reducedMotion="user">
    <div style={{ background: "var(--bg)", color: "var(--text-light)", minHeight: "100vh", overflowX: "clip" }}>

      <a href="#main" className="skip-link">Skip to content</a>

      {/* Nav */}
      <PortfolioNav activeNav={activeNav} />

      {/* Routes with one calm fade between pages (PageTransition); ClickSpark adds a matcha spark burst on clicks/taps */}
      <ClickSpark sparkColor="#3F6B21" sparkSize={9} sparkRadius={24} sparkCount={7} duration={430}>
      <PageTransition routeKey={location.pathname}>
        <Suspense fallback={<RouteFallback />}>
        <Routes location={location}>
          <Route
            path="/"
            element={<Portfolio theme={theme} />}
          />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="/work/xplore" element={<XploreCaseStudy />} />
          <Route path="/work/servicenow" element={<ServiceNowCaseStudy />} />
          <Route path="/projects/:slug" element={<ProjectPage />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </PageTransition>
      </ClickSpark>
    </div>
    </MotionConfig>
  );

}
