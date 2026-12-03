"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export type Note = { term: string; note: string };

function Annotation({ term, note }: Note) {
  const [open, setOpen] = useState(false);
  const [right, setRight] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  const show = () => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setRight(window.innerWidth - r.left < 340);
    setOpen(true);
  };
  const hide = () => setOpen(false);

  return (
    <span ref={ref} className="annot" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        className="annot-term"
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => (open ? hide() : show())}
        onFocus={show}
        onBlur={hide}
        onKeyDown={(e) => e.key === "Escape" && hide()}
      >
        {term}
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            className="annot-pop"
            data-align={right ? "right" : "left"}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98, filter: "blur(3px)" }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
          >
            <span className="annot-label">Evidence</span>
            {note}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/**
 * Prose whose key phrases open the evidence behind them — hover, focus or tap.
 * Terms are real buttons (keyboard + touch), the note a `role="tooltip"`.
 */
export function Annotated({ text, notes }: { text: string; notes: Note[] }) {
  const parts: (string | Note)[] = [];
  let rest = text;
  for (const n of notes) {
    const at = rest.indexOf(n.term);
    if (at < 0) continue;
    parts.push(rest.slice(0, at), n);
    rest = rest.slice(at + n.term.length);
  }
  parts.push(rest);
  return (
    <>
      {parts.map((p, i) => (typeof p === "string" ? <span key={i}>{p}</span> : <Annotation key={i} {...p} />))}
    </>
  );
}
