// Portfolio hero copy.
export const CONTENT = {
  brand: "Amelie Carrillo",
  title: { line1: "Hi! My name is", line2: "Amelie" },
  nav: [
    { label: "Work", href: "#work" },
    { label: "Play", href: "#play" },
    { label: "About", href: "#about" },
  ],
  copy: "I am a multidisciplinary graphic design student interested in exploring different ways culture can connect with design and exploring different ways to create meaningful experiences!",
  cta: { label: "Explore my work", href: "#work" },
  tools: {
    burst: { aria: "Hold for colour burst (or hold Space)", key: ["Hold ", "Space", " for colour burst"], touch: "Press & hold for colour burst" },
    formation: { aria: "Change formation (F)", label: "Change formation", key: "F" },
  },
} as const;
