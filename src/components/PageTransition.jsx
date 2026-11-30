import { AnimatePresence, motion, PresenceContext, useReducedMotion } from "framer-motion";

/*
 * One calm fade between routes: a short exit, then a slightly longer enter,
 * opacity only so nothing moves or shifts. The pages' own enter and exit
 * animations are switched off (PresenceContext null here, and the
 * `.route-shell > *` rule in ideas.css), so there is a single transition
 * instead of three stacked ones.
 *
 * initial={false} keeps the first load, and prerendered HTML, fully visible.
 * Under reduced motion there is no fade and routes swap instantly.
 * Hash links are untouched: useHashScroll in App.jsx polls for the target, so
 * it still finds it once the new page mounts, and Lenis is not involved.
 */
const EASE = [0.23, 1, 0.32, 1];

export default function PageTransition({ routeKey, children }) {
  const reduced = !!useReducedMotion();
  if (reduced) {
    return <div className="route-shell" key={routeKey}>{children}</div>;
  }
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        className="route-shell"
        key={routeKey}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.26, ease: EASE } }}
        exit={{ opacity: 0, transition: { duration: 0.14, ease: EASE } }}
      >
        <PresenceContext.Provider value={null}>{children}</PresenceContext.Provider>
      </motion.div>

    </AnimatePresence>
  );
}
