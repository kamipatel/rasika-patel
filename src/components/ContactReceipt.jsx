import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { Receipt } from "./ReceiptScroll";

/*
 * The final bill. When Contact comes into view the receipt feeds up out of a
 * till slot in short steps, header first, the way a thermal printer pushes
 * paper out. It prints once. Under reduced motion it is simply there.
 * The numbers come from homeStats.js through Receipt, unchanged.
 */
export default function ContactReceipt({ isMobile }) {
  const reduced = !!useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const printed = reduced || inView;
  return (
    <>
      <div ref={ref} className="rc-till" style={{ maxWidth: isMobile ? 360 : 400 }} data-printed={printed ? "true" : "false"}>
        <div className="rc-paper-window">
          <div className="rc-paper">
            <Receipt p={1} all compact={isMobile} />
          </div>
        </div>
        <div className="rc-slot" aria-hidden="true" />
      </div>
      {/* Quiet link to past versions of the site (not in the main nav) */}
      <p className="ar-quiet"><Link to="/archive">Previous versions of this site</Link></p>
    </>
  );
}
