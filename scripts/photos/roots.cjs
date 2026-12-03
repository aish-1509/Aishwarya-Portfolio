/**
 * Re-exports every /roots photograph from her originals: upright, no metadata (sharp writes none unless
 * asked), sized generously for retina screens, with a gentle, uniform finish — a little colour, a little
 * contrast, fine sharpening. Nothing is invented: privacy edits are crops and blurs only, listed per photo.
 *
 *   node scripts/photos/roots.cjs            # writes src/assets/images/roots/**
 *
 * Originals live outside the repo's assets: images/ (Trichy), Bangalore_Pics/ and bangalore_images1/
 * (Bangalore). Two Bangalore files carry a JPEG structure libvips rejects; they are first re-saved with
 * macOS `sips` into /tmp/aa-blr2/fixed (see FIXED below). HEIC files are converted by `sips` the same way.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = path.join(__dirname, "../..");
const OUT = path.join(ROOT, "src/assets/images/roots");
const SRC = { trichy: path.join(ROOT, "images"), b1: path.join(ROOT, "Bangalore_Pics"), b2: path.join(ROOT, "bangalore_images1") };
const FIXED = "/tmp/aa-blr2/fixed"; // sips re-saves (libvips "Invalid SOS parameters")
const HEIC = "/tmp/aa-blr2/heic"; // sips conversions of the .HEIC files

// [source dir, file, output (relative to OUT), long edge, options]
// options: crop [left, top, width, height] as fractions; blur [[x, y, w, h] fractions…]; plain (no finish)
const J = (dir, file, out, max = 2400, opts = {}) => ({ dir, file, out, max, ...opts });
const JOBS = [
  // ---- Trichy, Thiruvanaikaval, Thanjavur
  J("trichy", "20240102_174450.jpg", "kamalavalli-tank.jpg", 3200),
  J("trichy", "unnamed-2.jpg", "kamalavalli-gopuram.jpg", 2400, { plain: true }),
  J("trichy", "unnamed.jpg", "kamalavalli-corridor.jpg", 2400, { plain: true }),
  J("trichy", "20240102_122020.jpg", "thiruvanaikaval-gopuram.jpg", 2600),
  J("trichy", "20240102_125410.jpg", "thiruvanaikaval-gopuram-court.jpg", 2600),
  J("trichy", "20240102_123113.jpg", "thiruvanaikaval-corridor.jpg", 3000),
  J("trichy", "20240102_115539.jpg", "thiruvanaikaval-garden.jpg", 2800),
  J("trichy", "20240102_115649.jpg", "thiruvanaikaval-bananas.jpg", 2400),
  J("trichy", "IMG_1093.JPG", "thanjavur-family.jpg", 2400),

  // ---- Bangalore (first set)
  J("b1", "20240808_154403.jpg", "bangalore/hibiscus-garden.jpg"),
  J("b1", "20240811_065845.jpg", "bangalore/hibiscus-morning.jpg"),
  J("b1", "076E54B2-60C8-4C9A-BAB1-15FE53AB3602.JPG", "bangalore/paati-thatha.jpg", 2400, { crop: [0, 0, 0.855, 1] }), // a security guard at the right edge trimmed off
  J("b1", "90B8AA97-6644-47DA-BF7E-9CA3237542F5.JPG", "bangalore/breakfast.jpg"),
  J("b1", "20240731_114117.jpg", "bangalore/butta.jpg"),
  J("b1", "DFC7E0C7-AB52-4134-A450-D53C3BCD1FD5.JPG", "bangalore/masala-puri.jpg"),
  J("b1", "80ADEDA0-6125-447E-874F-8B609C0E9908.JPG", "bangalore/streamers.jpg", 2800),
  J("b1", "20240727_173153.jpg", "bangalore/old-building.jpg", 3000),
  J("b1", "20240106_090835.jpg", "bangalore/creeper-wall.jpg", 2400, { crop: [0, 0, 1, 0.72] }), // house number and gate cropped away
  J("b1", "20240815_111919.jpg", "bangalore/anklet.jpg", 2400, { crop: [0, 0.075, 1, 0.925] }), // his face kept out of frame
  J("b1", "20240815_232204.jpg", "bangalore/mehendi.jpg"),
  J("b1", "20240814_083722.jpg", "bangalore/tricolour.jpg"),
  J("b1", "20240814_170301.jpg", "bangalore/painting.jpg"),
  J("b1", "86180B8C-1648-4780-8398-8268B1E24D43.JPG", "bangalore/fridge.jpg", 2400, { blur: [[0.4, 0.57, 0.16, 0.08], [0.68, 0.625, 0.16, 0.105], [0.645, 0.88, 0.105, 0.075]] }), // photo magnets with faces
  J("b1", "B26B7324-0B44-4FC7-A9DB-F9BB4A2022DE.JPG", "bangalore/offering.jpg"),

  // ---- Bangalore (bangalore_images1, 8 Nov 2026)
  J("heic", "IMG_0277.jpg", "bangalore/banana-pot.jpg"),
  J("heic", "IMG_0278.jpg", "bangalore/banana-pot-2.jpg"),
  J("heic", "IMG_0513.jpg", "bangalore/dosa.jpg"),
  J("heic", "IMG_5305.jpg", "bangalore/pooja-room.jpg", 2800),
  J("b2", "0798DA6E-2BD4-43B0-B1C1-C19BCA83EC8C.JPG", "bangalore/ring-stall.jpg"),
  J("b2", "1B5938F0-4D88-4B40-A31E-37850E2DF847.JPG", "bangalore/earring-stall.jpg"),
  J("b2", "20231225_174837.jpg", "bangalore/saree-shop.jpg"),
  J("b2", "20231225_181541.jpg", "bangalore/market-lane.jpg"),
  J("b2", "20231225_185441.jpg", "bangalore/silks-shopfront.jpg", 2800),
  J("b2", "20231225_185612.jpg", "bangalore/ethnic-shop.jpg"),
  J("b2", "20231225_185626.jpg", "bangalore/street-night.jpg"),
  J("b2", "20231225_191307.jpg", "bangalore/pavadai.jpg"),
  J("b2", "20231225_191749.jpg", "bangalore/jeweller-entrance.jpg"),
  J("b2", "20240106_131730.jpg", "bangalore/garden-path.jpg"),
  J("b2", "20240106_141057.jpg", "bangalore/thali-chapati.jpg", 2800),
  J("b2", "20240106_141102.jpg", "bangalore/thali-poori.jpg", 2800),
  J("b2", "20240106_141105.jpg", "bangalore/thali-meal.jpg", 2800),
  J("b2", "20240106_150113.jpg", "bangalore/house-garden.jpg", 3000),
  J("b2", "20240106_150119.jpg", "bangalore/house-garden-2.jpg", 3000),
  J("b2", "20240106_175643.jpg", "bangalore/tree-bloom.jpg"),
  J("b2", "20240106_175703.jpg", "bangalore/tree-bloom-2.jpg", 2800),
  J("b2", "20240106_175717.jpg", "bangalore/tree-bloom-3.jpg", 2800),
  J("b2", "20240106_190932.jpg", "bangalore/chaat-stall.jpg", 2400, { crop: [0, 0.32, 1, 0.68] }), // a seated passer-by at the top trimmed off
  J("b2", "20240106_191329.jpg", "bangalore/chaat-bowl.jpg"),
  J("b2", "20240107_122237.jpg", "bangalore/auto-lpg.jpg"),
  J("b2", "20240107_210446.jpg", "bangalore/shopfront-night.jpg"),
  J("b2", "20240726_123710.jpg", "bangalore/garden-front.jpg"),
  J("b2", "20240726_123718.jpg", "bangalore/garden-front-2.jpg"),
  J("b2", "20240726_180208.jpg", "bangalore/snacks.jpg"),
  J("b2", "20240726_203910.jpg", "bangalore/dinner-out.jpg", 2800),
  J("b2", "20240726_203917.jpg", "bangalore/dinner-out-2.jpg"),
  J("b2", "20240726_203926.jpg", "bangalore/dinner-out-3.jpg"),
  J("b2", "20240727_190628.jpg", "bangalore/jeweller-door.jpg", 2400, { crop: [0, 0, 0.74, 1] }), // the doorman at the right trimmed off
  J("b2", "20240727_211722.jpg", "bangalore/mirror.jpg", 2800),
  J("b2", "20240728_165553.jpg", "bangalore/dessert.jpg"),
  J("b2", "20240728_180538.jpg", "bangalore/chaat-pair.jpg"),
  J("b2", "20240728_180543.jpg", "bangalore/chaat-pair-2.jpg"),
  J("b2", "20240729_091724.jpg", "bangalore/snake-plant.jpg"),
  J("b2", "20240730_195756.jpg", "bangalore/candles.jpg", 2800),
  J("b2", "20240730_195807.jpg", "bangalore/candles-2.jpg", 2800),
  J("b2", "20240730_200642.jpg", "bangalore/candlelit-dinner.jpg", 2800),
  J("b2", "20240730_200654.jpg", "bangalore/candlelit-dinner-2.jpg", 2800),
  J("b2", "20240730_200700.jpg", "bangalore/candles-3.jpg", 2800),
  J("b2", "20240731_112528.jpg", "bangalore/sweet-corn.jpg"),
  J("b2", "20240731_112532.jpg", "bangalore/sweet-corn-2.jpg"),
  J("b2", "20240801_094352.jpg", "bangalore/garden-crotons.jpg"),
  J("b2", "20240802_094935.jpg", "bangalore/garden-canopy.jpg"),
  J("b2", "20240802_095509.jpg", "bangalore/hibiscus-leaves.jpg"),
  J("b2", "20240802_130342.jpg", "bangalore/lunch-table-man.jpg"),
  J("b2", "20240802_130740.jpg", "bangalore/lunch-table.jpg"),
  J("b2", "20240802_130745.jpg", "bangalore/lunch-table-2.jpg"),
  J("b2", "20240802_134625.jpg", "bangalore/hairwash-paste.jpg", 2800),
  J("b2", "20240802_134630.jpg", "bangalore/hairwash-paste-2.jpg", 2800),
  J("b2", "20240802_184755.jpg", "bangalore/puffed-rice.jpg"),
  J("b2", "20240803_132944.jpg", "bangalore/appalam.jpg"), // appalams, not pooris (her correction, 9 Nov)
  J("b2", "20240803_133106.jpg", "bangalore/vadam.jpg"),
  J("b2", "20240803_133112.jpg", "bangalore/lunch-pans.jpg"),
  J("b2", "20240803_133116.jpg", "bangalore/tempered-rice.jpg"),
  J("b2", "20240803_133118.jpg", "bangalore/sweet-rice.jpg"),
  J("b2", "20240803_161248.jpg", "bangalore/painted-flowers.jpg", 2800),
  J("b2", "20240803_184444.jpg", "bangalore/bookshop.jpg"),
  J("b2", "20240803_184512.jpg", "bangalore/bookshop-2.jpg"),
  J("b2", "20240803_205841.jpg", "bangalore/spice-dabba.jpg"),
  J("b2", "20240804_095403.jpg", "bangalore/rasmalai.jpg"),
  J("b2", "20240804_175917.jpg", "bangalore/shakes.jpg"),
  J("b2", "20240804_180249.jpg", "bangalore/pizza.jpg"),
  J("b2", "20240804_180310.jpg", "bangalore/pizza-2.jpg"),
  J("b2", "20240804_200317.jpg", "bangalore/mall-night.jpg", 2800),
  J("b2", "20240804_204426.jpg", "bangalore/momos.jpg"),
  J("b2", "20240804_204607.jpg", "bangalore/food-court.jpg", 2800),
  J("b2", "20240804_204611.jpg", "bangalore/food-court-2.jpg", 2800),
  J("b2", "20240804_204652.jpg", "bangalore/food-court-3.jpg"),
  J("b2", "20240807_085721.jpg", "bangalore/old-photo.jpg"),
  J("b2", "20240807_110047.jpg", "bangalore/paratha.jpg"),
  J("b2", "20240808_094024.jpg", "bangalore/ganesha.jpg"),
  J("b2", "20240808_143912.jpg", "bangalore/lunch-spread.jpg", 2800),
  J("b2", "20240808_143915.jpg", "bangalore/lunch-spread-2.jpg", 2800),
  J("b2", "20240808_204430.jpg", "bangalore/roses.jpg"),
  J("b2", "20240808_204436.jpg", "bangalore/roses-lilies.jpg"),
  J("b2", "20240808_214935.jpg", "bangalore/flowers-table.jpg", 2800),
  J("b2", "20240810_113232.jpg", "bangalore/bouquet.jpg"),
  J("fixed", "20240812_150448.jpg", "bangalore/thali-north.jpg", 2800),
  J("b2", "20240812_152842.jpg", "bangalore/golden-bowl.jpg"),
  J("fixed", "20240812_153820.jpg", "bangalore/sweets-counter.jpg", 2800),
  J("b2", "20240813_150556.jpg", "bangalore/mehendi-cone.jpg"),
  J("b2", "20240813_151520.jpg", "bangalore/rings.jpg"),
  J("b2", "20240813_171734.jpg", "bangalore/crunchy.jpg"),
  J("b2", "20240813_190545.jpg", "bangalore/tanjore-painting.jpg"),
  J("b2", "20240813_190926.jpg", "bangalore/kuthu-vilakku.jpg"),
  J("b2", "20240814_140402.jpg", "bangalore/fabric-shop.jpg", 2400, { crop: [0, 0.47, 1, 0.53] }), // the face above kept out: hands and fabric only
  J("b2", "20240814_140910.jpg", "bangalore/fabric-bag.jpg", 2800),
  J("b2", "20240814_165656.jpg", "bangalore/jhumkas.jpg"),
  J("b2", "20240815_085541.jpg", "bangalore/rangoli.jpg", 2800),
  J("b2", "20240815_085932.jpg", "bangalore/rangoli-2.jpg", 2800),
  J("b2", "20240815_232013.jpg", "bangalore/mehendi-2.jpg"),
  J("b2", "20240816_174551.jpg", "bangalore/pooja-lamps.jpg"),
  J("b2", "20240816_194424.jpg", "bangalore/alankaram.jpg"),
  J("b2", "2E3A63F3-52DF-419C-8D0C-CA665FC3C902.JPG", "bangalore/fruit-cart.jpg", 2400, { crop: [0, 0, 0.62, 1] }), // the boy at the cart kept out
  J("b2", "4DBBEB76-07C5-4698-A7AF-DD6F7FCA87BB.JPG", "bangalore/butta-roasted.jpg"),
  J("b2", "66B7802F-160E-40B4-A5F0-928D0009FC23.JPG", "bangalore/pani-puri.jpg"),
  J("b2", "6B7B12BF-7760-4AA4-B2E2-B1DF0D504159.JPG", "bangalore/pani-puri-set.jpg", 2800),
  J("b2", "9F10063F-6F16-455C-8871-3751CFF0F1DE.JPG", "bangalore/masala-puri-2.jpg"),
  J("b2", "D3232E2E-BA2D-42EF-9FB3-2B07A657A0E5.JPG", "bangalore/cafe-plate.jpg"),
  J("b2", "EE3E17BF-6AEA-4585-8AB0-2F4FB376F5B7.JPG", "bangalore/gas-cylinders.jpg", 2400, { crop: [0.18, 0.5, 0.64, 0.5] }), // cylinders only: no face, no house nameplate
  J("b2", "IMG_0499.JPG", "bangalore/chaat-pair-3.jpg"),
  J("b2", "IMG_0501.JPG", "bangalore/chaat-pair-4.jpg"),
  J("b2", "IMG_0505.JPG", "bangalore/dessert-2.jpg"),
  J("b2", "IMG_0506.JPG", "bangalore/dessert-3.jpg"),
];

// Details taken from the exported photographs above (so they run after them): [left, top, width, height] in px.
const DERIVED = [
  { from: "bangalore/fridge.jpg", out: "bangalore/singapore-magnet.jpg", rect: [795, 962, 178, 178], width: 356 }, // the Singapore magnet — a small detail, soft when large
  { from: "bangalore/spice-dabba.jpg", out: "bangalore/spice-dabba-top.jpg", rect: [0, 700, 1351, 1250] }, // the open box, from above, for the lid to lift off
];

async function derive(d) {
  const [left, top, width, height] = d.rect;
  let img = sharp(path.join(OUT, d.from)).extract({ left, top, width, height });
  if (d.width) img = img.resize({ width: d.width, kernel: "lanczos3" }).sharpen({ sigma: 0.6 });
  const info = await img.jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT, d.out));
  return `${d.out} ${info.width}x${info.height} (from ${d.from})`;
}

const dirOf = (d) => (d === "fixed" ? FIXED : d === "heic" ? HEIC : SRC[d]);

async function run(job) {
  const src = path.join(dirOf(job.dir), job.file);
  let img = sharp(src, { failOn: "none" }).rotate();
  const meta = await sharp(await img.toBuffer()).metadata();
  let { width: W, height: H } = meta;
  let base = await img.toBuffer();
  if (job.crop) {
    const [l, t, w, h] = job.crop;
    base = await sharp(base).extract({ left: Math.round(l * W), top: Math.round(t * H), width: Math.round(w * W), height: Math.round(h * H) }).toBuffer();
    ({ width: W, height: H } = await sharp(base).metadata());
  }
  if (job.blur) {
    const patches = await Promise.all(
      job.blur.map(async ([x, y, w, h]) => {
        const r = { left: Math.round(x * W), top: Math.round(y * H), width: Math.round(w * W), height: Math.round(h * H) };
        return { input: await sharp(base).extract(r).blur(40).toBuffer(), left: r.left, top: r.top };
      }),
    );
    base = await sharp(base).composite(patches).toBuffer();
  }
  let out = sharp(base).resize({ width: job.max, height: job.max, fit: "inside", withoutEnlargement: true, kernel: "lanczos3" });
  if (!job.plain) out = out.modulate({ saturation: 1.06 }).linear(1.04, -4).sharpen({ sigma: 0.7, m1: 0.6, m2: 1.4 });
  const dest = path.join(OUT, job.out);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const info = await out.jpeg({ quality: 84, mozjpeg: true }).toFile(dest);
  return `${job.out} ${info.width}x${info.height} ${Math.round(info.size / 1024)}KB`;
}

(async () => {
  const only = process.argv[2];
  for (const job of JOBS.filter((j) => !only || j.out.includes(only))) console.log(await run(job));
  for (const d of DERIVED.filter((x) => !only || x.out.includes(only) || x.from.includes(only))) console.log(await derive(d));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
