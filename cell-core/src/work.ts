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
    title: "KPDA Showcase",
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
    title: "Energi",
    kind: "image",
    src: "./works/energi/sky.jpg",
  },
  {
    id: "magazine-spread",
    title: "Threaded Heritage: Asia",
    kind: "image",
    src: "./works/threaded-heritage/cover.jpg",
  },
  {
    id: "fuse-typeface",
    title: "FUSE: Modular Typeface",
    kind: "image",
    src: "./works/fuse/specimen.jpg",
  },
];

