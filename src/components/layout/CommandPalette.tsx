"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  Copy,
  Eye,
  FileText,
  Hash,
  Home,
  Landmark,
  Mail,
  Moon,
  Network,
  Orbit,
  Search,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";
import { projects } from "@/content/projects";
import { requestChapter } from "@/components/river/store";
import { requestMapNode } from "@/components/sections/map-events";
import { chapters as careerChapters } from "@/content/career";
import { domains, skills } from "@/content/skills";
import { profile } from "@/content/profile";
import { useTheme } from "@/components/theme/ThemeProvider";
import { setMode, useMode } from "@/lib/mode";
import { toast } from "@/components/fx/Toaster";

type Cmd = {
  id: string;
  group: "Navigate" | "Projects" | "Career chapters" | "Explore by technology" | "Intelligence map" | "My story" | "Actions";
  title: string;
  hint?: string;
  keywords?: string;
  icon: LucideIcon;
  run: () => void;
};

export const OPEN_PALETTE = "open-command-palette";
export const openPalette = () => window.dispatchEvent(new Event(OPEN_PALETTE));

const SECTIONS: [string, string][] = [
  ["chapter-rings", "My story — chapter rings"],
  ["now", "Now — what I’m doing today"],
  ["career", "Experience — every role and school"],
  ["work", "The work"],
  ["evidence", "The work, in numbers"],
  ["proof", "Proof lab — Panasonic evaluation · inside AAPred"],
  ["through-line", "The through-line"],
  ["skills", "Intelligence map"],
  ["contact", "Contact"],
];

function score(c: Cmd, q: string) {
  if (!q) return 1;
  const t = c.title.toLowerCase();
  const k = `${c.hint ?? ""} ${c.keywords ?? ""} ${c.group}`.toLowerCase();
  if (t.startsWith(q)) return 4;
  if (t.includes(q)) return 3;
  if (k.includes(q)) return 2;
  let i = 0; // subsequence ("llmev" → "LLM Evaluation")
  for (const ch of t) if (ch === q[i]) i++;
  return i === q.length ? 1 : 0;
}

