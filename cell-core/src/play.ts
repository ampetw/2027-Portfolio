// Personal / play pieces (same media shape as work; files can live in public/works or public/play).
export type PlayItem = {
  id: string;
  title: string;
  kind: "image" | "video";
  src: string;
};

export const PLAY: readonly PlayItem[] = [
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
];
