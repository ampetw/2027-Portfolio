import { WORK } from "./work";

// Case-study pages opened from the work grid (one per Work item).
export type ProjectMedia = {
  kind: "image" | "video";
  src: string;
  /** Spans the full gallery width within page margins (breaks out of columns). */
  span?: "full";
  /** For split layout: which column this media belongs to. */
  column?: "left" | "right";
};

export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  id: string;
  title: string;
  date: string;
  description: string;
  media: readonly ProjectMedia[];
  /** Optional links shown under the description (e.g. full video). */
  links?: readonly ProjectLink[];
  /** full = page-width; wide = inset; split = fixed two-column placement. */
  layout?: "full" | "wide" | "split";
};

const DETAILS: Record<
  string,
  {
    title?: string;
    date: string;
    description: string;
    media?: readonly ProjectMedia[];
    links?: readonly ProjectLink[];
    layout?: "full" | "wide" | "split";
  }
> = {
  "jumbotron-1": {
    title: "LA Sparks: Ube Theme Night Branding",
    date: "October 2026",
    description:
      "Theme night branding the Los Angeles Sparks that celebrates ube, a popular ingredient used in Filipino cuisine, and the Filipino community within Los Angeles.",
    media: [
      { kind: "image", src: "./works/ube-night/wordmarks.jpg" },
      { kind: "video", src: "./works/ube-night/jumbotron.mp4" },
      { kind: "video", src: "./works/ube-night/banner.mp4" },
      { kind: "image", src: "./works/ube-night/jersey.jpg" },
      { kind: "image", src: "./works/ube-night/shirts.jpg" },
      { kind: "image", src: "./works/ube-night/plate.jpg" },
      { kind: "image", src: "./works/ube-night/stickers.jpg" },
      { kind: "image", src: "./works/ube-night/boba.jpg" },
      { kind: "image", src: "./works/ube-night/cookie.jpg" },
    ],
  },
  "kpda-showcase": {
    title: "KPDA — 2024 Dance Showcase",
    date: "April 2026",
    description:
      "Branding for the University of Tennessee's K-pop Dance Association's (KPDA) dance showcase including visual elements inspired by songs Tricky House by Xikers and God's Menu by Stray Kids.",
    media: [
      { kind: "image", src: "./works/kpda-showcase.png" },
      { kind: "image", src: "./works/kpda/flyer.jpg" },
      { kind: "image", src: "./works/kpda/shirts.jpg" },
      { kind: "video", src: "./works/kpda/recording.mp4" },
    ],
  },
  "amelies-world": {
    title: "Music Visualizer: Amelie's World",
    date: "June 2026",
    description:
      "A music visualizer that explores the emotions I feel based on a curated playlist of some my favorite songs. Special thanks to the Ordinary People Studio and the University of Tennessee School of Design for hosting this workshop.",
    links: [
      {
        label: "Link to Full Video",
        href: "https://youtu.be/95krtLKLwNE?si=dBg8u0K1q87kmj-d",
      },
    ],
    media: [
      { kind: "image", src: "./works/amelies-world/kumomi.gif" },
      { kind: "image", src: "./works/amelies-world/clarity.gif" },
      { kind: "image", src: "./works/amelies-world/parfum.gif" },
      { kind: "image", src: "./works/amelies-world/sunshine.gif" },
      { kind: "video", src: "./works/amelies-world/damag.mp4" },
      { kind: "image", src: "./works/amelies-world/colde.gif" },
    ],
  },
  energi: {
    title: "Energi",
    date: "August 2026",
    description:
      "Energi is a probiotic energy shot marketed towards health-conscious college students with design inspired by probiotic forms.",
    media: [
      { kind: "image", src: "./works/energi/labels.png" },
      { kind: "image", src: "./works/energi/sky.jpg" },
      { kind: "image", src: "./works/energi/lawn.jpg" },
      { kind: "image", src: "./works/energi/grass.jpg" },
    ],
  },
  "magazine-spread": {
    title: "Threaded Heritage: Asia",
    date: "2025",
    description:
      "Threaded Heritage is a multicultural fashion newspaper exploring trends, events, and cultural conversations across Asia. Red highlighted annotations within each article emphasize key takeaways, making information more accessible and engaging for younger readers.",
    layout: "split",
    media: [
      { kind: "image", src: "./works/threaded-heritage/cover.jpg", column: "left" },
      { kind: "image", src: "./works/threaded-heritage/newspaper.gif", column: "left" },
      { kind: "image", src: "./works/threaded-heritage/poster.jpg", column: "right" },
    ],
  },
  "fuse-typeface": {
    title: "FUSE",
    date: "March 2025",
    description:
      'This modular typeface conceptually represents the fusion of the Latin alphabet and a traditional Filipino script called baybayin by using modular elements of the translation of "fuse" in baybayin.',
    media: [
      { kind: "image", src: "./works/fuse/specimen.jpg" },
      { kind: "image", src: "./works/fuse/hot-sauce.jpg" },
      { kind: "image", src: "./works/fuse/magsama.jpg" },
      { kind: "image", src: "./works/fuse/mango.jpg" },
      { kind: "image", src: "./works/fuse/baybayin-process.jpg", span: "full" },
    ],
  },
};

function mediaFromWork(id: string): ProjectMedia[] {
  const item = WORK.find((w) => w.id === id);
  if (!item) return [];
  return [{ kind: item.kind, src: item.src }];
}

export const PROJECTS: Record<string, Project> = Object.fromEntries(
  WORK.map((item) => {
    const detail = DETAILS[item.id];
    return [
      item.id,
      {
        id: item.id,
        title: detail?.title ?? item.title,
        date: detail?.date ?? "2025",
        description: detail?.description ?? item.title,
        media: detail?.media ?? mediaFromWork(item.id),
        links: detail?.links,
        layout: detail?.layout,
      } satisfies Project,
    ];
  }),
);

export function getProject(id: string): Project | undefined {
  return PROJECTS[id];
}

/** Next work piece in grid order (wraps around). */
export function getNextProjectId(id: string): string {
  const i = WORK.findIndex((w) => w.id === id);
  if (i < 0) return WORK[0]?.id ?? id;
  return WORK[(i + 1) % WORK.length]!.id;
}
