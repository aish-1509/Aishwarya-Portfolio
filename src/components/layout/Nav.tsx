"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useLenis } from "lenis/react";
import { Moon, Search, Sun, X } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { openPalette } from "@/components/layout/PaletteLauncher";
import { toast } from "@/components/fx/Toaster";
import { profile } from "@/content/profile";
import { setMode, useMode } from "@/lib/mode";
import { springDefault, springSoft } from "@/lib/motion";

const NAV_LINKS = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/story", label: "Story" },
  { href: "/contact", label: "Contact" },
  { href: "/lab", label: "Lab" },
  { href: "/resume", label: "Recruiter View" },
];

/** Light ⇄ dark, spreading from the button (ThemeProvider). Labelled, not just an icon. */
function ThemeToggle({ wide = false }: { wide?: boolean }) {
  const { theme, toggle, ready } = useTheme();
  const dark = ready && theme === "dark";
  return (
    <button
      type="button"
      onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}
      aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
      aria-pressed={dark}
      className={wide ? "nv-wide" : "nv-tool nv-tool-icon"}
      title={dark ? "Light theme" : "Dark theme"}
      data-cursor={dark ? "Day" : "Night"}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? "sun" : "moon"}
          initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.45 }}
          className="grid place-items-center"
        >
          {dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
        </motion.span>
      </AnimatePresence>
      {wide && <span>{dark ? "Light theme" : "Dark theme"}</span>}
    </button>
  );
}

/** Focus mode (effects off) as a labelled switch — what it does is written on it. */
function FocusSwitch({ wide = false }: { wide?: boolean }) {
  const mode = useMode();
  const focus = mode === "focus";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={focus}
      onClick={() => {
        setMode(focus ? "explore" : "focus");
        toast(focus ? "Explore mode — the full experience" : "Focus mode — effects off, everything still here");
      }}
      className={wide ? "nv-wide" : "nv-tool"}
      title={focus ? "Turn effects back on" : "Turn effects off — a calm, fast read"}
      data-cursor={focus ? "Explore" : "Focus"}
    >
      <span className="nv-switch" data-on={focus || undefined} aria-hidden>
        <span />
      </span>
      <span>Focus</span>
    </button>
  );
}

