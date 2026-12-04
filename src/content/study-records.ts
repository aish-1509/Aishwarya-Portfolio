/** Public evaluation summaries. Each row names the unit of analysis and the actual split. */
export const studies = {
  thesis: {
    name: "AAPred",
    records: 577,
    split: "10-fold GroupKFold by PDB ID",
    rmse: "1.824 ± 0.139",
    pearson: "0.507 ± 0.078",
    grade: "A",
    code: "https://github.com/aish-1509/AAPred",
  },
  checkpoint: {
    name: "AAPred checkpoint",
    split: "Held-out partition used for checkpoint assessment",
    rmse: "1.5904",
    pearson: "0.6677",
  },
  manuscript: {
    name: "GEPBind",
    split: "Antigen-cluster-disjoint holdout",
    rmse: "1.569",
    pearson: "0.575",
    status: "Co-authored manuscript submitted to ECCB 2026",
  },
  panasonic: { context: "32K–128K", peakMemoryReduction: "35%" },
} as const;
