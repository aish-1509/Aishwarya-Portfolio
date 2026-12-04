"use client";
import { useHydrated } from "@/lib/useEnhancedMotion";
import { useRef, useState } from "react";
import { excerpts } from "@/content/public-excerpts";
import { findAnswer, type Excerpt } from "@/lib/notebook/answers";
export function PortfolioAssistant() {
  const hydrated = useHydrated();
  const [query, setQuery] = useState(""),
    [answer, setAnswer] = useState<Excerpt | null>(null),
    [status, setStatus] = useState("");
  const history = useRef<number[]>([]);
  return (
    <section className="nb-section" id="ask">
      <p className="eyebrow">Local retrieval</p>
      <h2>Ask my portfolio</h2>
      <p>
        Ask about my role, availability, evaluation work or education. Each
        answer is a published excerpt with a source.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const now = Date.now();
          history.current = history.current.filter((t) => now - t < 10000);
          setAnswer(null);
          if (history.current.length >= 8) {
            setStatus("Please wait a few seconds before another lookup.");
            return;
          }
          history.current.push(now);
          const found = findAnswer(query, excerpts);
          setAnswer(found);
          setStatus(
            found
              ? ""
              : "I couldn’t match that question to a verified public excerpt.",
          );
        }}
      >
        <label htmlFor="portfolio-question">Your question</label>
        <input disabled={!hydrated}
          id="portfolio-question"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={240}
          required
          placeholder="What did you evaluate at Panasonic?"
        />
        <button disabled={!hydrated} className="btn btn-primary mt-4" type="submit">
          Find an answer
        </button>
      </form>
      <div role="status" className="mt-4">
        {answer ? (
          <blockquote>
            <p>{answer.body}</p>
            <a href={answer.href}>Source · {answer.topic}</a>
          </blockquote>
        ) : (
          status
        )}
      </div>
      <p className="mt-5">
        <a href="/research#assistant">
          How retrieval and abstention are evaluated
        </a>
      </p>
    </section>
  );
}