/** How far through the page you are — a hairline under the island. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 34, mass: 0.3 });
  return <motion.span className="nv-progress" style={{ scaleX }} aria-hidden />;
}

/** On the homepage and /story, the name is followed by the part you're in — and where it sits in the whole (3/7). */
function SectionIndicator() {
  const [at, setAt] = useState<{ label: string; n: number; of: number } | null>(null);
  useEffect(() => {
    // Only this page's parts: Next keeps the page you came from mounted, hidden, and its parts must not count.
    const els = [...document.querySelectorAll<HTMLElement>("[data-section]")].filter((e) => e.checkVisibility?.() ?? e.offsetParent !== null);
    if (!els.length) return;
    // Parts in page order; a part may span sections (the work and its numbers).
    const parts = [...new Set(els.map((e) => e.dataset.section ?? ""))].filter(Boolean);
    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const label = (hit?.target as HTMLElement | undefined)?.dataset.section;
        if (label) setAt({ label, n: parts.indexOf(label) + 1, of: parts.length });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: [0, 0.01] },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return (
    <span className="nv-section" aria-hidden>
      <AnimatePresence mode="wait" initial={false}>
        {at && (
          <motion.span
            key={at.label}
            initial={{ y: 10, opacity: 0, filter: "blur(4px)" }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: -10, opacity: 0, filter: "blur(4px)" }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="inline-block"
          >
            {at.label}
            {at.of > 1 && (
              <span className="nv-section-n tabular-nums">
                {at.n}/{at.of}
              </span>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/**
 * The navigation — a floating island rather than a bar. The brand and the
 * section you're in on the left; the four destinations in a glass capsule
 * whose indicator glides to the page you're on (and, lighter, to the one under
 * the pointer); search, Focus and the theme as labelled tools on the right.
 * Phones: the brand and a "Menu" button that opens a full-screen index.
 */
export function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const closeRef = useRef<HTMLButtonElement>(null);
  const togglerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on route change.
  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setOpen(false);
  }, [pathname]);

  // While the menu is open: the page is still, Escape closes, focus returns to the button.
  useEffect(() => {
    if (!open) return;
    const toggler = togglerRef.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      toggler?.focus();
    };
  }, [open, lenis]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="nv" data-scrolled={scrolled || undefined}>
      <nav className="container-wide nv-row" aria-label="Primary">
        <div className="nv-brand-wrap">
          <Link href="/" className="nv-brand" aria-label="Aishwarya Anand — home">
            <span className="nv-mark" aria-hidden />
            <span>Aishwarya&nbsp;Anand</span>
          </Link>
          {(pathname === "/" || pathname === "/story") && <SectionIndicator key={pathname} />}
        </div>

        <div className="nv-island" onPointerLeave={() => setHover(null)}>
          {NAV_LINKS.map((link) => {
            const on = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={on ? "page" : undefined}
                className="nv-link"
                data-on={on || undefined}
                onPointerEnter={() => setHover(link.href)}
                onFocus={() => setHover(link.href)}
                onBlur={() => setHover(null)}
              >
                {hover === link.href && !on && <motion.span layoutId="nv-hover" className="nv-hover" transition={springDefault} aria-hidden />}
                {on && <motion.span layoutId="nv-active" className="nv-active" transition={springDefault} aria-hidden />}
                <span className="relative">{link.label}</span>
              </Link>
            );
          })}
          <ScrollProgress />
        </div>

        <div className="nv-tools">
          <a href={profile.links.resume} download className="nv-tool" aria-label="Download résumé PDF">CV ↓</a>
          <button type="button" onClick={openPalette} className="nv-tool" aria-label="Search the site (⌘K)" data-cursor="Search">
            <Search size={15} aria-hidden />
            <span>Search</span>
            <kbd>⌘K</kbd>
          </button>
          <FocusSwitch />
          <ThemeToggle />
        </div>

        <button ref={togglerRef} type="button" onClick={() => setOpen((v) => !v)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} className="nv-menu">
          <span className="nv-menu-lines" aria-hidden>
            <span />
            <span />
          </span>
          Menu
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="nv-sheet"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="container-wide nv-row">
              <span className="nv-brand">
                <span className="nv-mark" aria-hidden />
                <span>Aishwarya Anand</span>
              </span>
              <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="nv-menu">
                <X size={18} aria-hidden /> Close
              </button>
            </div>
            <motion.ul
              className="container-wide nv-sheet-list"
              initial={reduce ? false : "hidden"}
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.06, delayChildren: 0.06 } } }}
            >
              {[...NAV_LINKS, { href: "/roots", label: "Roots" }].map((link, i) => (
                <motion.li
                  key={link.href}
                  variants={{
                    hidden: { opacity: 0, transform: reduce ? "none" : "translateY(24px)", filter: reduce ? "none" : "blur(6px)" },
                    show: { opacity: 1, transform: "translateY(0px)", filter: "blur(0px)", transition: springSoft },
                  }}
                >
                  <Link href={link.href} aria-current={isActive(link.href) ? "page" : undefined} className="nv-sheet-link" data-on={isActive(link.href) || undefined}>
                    <span className="nv-sheet-n tabular-nums">0{i + 1}</span>
                    {link.label}
                  </Link>
                </motion.li>
              ))}
              <motion.li className="nv-sheet-tools" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 0.2 } } }}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setTimeout(openPalette, 80);
                  }}
                  className="nv-wide"
                >
                  <Search size={16} aria-hidden /> Search
                </button>
                <a href={profile.links.resume} download className="nv-wide">Download résumé PDF</a>
                <FocusSwitch wide />
                <ThemeToggle wide />
              </motion.li>
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
