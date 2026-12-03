import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] items-center overflow-hidden">
      <div className="hero-wash" style={{ opacity: 0.5 }} />
      <div className="container-wide">
        <p className="eyebrow">404</p>
        <h1 className="t-display balance mt-4 max-w-[18ch]">
          This page wandered off the path.
        </h1>
        <p className="t-lead pretty mt-5 max-w-[46ch]">
          The link may be old or mistyped. Let&apos;s get you back to something real.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">
            Back home <ArrowRight size={18} aria-hidden />
          </Link>
          <Link href="/work" className="btn btn-outline">
            See the work
          </Link>
        </div>
      </div>
    </section>
  );
}
