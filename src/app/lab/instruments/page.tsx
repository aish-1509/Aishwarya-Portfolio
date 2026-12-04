import Link from "next/link";
import { ProofLab } from "@/components/lab/ProofLab";
import { IntelligenceUniverse } from "@/components/sections/IntelligenceUniverse";
import { pageMetadata } from "@/lib/page-metadata";
import "../../home.css";
import "../../universe.css";
import "../../notebook.css";
export const metadata = pageMetadata(
  "/lab/instruments",
  "Project instruments",
  "Explore the LLM benchmark instrument, AAPred evaluation walkthrough and evidence-linked intelligence map.",
);
export default function Page() {
  return (
    <>
      <header className="nb">
        <Link href="/lab">← Intelligence Lab</Link>
        <h1 className="t-display mt-6">Project instruments</h1>
      </header>
      <ProofLab />
      <IntelligenceUniverse />
    </>
  );
}
