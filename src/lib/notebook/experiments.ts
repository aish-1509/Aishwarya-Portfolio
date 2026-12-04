export const experiments = [
  {
    id: "evaluation",
    title: "When should a judge abstain?",
    field: "LLM evaluation",
    method:
      "Threshold a set of scored answers and compare the decisions with human labels.",
    limit:
      "Eight invented judge scores illustrate the trade-off. They cannot estimate a deployed model’s quality.",
    control: "Minimum judge score",
    min: 0,
    max: 100,
    step: 5,
    initial: 65,
    unit: "%",
    link: "/work/llm-evaluation-panasonic",
  },
  {
    id: "retrieval",
    title: "Find the missing evidence",
    field: "RAG failure analysis",
    method:
      "Rank a small document collection by inverse document frequency, then test whether the retrieved passages support the answer.",
    limit:
      "Lexical retrieval can miss paraphrases. A matching passage establishes retrieval coverage only.",
    control: "Passages retrieved",
    min: 1,
    max: 4,
    step: 1,
    initial: 2,
    unit: "",
    link: "/research#assistant",
  },
  {
    id: "attention",
    title: "Inside one attention head",
    field: "Transformer attention",
    method:
      "Compute scaled dot products between a query and four keys, then normalise the scores with softmax.",
    limit:
      "The two-dimensional vectors are hand-authored. The weights illustrate the operation independently of a trained language model.",
    control: "Softmax temperature",
    min: 0.25,
    max: 3,
    step: 0.25,
    initial: 1,
    unit: "",
    link: "https://github.com/aish-1509/visual-transformer-from-scratch",
  },
  {
    id: "splits",
    title: "Can the test set keep a secret?",
    field: "Molecular machine learning",
    method:
      "Evaluate a nearest-neighbour regressor on synthetic descriptor pairs. Switch between holding out individual observations and holding out whole molecular groups.",
    limit:
      "Group identities and measurements are invented. The errors describe this teaching dataset only.",
    control: "Weight on the second descriptor",
    min: 0,
    max: 3,
    step: 0.25,
    initial: 1,
    unit: "",
    link: "/research",
  },
  {
    id: "vision",
    title: "Read a damaged digit",
    field: "Computer vision",
    method:
      "Flip pixels on a 5 × 7 glyph and classify the resulting bitmap by Hamming distance to four templates.",
    limit:
      "This is live template matching on binary pixels. The industrial project used a separate YOLOv8 detector.",
    control: "Flipped pixels",
    min: 0,
    max: 22,
    step: 1,
    initial: 4,
    unit: "",
    link: "/work/production-ocr",
  },
  {
    id: "point-cloud",
    title: "Thin a point cloud",
    field: "Robotics and 3D vision",
    method:
      "Partition a generated 3D surface into voxels and replace the points in each occupied cell with their centroid.",
    limit:
      "The input is an analytic surface in arbitrary units. Voxel occupancy depends on scale and grid alignment.",
    control: "Voxel edge length",
    min: 0.1,
    max: 1.5,
    step: 0.1,
    initial: 0.4,
    unit: "",
    link: "/work/point-cloud",
  },
] as const;
export type ExperimentId = (typeof experiments)[number]["id"];
export type Reading = { label: string; value: number };
export type Result = {
  headline: string;
  detail: string;
  series: Reading[];
  pixels?: number[];
  points?: number[][];
};
export const passages = [
  "The red archive stores notebooks on the upper shelf.",
  "The blue archive opens at nine. Its map collection is downstairs.",
  "Use the west staircase to return borrowed maps.",
  "The field station records rain every morning.",
];
export const queries = [
  { question: "Which archive opens at nine?", gold: 1 },
  { question: "Where do I return maps?", gold: 2 },
  { question: "Where is the pluviometer?", gold: 3 },
];
export const tokens = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
export function retrieve(query: string, corpus: readonly string[]) {
  const docs = corpus.map((s) => new Set(tokens(s)));
  const terms = [...new Set(tokens(query))].filter(
    (t) =>
      ![
        "the",
        "a",
        "at",
        "do",
        "i",
        "where",
        "what",
        "which",
        "is",
        "to",
        "of",
        "on",
        "in",
        "does",
        "how",
        "me",
        "about",
        "her",
        "she",
        "and",
        "can",
        "you",
        "tell",
        "did",
        "your",
        "my",
        "for",
      ].includes(t),
  );
  return docs
    .map((doc, i) => ({
      i,
      score: terms.reduce(
        (sum, t) =>
          sum +
          (doc.has(t)
            ? Math.log(1 + docs.length / docs.filter((d) => d.has(t)).length)
            : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score || a.i - b.i);
}
export const glyphs = [
  ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
].map((rows) => rows.join("").split("").map(Number));
const r = (label: string, value: number) => ({ label, value });
export const options = {
  retrieval: queries.map((q) => q.question),
  attention: ["signal", "noise", "sensor", "reading"],
  splits: ["Observation holdout", "Group holdout"],
  vision: ["0", "1", "2", "3"],
};
export function calculate(id: ExperimentId, value: number, choice = 0): Result {
  if (id === "evaluation") {
    const scored = [
      [95, 1],
      [88, 1],
      [80, 0],
      [72, 1],
      [65, 0],
      [55, 1],
      [44, 0],
      [20, 0],
    ];
    const counts = [0, 0, 0, 0];
    for (const [score, truth] of scored)
      counts[score >= value ? (truth ? 0 : 1) : truth ? 2 : 3]++;
    const [tp, fp, fn] = counts;
    return {
      headline:
        tp + fp
          ? ((100 * tp) / (tp + fp)).toFixed(0) + "% precision"
          : "Precision undefined",
      detail:
        tp +
        fp +
        " accepted out of 8. Recall among the four supported answers is " +
        ((100 * tp) / (tp + fn)).toFixed(0) +
        "%.",
      series: [
        "True positives",
        "False positives",
        "False negatives",
        "True negatives",
      ].map((s, i) => r(s, counts[i])),
    };
  }
  if (id === "retrieval") {
    const q = queries[choice],
      ranked = retrieve(q.question, passages)
        .filter((x) => x.score > 0)
        .slice(0, value);
    const found = ranked.some((x) => x.i === q.gold);
    return {
      headline: found ? "Evidence retrieved" : "Retrieval miss",
      detail:
        "Reference passage " +
        (q.gold + 1) +
        ". " +
        passages[q.gold] +
        " A generator would still need to use that evidence correctly.",
      series: ranked.map((x) =>
        r("Passage " + (x.i + 1) + " · " + passages[x.i], +x.score.toFixed(3)),
      ),
    };
  }
  if (id === "attention") {
    const keys = [
        [1, 0],
        [0, 1],
        [0.8, 0.2],
        [0.65, 0.35],
      ],
      q = keys[choice];
    const scores = keys.map(
      (k) => (q[0] * k[0] + q[1] * k[1]) / (Math.sqrt(2) * value),
    );
    const exps = scores.map((x) => Math.exp(x - Math.max(...scores))),
      total = exps.reduce((a, b) => a + b);
    const weights = exps.map((x) => x / total);
    return {
      headline:
        (100 * Math.max(...weights)).toFixed(1) + "% on the strongest key",
      detail:
        "Each weight is exp(score) divided by the sum of all four exponentials. Lower temperatures concentrate the distribution.",
      series: weights.map((v, i) => r(options.attention[i], v)),
    };
  }
  if (id === "splits") {
    const groups = [
      [0, 1, 2],
      [1, 4, 8],
      [2, 1, 3],
      [3, 0, 6],
      [4, 4, 2],
      [5, 2, 9],
    ];
    const obs = groups.flatMap(([x, y, target], g) =>
      [0, 1, 2].map((j) => ({
        g,
        j,
        x: x + 0.02 * j,
        y: y - 0.03 * j,
        target: target + 0.05 * j,
      })),
    );
    const isTest = (o: (typeof obs)[number]) =>
      choice === 0 ? o.j === 2 : o.g >= 4;
    const train = obs.filter((o) => !isTest(o)),
      test = obs.filter(isTest);
    const errs = test.map((o) => {
      const dist = (p: typeof o) => (o.x - p.x) ** 2 + value * (o.y - p.y) ** 2;
      const nn = train.reduce((best, p) => (dist(p) < dist(best) ? p : best));
      return Math.abs(nn.target - o.target);
    });
    const shared = new Set(
      test.filter((o) => train.some((p) => p.g === o.g)).map((o) => o.g),
    ).size;
    return {
      headline:
        (errs.reduce((a, b) => a + b) / errs.length).toFixed(2) +
        " mean absolute error",
      detail:
        train.length +
        " training rows, " +
        test.length +
        " test rows. " +
        shared +
        " groups appear on both sides. Positive errors below are absolute deviations in arbitrary units.",
      series: errs.map((v, i) =>
        r("Test " + (i + 1) + " · group " + (test[i].g + 1), v),
      ),
    };
  }
  if (id === "vision") {
    const px = [...glyphs[choice]];
    for (let i = 0; i < value; i++) {
      const j = (i * 13 + 6) % 35;
      px[j] = 1 - px[j];
    }
    const distances = glyphs.map((g) =>
        g.reduce((sum, p, i) => sum + Number(p !== px[i]), 0),
      ),
      min = Math.min(...distances);
    const winners = distances.flatMap((d, i) => (d === min ? [i] : []));
    return {
      headline:
        winners.length === 1 ? "Prediction " + winners[0] : "Ambiguous match",
      detail:
        "Source digit " +
        choice +
        ". Minimum distance " +
        min +
        " of 35 pixels. Smaller distance means a closer match.",
      series: distances.map((v, i) => r("Digit " + i, v)),
      pixels: px,
    };
  }
  const cells = new Map<string, { sum: number[]; n: number }>();
  for (let ix = 0; ix < 32; ix++)
    for (let iy = 0; iy < 24; iy++) {
      const x = ix / 8,
        y = iy / 8,
        z = Math.sin(x * 2) * Math.cos(y);
      const key = [x, y, z].map((n) => Math.floor(n / value)).join("/");
      const cell = cells.get(key) ?? { sum: [0, 0, 0], n: 0 };
      cell.n++;
      [x, y, z].forEach((v, k) => (cell.sum[k] += v));
      cells.set(key, cell);
    }
  const points = [...cells.values()].map((c) => c.sum.map((v) => v / c.n));
  return {
    headline: points.length + " centroids",
    detail:
      "768 input points. Each retained point is the mean 3D position in an occupied voxel. The plot is an oblique projection.",
    series: [r("Input points", 768), r("Occupied voxels", points.length)],
    points,
  };
}
