// Personal / play pieces (files live in public/play).
export type PlayItem = {
  id: string;
  title: string;
  kind: "image" | "video";
  src: string;
};

export const PLAY: readonly PlayItem[] = [
  {
    id: "sprint-2-amelie",
    title: "Sprint 2 Zine",
    kind: "image",
    src: "./play/sprint-2-amelie.gif",
  },
  {
    id: "night-market",
    title: "KPDA Night Market Performance",
    kind: "image",
    src: "./play/night-market.jpg",
  },
  {
    id: "donuts",
    title: "Donuts",
    kind: "image",
    src: "./play/donuts.png",
  },
  {
    id: "portrait",
    title: "Portrait",
    kind: "image",
    src: "./play/portrait.png",
  },
  {
    id: "still-life",
    title: "Still Life",
    kind: "image",
    src: "./play/still-life.png",
  },
  {
    id: "egg-sequence",
    title: "Egg Sequence",
    kind: "image",
    src: "./play/egg-sequence.png",
  },
  {
    id: "frog-1",
    title: "Frog Study 1",
    kind: "image",
    src: "./play/frog-1.png",
  },
  {
    id: "pantry",
    title: "Pantry",
    kind: "image",
    src: "./play/pantry.png",
  },
  {
    id: "frog-2",
    title: "Frog Study 2",
    kind: "image",
    src: "./play/frog-2.png",
  },
  {
    id: "peppers",
    title: "Peppers",
    kind: "image",
    src: "./play/peppers.png",
  },
];
