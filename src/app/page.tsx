import Image from "next/image";
import Link from "next/link";
import { ArrowDownToLine, ArrowRight, ArrowUpRight } from "lucide-react";
import { profile } from "@/content/profile";
import portrait from "@/assets/images/portrait.jpg";
import "./recruiter.css";

const studies = [
  { slug: "llm-evaluation-panasonic", org: "Panasonic R&D", title: "When does a long-context model start to fail?", body: "I compared LLaMA and Qwen on retrieval, answer quality and tail latency across 32K–128K-token inputs.", metric: "32K–128K", unit: "context window" },
  { slug: "production-ocr", org: "Inspiraz Technology", title: "Reading the label on a moving production line.", body: "I trained and deployed a YOLOv8 reader, then traced character-level errors back to the inspection workflow.", metric: "99.8%", unit: "character accuracy" },
  { slug: "aapred", org: "NTU · Final-year research", title: "Can the model generalise to an unseen complex?", body: "I tested a multimodal binding-affinity model with folds grouped by structure, and reported the variance across folds.", metric: "577", unit: "evaluated complexes" },
];

export default function Home() {
  return (
    <>
      <section className="intro-profile" aria-labelledby="intro-title">
        <div className="container-wide intro-grid">
          <div className="intro-copy">
            <p className="intro-label">AI engineering <span aria-hidden> / </span> Singapore</p>
            <h1 id="intro-title">Aishwarya <em>Anand.</em></h1>
            <p className="intro-brief">I build and evaluate AI systems, from long-context language models to computer vision on the production line.</p>
            <p className="intro-current">Data Scientist, AI/ML &amp; LLM Evaluation at Apple (contract). Previously at Panasonic R&amp;D.</p>
            <p className="intro-available"><span aria-hidden />{profile.availability}.</p>
            <div className="intro-actions">
              <a className="intro-download" href={profile.links.resume} download>Download résumé <ArrowDownToLine size={17} aria-hidden /></a>
              <Link href="/work">View work <ArrowRight size={16} aria-hidden /></Link>
            </div>
            <div className="intro-links">
              <a href={profile.links.linkedin}>LinkedIn <ArrowUpRight size={14} aria-hidden /></a>
              <a href={profile.links.github}>GitHub <ArrowUpRight size={14} aria-hidden /></a>
              <a href={`mailto:${profile.links.email}`}>Email me <ArrowUpRight size={14} aria-hidden /></a>
            </div>
          </div>
          <div className="intro-portrait">
            <Image src={portrait} alt="Aishwarya Anand" preload quality={90} sizes="(min-width: 900px) 32vw, (min-width: 640px) 36vw, 160px" />
          </div>
        </div>
      </section>
      <section className="container-wide featured-work" id="work" aria-labelledby="featured-title">
        <div className="featured-heading"><h2 id="featured-title">Selected work</h2><Link href="/work">All projects <ArrowRight size={16} aria-hidden /></Link></div>
        <div className="featured-grid">{studies.map(s => <Link key={s.slug} className="featured-study" href={`/work/${s.slug}`}>
          <p className="study-org">{s.org}</p><h3>{s.title}</h3><p>{s.body}</p>
          <div className="study-result"><div><strong>{s.metric}</strong><span>{s.unit}</span></div><ArrowUpRight size={22} aria-hidden /></div>
        </Link>)}</div>
      </section>
      <section className="container-wide home-more" aria-label="More about Aishwarya"><Link href="/experience">Experience <ArrowRight size={18} /></Link><Link href="/work#open-source">Independent engineering <ArrowRight size={18} /></Link><Link href="/story">My story <ArrowRight size={18} /></Link></section>
    </>
  );
}
