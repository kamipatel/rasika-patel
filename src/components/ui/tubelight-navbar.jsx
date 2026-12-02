import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/** Hash links scroll within the home page; everything else is a router route. */
const isRouteLink = (url) => !url.includes("#");

// Hoisted so the component identity is stable across renders
const MotionLink = motion(Link);

export function NavBar({ items, className, activeTab, onTabChange }) {
  const [isMobile, setIsMobile] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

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
        {/* Desktop / Tablet Nav */}
        <div className="hidden md:flex items-center relative w-full bg-[#FBFDF4]/95 border-b border-[#17301F]/15 backdrop-blur-2xl py-4 px-12">
          {/* Logo */}
          <Link to="/#hero" className="absolute left-12 top-1/2 -translate-y-1/2 z-10 text-[var(--accent)] font-black text-xl tracking-tight px-3 py-2">
            RP<span className="text-[var(--text-mid)]">.</span>
          </Link>
          {/* Nav links */}
          <div className="w-full flex items-center justify-center gap-6">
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
                className={cn(
                  "relative cursor-pointer text-[16px] font-bold px-7 py-3.5 rounded-full transition-colors duration-200",
                  "text-[var(--text-mid)] hover:text-[var(--text-light)]",
                  isActive && "text-[var(--accent)]"
                )}
              >
                <span className="relative z-10">{item.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="lamp"
                    className="absolute inset-0 w-full bg-[var(--accent)]/10 rounded-full z-0"
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  >
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-[var(--accent)] rounded-t-full shadow-[0_0_15px_var(--accent)]" />
                  </motion.div>
                )}
              </Tag>
            );
          })}
          </div>
        </div>

        {/* Mobile Hamburger Trigger */}
        <div className="md:hidden flex justify-end">
          <button
            onClick={toggleMenu}
            className="p-4 rounded-full bg-[#FBFDF4] border border-[#17301F]/25 backdrop-blur-xl text-[var(--accent)] shadow-2xl active:scale-95 transition-transform"
            aria-label="Toggle Menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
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
