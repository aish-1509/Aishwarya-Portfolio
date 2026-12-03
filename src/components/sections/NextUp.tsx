import { ArrowDown } from "lucide-react";

/**
 * The handoff at the end of each part of the homepage — what comes next, in
 * plain words, one click away. The page reads as one introduction from top to
 * bottom; these rows say where you are going. `tone` matches the part above,
 * so the row sits on its ground without a seam.
 */
export function NextUp({ to, title, line, tone = "dark" }: { to: string; title: string; line: string; tone?: "dark" | "page" | "soft" }) {
  return (
    <nav className={`next-up next-up-${tone}${tone === "dark" ? " inverse" : ""}`} aria-label={`Next: ${title}`}>
      <div className="container-wide">
        <a href={`#${to}`} className="next-up-link">
          <span className="next-up-k">Next</span>
          <span className="next-up-t">{title}</span>
          <span className="next-up-l">{line}</span>
          <span className="next-up-arrow" aria-hidden>
            <ArrowDown size={16} />
          </span>
        </a>
      </div>
    </nav>
  );
}
