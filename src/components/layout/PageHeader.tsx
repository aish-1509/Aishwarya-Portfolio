import type { CSSProperties } from "react";

const delay = (ms: number): CSSProperties =>
  ({ "--rise-delay": `${ms}ms` }) as CSSProperties;

/**
 * Shared inner-page header. Entrance is CSS (`.rise`) — works without JS and
 * collapses under reduced motion. Accounts for the fixed nav with top padding.
 */
export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="relative overflow-hidden pt-28 pb-10 md:pt-40 md:pb-16">
      <div className="hero-wash" style={{ opacity: 0.5 }} />
      <div className="container-wide">
        {eyebrow && (
          <p className="eyebrow rise" style={delay(0)}>
            {eyebrow}
          </p>
        )}
        <h1 className="t-display balance rise mt-4" style={delay(80)}>
          {title}
        </h1>
        {lead && (
          <p className="t-lead pretty rise mt-5 max-w-[60ch]" style={delay(170)}>
            {lead}
          </p>
        )}
        {children && (
          <div className="rise mt-8" style={delay(260)}>
            {children}
          </div>
        )}
      </div>
    </header>
  );
}
