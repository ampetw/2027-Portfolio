// Portfolio pieces shown in the work grid (files live in public/works).
export type WorkItem = {
  id: string;
  title: string;
  kind: "image" | "video";
  src: string;
};

export const WORK: readonly WorkItem[] = [
  {
    id: "jumbotron-1",
    title: "LA Sparks: Ube Theme Night Branding",
    kind: "video",
    src: "./works/ube-night/jumbotron.mp4",
  },
  {
    id: "kpda-showcase",
    title: "KPDA — 2024 Dance Showcase",
    kind: "image",
    src: "./works/kpda-showcase.png",
  },
  {
    id: "amelies-world",
    title: "Music Visualizer: Amelie's World",
    kind: "video",
    src: "./works/amelies-world.mp4",
  },
  {
    id: "energi",
    title: "Energi — probiotic energy shots",
    kind: "image",
    src: "./works/energi/sky.jpg",
  },
  {
    id: "piano-keys",
    title: "Piano Keys",
    kind: "image",
    src: "./works/piano-keys.png",
  },
  {
    id: "magazine-spread",
    title: "Magazine Spread",
    kind: "image",
    src: "./works/magazine-spread.jpg",
  },
  {
    id: "fuse-typeface",
    title: "FUSE — modular typeface",
    kind: "image",
    src: "./works/fuse-typeface.png",
  },
];

