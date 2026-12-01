import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

/* Any unknown URL. Matcha colors, one line of copy, two ways out. */
export default function NotFound() {
  return (
    <main id="main" style={{
      minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center",
      background: "var(--mx-lime)", color: "var(--mx-ink)", padding: "120px 24px 80px",
    }}>
      <Helmet>
        <title>Not on the menu | Rasika Patel</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div style={{ maxWidth: 560 }}>
        <svg width="96" height="122" viewBox="0 0 150 190" aria-hidden="true" style={{ display: "block", margin: "0 auto 24px" }}>
          <path d="M14 18 H136 L122 178 H28 Z" fill="#FBFDF4" stroke="#17301F" strokeWidth="5" strokeLinejoin="round" />
          <path d="M98 2 L86 60" stroke="#17301F" strokeWidth="8" strokeLinecap="round" />
        </svg>
        <h1 style={{ fontFamily: "var(--display)", fontWeight: 800, fontSize: "clamp(44px, 8vw, 80px)", lineHeight: 0.95, letterSpacing: "-0.04em", margin: 0 }}>
          Not on the menu.
        </h1>
        <p style={{ fontFamily: "var(--body)", fontSize: 20, lineHeight: 1.5, margin: "18px auto 30px", maxWidth: "30ch" }}>
          This page doesn't exist. The cup's empty too.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/" className="rk-btn" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, padding: "0 22px", borderRadius: 10, background: "#17301F", color: "#CBD981", fontFamily: "var(--mono)", fontWeight: 700, textDecoration: "none" }}>Back home</Link>
          <Link to="/#work" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, padding: "0 22px", borderRadius: 10, border: "1.5px solid #17301F", color: "#17301F", fontFamily: "var(--mono)", fontWeight: 700, textDecoration: "none" }}>See my work</Link>
        </div>
      </div>
    </main>
  );
}
