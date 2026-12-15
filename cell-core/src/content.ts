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
  aboutHeading: "Hi! I’m Amelie",
  about:
    "I’m a junior majoring in graphic design and minoring in geography and industrial design @ UTK! I’m interested in exploring the intersection between, culture, design, and identity. Currently, I’m a freelancer for multicultural organizations around the University of Tennessee and work as a staff designer for the Daily Beacon. Outside of design, you can find me playing the piano, working out, and baking matcha cookies!",
  links: [
    { label: "ameliegail.carrillo@gmail.com", href: "mailto:ameliegail.carrillo@gmail.com" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ameliecarrillo" },
    { label: "Resume", href: "./about/Amelie_Carrillo_Resume.pdf" },
  ],
  cta: { label: "Explore my work", href: "#work" },
  tools: {
    burst: { aria: "Hold for colour burst (or hold Space)", key: ["Hold ", "Space", " for colour burst"], touch: "Press & hold for colour burst" },
    formation: { aria: "Change formation (F)", label: "Change formation", key: "F" },
  },
} as const;
