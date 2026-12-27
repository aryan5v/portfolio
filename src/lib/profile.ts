export const name = "Aryan Kumar";
export const email = "1@aryank.xyz";
export const social = {
  github: "https://github.com/aryan5v",
  linkedin: "https://www.linkedin.com/in/aryan-kumar01",
  x: "https://x.com/aryan_xv",
};

export const work = [
  ["intro"],
  ["at", { text: "hao ai lab", href: "https://haoailab.com" }, "labWork",
    { text: "fastvideo", href: "https://github.com/hao-ai-lab/FastVideo" },
    "study", { text: "san josé state", href: "https://www.sjsu.edu/math/" }, "research",
    { text: "jesse geneson", href: "https://www.sjsu.edu/math/about-us/faculty/jesse-geneson.php" }, "researchEnd"],
  ["location"],
] as const;

export const papers = [
  {
    title: "JetDiffusion: Pushing the Speed Limits of Video Generation with NVFP4 Sparse Attention",
    href: "https://arxiv.org/abs/2611.33268",
    authors: ["Yulun Wu", "Zihan Min", "Minshen Zhang", "Kaiqin Kong", "Ji Xie", "Will Lin", "Junda Chen", "Wenxuan Tan", "Aryan Kumar", "Loay Rashid", "Qingyu Yin", "Hao Zhang"],
    venue: "ICLR 2027",
    detail: "speed",
    link: "https://openreview.net/forum?id=YEXEpbOENl",
    label: "openreview",
  },
  {
    title: "Weak k-metric dimension of Hamming graphs: rectangular products and near-maximum parameters",
    href: "https://arxiv.org/abs/2609.32161",
    authors: ["Aryan Kumar"],
    venue: "preprint",
    year: "2026",
    detail: "solo",
    link: "https://github.com/aryan5v/weak-k-metric-conjecture",
    label: "code",
  },
] as const;

export const contributions = [
  { title: "FastVideo", repo: "hao-ai-lab/FastVideo", detail: "fastvideo", pulls: [1244, 1363, 1434, 1638, 1705] },
  { title: "Dreamverse Harness", repo: "fastvideo-project/dreamverse-harness", detail: "dreamverse", pulls: [182, 183, 184, 197] },
] as const;

export function mergedWork(repo: string) {
  return `https://github.com/${repo}/pulls?q=is%3Apr+is%3Amerged+author%3Aaryan5v`;
}
