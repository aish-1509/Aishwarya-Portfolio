import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/page-metadata";
import { experiments } from "@/lib/notebook/experiments";
import { Experiment } from "@/components/notebook/Experiment";
import "../../notebook.css";
type Props = { params: Promise<{ experiment: string }> };
export function generateStaticParams() {
  return experiments.map((e) => ({ experiment: e.id }));
}
export async function generateMetadata({ params }: Props) {
  const { experiment } = await params;
  const e = experiments.find((s) => s.id === experiment);
  return e ? pageMetadata("/lab/" + e.id, e.field, e.method) : {};
}
export default async function Page({ params }: Props) {
  const { experiment } = await params;
  const e = experiments.find((s) => s.id === experiment);
  if (!e) notFound();
  return (
    <div className="nb">
      <header className="nb-head">
        <Link href="/lab">← Intelligence Lab</Link>
        <p className="eyebrow mt-8">{e.field} · Live browser calculation</p>
        <h1>{e.title}</h1>
        <p>{e.method}</p>
      </header>
      <Experiment id={e.id} />
      <section className="nb-section">
        <h2>Reading the result</h2>
        <p>{e.limit}</p>
        <p className="mt-4">
          <a href={e.link}>Explore the related work →</a>
        </p>
      </section>
    </div>
  );
}