/**
 * ⌘K / Ctrl+K / "/" — jump anywhere: pages, case studies, the parts of /story,
 * theme and mode switches, contact actions. A labelled dialog with an ARIA
 * combobox + listbox; arrow keys, Enter and Escape; focus is restored on close.
 */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const mode = useMode();

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setActive(0);
    restoreRef.current?.focus?.();
  }, []);

  const commands = useMemo<Cmd[]>(() => {
    const go = (href: string) => () => router.push(href);
    return [
      { id: "home", group: "Navigate", title: "Home", icon: Home, run: go("/") },
      { id: "story", group: "Navigate", title: "My story", hint: "The whole story — roots to now, every role, the work, the Proof lab, the map", icon: FileText, run: go("/story") },
      { id: "work", group: "Navigate", title: "Work", hint: "All case studies", icon: Briefcase, run: go("/work") },
      { id: "about", group: "Navigate", title: "About", icon: User, run: go("/about") },
      { id: "experience", group: "Navigate", title: "Experience", hint: "The career universe", icon: FileText, run: go("/experience") },
      { id: "contact", group: "Navigate", title: "Contact", icon: Mail, run: go("/contact") },
      { id: "roots", group: "Navigate", title: "Roots", hint: "Woraiyur, Bangalore, Singapore — the story before the work", icon: Landmark, run: go("/roots") },
      ...projects.map<Cmd>((p) => ({
        id: `p-${p.slug}`,
        group: "Projects",
        title: p.shortTitle,
        hint: `${p.kind} · ${p.period}`,
        keywords: `${p.org} ${p.tech.join(" ")}`,
        icon: ArrowRight,
        run: go(`/work/${p.slug}`),
      })),
      ...careerChapters.map<Cmd>((c) => ({
        id: `c-${c.id}`,
        group: "Career chapters",
        title: c.org,
        hint: `${c.title} · ${c.period}`,
        keywords: `${c.kind} ${c.short} ${c.skills.join(" ")} ${c.engagement ?? ""}`,
        icon: Orbit,
        // Opens the chapter itself — in place on /story, or by its URL from anywhere else.
        run: () => requestChapter(c.id, (href) => router.push(href)),
      })),
      ...domains.map<Cmd>((d) => ({
        id: `d-${d.id}`,
        group: "Explore by technology",
        title: d.label,
        hint: "Light up every chapter that used it",
        keywords: skills.filter((k) => k.domain === d.id).map((k) => k.label).join(" "),
        icon: Sparkles,
        run: go(`/experience#domain-${d.id}`),
      })),
      // Every skill: opens on the intelligence map, selected — its links lit, the console on it.
      ...skills.map<Cmd>((k) => {
        const d = domains.find((x) => x.id === k.domain);
        const n = k.projects.length;
        return {
          id: `k-${k.id}`,
          group: "Intelligence map",
          title: k.label,
          hint: `${d?.label ?? "Skill"} · ${n ? `${n} case ${n === 1 ? "study" : "studies"}` : "toolkit"}`,
          keywords: `skill ${d?.label ?? ""}`,
          icon: Network,
          run: () => requestMapNode(`s:${k.id}`, (href) => router.push(href)),
        };
      }),
      ...SECTIONS.map<Cmd>(([id, title]) => ({
        id: `s-${id}`,
        group: "My story",
        title,
        icon: Hash,
        run: go(`/story#${id}`),
      })),
      {
        id: "theme",
        group: "Actions",
        title: theme === "light" ? "Switch to dark theme" : "Switch to light theme",
        keywords: "appearance dark light mode colour",
        icon: Moon,
        run: () => toggle({ x: window.innerWidth / 2, y: window.innerHeight * 0.3 }),
      },
      {
        id: "mode",
        group: "Actions",
        title: mode === "explore" ? "Focus mode — calm, fast, scannable" : "Explore mode — the full experience",
        keywords: "motion animation reduce effects recruiter",
        icon: mode === "explore" ? Eye : Sparkles,
        run: () => {
          const next = mode === "explore" ? "focus" : "explore";
          setMode(next);
          toast(next === "focus" ? "Focus mode — effects off" : "Explore mode — effects on");
        },
      },
      {
        id: "copy",
        group: "Actions",
        title: "Copy email address",
        hint: profile.links.email,
        icon: Copy,
        run: () => {
          navigator.clipboard?.writeText(profile.links.email).then(
            () => toast("Email copied"),
            () => toast(profile.links.email),
          );
        },
      },
      { id: "email", group: "Actions", title: "Write an email", icon: Mail, run: () => (window.location.href = `mailto:${profile.links.email}`) },
      { id: "linkedin", group: "Actions", title: "Open LinkedIn", icon: ArrowRight, run: () => window.open(profile.links.linkedin, "_blank", "noopener") },
      { id: "github", group: "Actions", title: "Open GitHub", icon: ArrowRight, run: () => window.open(profile.links.github, "_blank", "noopener") },
    ];
  }, [router, theme, toggle, mode]);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    return commands
      .map((c, i) => ({ c, s: score(c, query), i }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .map((r) => r.c);
  }, [commands, q]);

  // Open: ⌘K / Ctrl+K anywhere, "/" outside fields, or the nav button's event.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.("input, textarea, [contenteditable='true']");
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE, onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const run = (c: Cmd | undefined) => {
    if (!c) return;
    close();
    // Let the dialog leave before navigating or toggling.
    setTimeout(c.run, 60);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            className="palette"
            initial={{ opacity: 0, y: -14, scale: 0.97, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, scale: 0.98, filter: "blur(6px)" }}
            transition={{ type: "spring", bounce: 0.18, duration: 0.45 }}
          >
            <div className="palette-search">
              <Search size={18} aria-hidden />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Jump to a project, page or action…"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
                aria-autocomplete="list"
                aria-label="Search commands"
              />
              <kbd>esc</kbd>
            </div>
            <ul id="palette-list" role="listbox" aria-label="Results" className="palette-list">
              {results.length === 0 && <li className="palette-empty">Nothing matches “{q}”.</li>}
              {results.map((c, i) => {
                const header = i === 0 || results[i - 1].group !== c.group ? c.group : null;
                return (
                  <li key={c.id} role="presentation">
                    {header && (
                      <p className="palette-group" aria-hidden>
                        {header}
                      </p>
                    )}
                    <div
                      id={`cmd-${c.id}`}
                      role="option"
                      aria-selected={i === active}
                      className="palette-item"
                      onMouseMove={() => setActive(i)}
                      onClick={() => run(c)}
                    >
                      <c.icon size={17} aria-hidden className="shrink-0 opacity-70" />
                      <span className="truncate font-medium">{c.title}</span>
                      {c.hint && <span className="palette-hint truncate">{c.hint}</span>}
                      {i === active && <span className="palette-enter" aria-hidden>↵</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="palette-foot" aria-hidden>
              <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
              <span><kbd>↵</kbd> open</span>
              <span><kbd>⌘</kbd><kbd>K</kbd> toggle</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
