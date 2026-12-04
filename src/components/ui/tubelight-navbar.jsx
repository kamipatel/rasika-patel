import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import LiquidGlass from "./LiquidGlass";
import useLowPower from "@/lib/useLowPower";

/** Hash links scroll within the home page; everything else is a router route. */
const isRouteLink = (url) => !url.includes("#");

// Hoisted so the component identity is stable across renders
const MotionLink = motion(Link);

export function NavBar({ items, className, activeTab, onTabChange }) {
  const [isMobile, setIsMobile] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const lowPower = useLowPower();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) setIsOpen(false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <>
      <div
        className={cn(
          "fixed top-0 left-0 right-0 z-[100] pt-6 md:pt-0 px-4 md:px-0",
          className
        )}
      >
        {/* Desktop / Tablet Nav: a floating Liquid Glass capsule */}
        <div className="lgn-wrap">
        <nav aria-label="Main" className="lg-nav">
          <LiquidGlass still={lowPower} />
          {/* Logo */}
          <Link to="/#hero" className="lgn-logo">
            RP<span className="opacity-60">.</span>
          </Link>
          {/* Nav links */}
          {items.map((item) => {
            const isActive = activeTab === item.name;
            const Tag = isRouteLink(item.url) ? Link : "a";
            const linkProps = isRouteLink(item.url)
              ? { to: item.url }
              : { href: item.url };
            return (
              <Tag
                key={item.name}
                {...linkProps}
                onClick={() => onTabChange?.(item.name)}
                aria-current={isActive ? "page" : undefined}
                className={cn("lgn-link", isActive && "is-active")}
              >
                <span className="lgn-label">{item.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="lamp"
                    className="lgn-lamp"
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  />
                )}
              </Tag>
            );
          })}
        </nav>
        </div>

        {/* Mobile Hamburger Trigger */}
        <div className="md:hidden flex justify-end">
          <button
            onClick={toggleMenu}
            className="lgn-burger"
            aria-label="Toggle Menu"
          >
            <LiquidGlass still={lowPower} strength={28} />
            <span className="lgn-label" style={{ display: "block" }}>{isOpen ? <X size={24} /> : <Menu size={24} />}</span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            /* The blur stays fixed; only opacity animates (animating a blur is heavy on phones). */
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] } }}
            className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-xl flex items-center justify-center"
          >
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              className="flex flex-col items-center gap-8"
            >
              {items.map((item, i) => {
                const Icon = item.icon;
                const isActive = activeTab === item.name;
                const MobileTag = isRouteLink(item.url) ? MotionLink : motion.a;
                const mobileProps = isRouteLink(item.url)
                  ? { to: item.url }
                  : { href: item.url };
                return (
                  <MobileTag
                    key={item.name}
                    {...mobileProps}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => {
                      setIsOpen(false);
                      onTabChange?.(item.name);
                    }}
                    className={cn(
                      "flex items-center gap-4 text-3xl font-bold tracking-tight py-4 px-8 rounded-2xl transition-colors",
                      isActive ? "text-[var(--accent)]" : "text-[var(--text-light)]"
                    )}
                  >
                    <Icon size={28} className={isActive ? "text-[var(--accent)]" : "opacity-50"} />
                    {item.name}
                  </MobileTag>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
