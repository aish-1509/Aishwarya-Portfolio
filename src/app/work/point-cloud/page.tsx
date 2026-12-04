import Link from "next/link";
import { independentWork } from "@/content/independent-work";
import { profile } from "@/content/profile";
import { pageMetadata } from "@/lib/page-metadata";
import "../../notebook.css";
const work = independentWork.find((w) => w.repo === "augmentus-point-cloud")!;
export const metadata = pageMetadata(
  "/work/point-cloud",
  "Point-cloud processing",
  "An Open3D perception coding assignment using the public Eagle scan, with an independent browser experiment.",
);
export default function Page() {
  return (
    <div className="nb">
      <header className="nb-head">
        <p className="eyebrow">Public coding assessment · 3D perception</p>
        <h1>From scan to clusters.</h1>
        <p>
          An Open3D pipeline makes the intermediate geometry visible, from the
          original Eagle sculpture scan to the segmented points.
        </p>
      </header>
      <section className="nb-section">
        <h2>Follow the point through the pipeline</h2>
        {[
          [
            "Downsample",
            "Voxelise the scan to reduce the number of points examined downstream.",
          ],
          [
            "Crop and estimate normals",
            "Restrict processing to the region of interest. Estimate local surface directions on the cropped geometry.",
          ],
          [
            "Group and inspect",
            "Extract Euclidean clusters and save the intermediate renders. The repository also contains a separate advanced pipeline for registration and reconstruction.",
          ],
        ].map(([a, b]) => (
          <div key={a} className="nb-rule">
            <h3>{a}</h3>
            <p>{b}</p>
          </div>
        ))}
      </section>
      <section className="nb-section">
        <h2>Evidence and scope</h2>
        <p>
          {work.result}. {work.limit} This public assessment uses a sculpture
          scan. The independent browser experiment uses a generated surface.
        </p>
        <div className="nb-actions">
          <a href={profile.links.github + "/" + work.repo}>
            Code, renders and test instructions
          </a>
          <Link href="/lab/point-cloud">Run voxel downsampling</Link>
        </div>
      </section>
    </div>
  );
}
