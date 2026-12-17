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
    id: "protein-graphic",
    title: "Protein Graphic",
    kind: "image",
    src: "./play/protein-graphic.png",
  },
  {
    id: "type-specimen",
    title: "Type Specimen",
    kind: "image",
    src: "./play/type-specimen.jpg",
  },
  {
    id: "langmuir-cover",
    title: "Langmuir Cover",
    kind: "image",
    src: "./play/langmuir-cover.jpg",
  },
  {
    id: "magazine-spread-play",
    title: "Magazine Spread",
    kind: "image",
    src: "./play/magazine-spread.jpg",
  },
  {
    id: "beam",
    title: "beam",
    kind: "image",
    src: "./play/beam.jpg",
  },
  {
    id: "reroute-runoffs",
    title: "Reroute Runoffs",
    kind: "image",
    src: "./play/reroute-runoffs.jpg",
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
