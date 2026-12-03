// Compile the Tailwind layers exactly as @tailwindcss/turbopack would (theme, base, utilities), for test builds only.
const path = require("path");
const fs = require("fs");
const ROOT = path.resolve(__dirname, "../..");
const req = (m) => require(require.resolve(m, { paths: [ROOT] }));
(async () => {
  const { compile, optimize } = req("@tailwindcss/node");
  const { Scanner } = req("@tailwindcss/oxide");
  const from = path.join(ROOT, "src/app/globals.css");
  const compiler = await compile('@import "tailwindcss";', { from, base: path.dirname(from), shouldRewriteUrls: true, onDependency() {} });
  const sources = (compiler.root === "none" ? [] : compiler.root === null ? [{ base: ROOT, pattern: "**/*", negated: false }] : [{ ...compiler.root, negated: false }]).concat(compiler.sources);
  const scanner = new Scanner({ sources });
  const candidates = scanner.scan();
  const css = optimize(compiler.build(candidates), { minify: true }).code;
  fs.writeFileSync(require("path").join(__dirname, "tw.css"), css);
  console.log("tailwind layers:", candidates.length, "candidates,", (css.length / 1024).toFixed(1), "KB; has .flex:", css.includes(".flex{"), "md:", css.includes("md\\:"));
})().catch((e) => { console.error(e); process.exit(1); });
