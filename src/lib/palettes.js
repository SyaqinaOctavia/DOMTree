export const PALETTES = {
  sage: {
    bg: "#FBF7F2", surface: "#FFFFFF", ink: "#2E2A26", subInk: "#6B645D",
    border: "rgba(46,42,38,0.08)", borderStrong: "rgba(46,42,38,0.14)",
    accent: "oklch(0.78 0.08 150)", accentDeep: "oklch(0.55 0.10 150)", accentSoft: "oklch(0.94 0.04 150)",
    current: "oklch(0.82 0.10 40)", currentDeep: "oklch(0.60 0.14 40)", currentSoft: "oklch(0.95 0.05 40)",
    visited: "oklch(0.80 0.08 300)", visitedDeep: "oklch(0.55 0.12 300)", visitedSoft: "oklch(0.95 0.04 300)",
    match: "oklch(0.85 0.10 80)", matchDeep: "oklch(0.60 0.14 80)"
  },
  peach: {
    bg: "#FFF5EF", surface: "#FFFFFF", ink: "#3B2A22", subInk: "#7A5E50",
    border: "rgba(59,42,34,0.08)", borderStrong: "rgba(59,42,34,0.14)",
    accent: "oklch(0.82 0.08 40)", accentDeep: "oklch(0.60 0.14 40)", accentSoft: "oklch(0.95 0.04 40)",
    current: "oklch(0.78 0.10 340)", currentDeep: "oklch(0.55 0.14 340)", currentSoft: "oklch(0.95 0.04 340)",
    visited: "oklch(0.80 0.08 200)", visitedDeep: "oklch(0.55 0.12 220)", visitedSoft: "oklch(0.95 0.04 220)",
    match: "oklch(0.85 0.10 110)", matchDeep: "oklch(0.60 0.14 110)"
  },
  lavender: {
    bg: "#F6F3FB", surface: "#FFFFFF", ink: "#2A2438", subInk: "#6A6080",
    border: "rgba(42,36,56,0.08)", borderStrong: "rgba(42,36,56,0.14)",
    accent: "oklch(0.78 0.08 300)", accentDeep: "oklch(0.55 0.12 300)", accentSoft: "oklch(0.95 0.04 300)",
    current: "oklch(0.82 0.10 40)", currentDeep: "oklch(0.60 0.14 40)", currentSoft: "oklch(0.95 0.04 40)",
    visited: "oklch(0.80 0.08 180)", visitedDeep: "oklch(0.55 0.12 180)", visitedSoft: "oklch(0.95 0.04 180)",
    match: "oklch(0.85 0.10 80)", matchDeep: "oklch(0.60 0.14 80)"
  }
};

export const DEFAULT_TWEAKS = {
  palette: "peach",
  nodeStyle: "rounded",
  edgeStyle: "step",
};
