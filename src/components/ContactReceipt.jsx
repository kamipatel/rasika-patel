import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { Receipt } from "./ReceiptScroll";

/*
 * The final bill: the receipt that used to print on a pinned scroll now
 * prints once when Contact comes into view - the ingredient list of the
 * drink the page just built.
 */
export default function ContactReceipt({ isMobile }) {
  const reduced = !!useReducedMotion();
  return (
    <>
    <div style={{ display: "flex", justifyContent: "center", marginBottom: "clamp(32px, 5vw, 56px)" }}>
      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: -70 }}
        whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
        style={{ width: "100%", maxWidth: isMobile ? 360 : 400 }}
      >
        <Receipt p={1} all compact={isMobile} />
      </motion.div>
    </div>
    {/* Quiet link to past versions of the site (not in the main nav) */}
    <p className="ar-quiet"><Link to="/archive">Previous versions of this site</Link></p>
    </>
  );
}
