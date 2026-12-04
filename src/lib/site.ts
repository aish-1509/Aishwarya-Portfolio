/** Site-wide constants used by metadata, sitemap, robots and structured data. */
export const site = {
  name: "Aishwarya Anand",
  title: "Aishwarya Anand — AI/ML Evaluation Engineer & Data Scientist",
  roleline: "AI/ML Evaluation Engineer · Data Scientist · AI/LLM Researcher",
  description:
    "Aishwarya Anand is an AI/ML evaluation engineer, data scientist and AI researcher in Singapore — building and rigorously evaluating machine-learning systems with an emphasis on reliability, honest measurement and reproducibility.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://aishwarya-portfolio-tau.vercel.app",
  locale: "en_SG",
  features: {
    /**
     * /roots: show the full date of birth rather than the year (src/content/roots-birth.ts). Off by default —
     * a full birth date on a public page is a common identity-verification detail; turn on only once
     * she has explicitly approved it for the public version.
     */
    fullBirthDate: false,
  },
} as const;

export const navRoutes = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/story", label: "Story" },
  { href: "/contact", label: "Contact" },
  { href: "/lab", label: "Intelligence Lab" },
  { href: "/research", label: "Research" },
  { href: "/resume", label: "Recruiter View" },
];
