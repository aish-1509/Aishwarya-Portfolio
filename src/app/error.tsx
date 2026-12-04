"use client";
import Link from "next/link";
export default function PageError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="container section">
      <h1 className="t-title">This page couldn’t finish loading.</h1>
      <div className="mt-6 flex flex-wrap gap-4">
        <button type="button" className="btn btn-primary" onClick={reset}>
          Try again
        </button>
        <Link className="btn btn-outline" href="/resume">
          Open Recruiter View
        </Link>
      </div>
    </section>
  );
}
