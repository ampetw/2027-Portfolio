// Portfolio pieces shown in the work grid.
export type WorkItem = {
  id: string;
  title: string;
  kind: "image" | "video";
  src: string;
};

export const WORK: readonly WorkItem[] = [
  {
    id: "energi",
    title: "Energi — probiotic energy shots",
    kind: "image",
    src: "./work/energi-sky.jpg",
  },
  {
    id: "jumbotron-1",
    title: "LA Sparks — jumbotron animation",
    kind: "video",
    src: "./work/jumbotron-animation-1.mp4",
  },
];
