import type { Metadata } from "next";
import { Finale } from "@/components/sections/Finale";
import { AppleNow } from "@/components/career/AppleNow";
import { Career } from "@/components/career/Career";
import { Leadership } from "@/components/career/Leadership";
import { Education } from "@/components/career/Education";
import "./experience.css";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "The career of Aishwarya Anand as an explorable universe — AI/ML evaluation, research, engineering, leadership and education, newest first, starting with her current role at Apple.",
  alternates: { canonical: "/experience" },
};

/**
 * Experience — newest first. The current chapter (Apple) opens the page; then
 * the career universe (every role, explorable by time, technology, type or
 * story), leadership as a counted particle story, and education as an
 * exploded stack of layers.
 */
export default function ExperiencePage() {
  return (
    <>
      <AppleNow />
      <Career />
      <Leadership />
      <Education />
      <Finale />
    </>
  );
}
