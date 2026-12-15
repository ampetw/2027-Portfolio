// Portfolio hero copy.
export const CONTENT = {
  brand: "Amelie Carrillo",
  title: { line1: "Hi! My name is", line2: "Amelie" },
  nav: [
    { label: "Work", href: "#work" },
    { label: "Play", href: "#play" },
    { label: "About", href: "#about" },
  ],
  copy: "I'm a multidisciplinary designer interested in exploring different ways culture connects with design to create meaningful experiences!",
  aboutHeading: "Hi! I’m Amelie",
  about:
    "I’m a junior majoring in graphic design and minoring in geography and industrial design at the University of Tennessee! I’m interested in exploring the intersection of culture, design, and identity. My design philosophy revolves around curiosity and experimentation. I enjoy exploring new ideas, combining my unrelated interests, and stepping outside my comfort zone to see where the creative process takes me.\n\nCurrently, I freelance for multicultural organizations around the University of Tennessee and work as a Staff Designer for the Daily Beacon. Outside of design, you can find me playing the piano, working out, and baking matcha cookies!",
  listening: {
    label: "What song I'm currently listening to:",
    title: "Cheer Me On",
    artist: "Malcolm Todd",
    cover: "./about/cheer-me-on.jpg",
    href: "https://www.youtube.com/watch?v=BtJ7iWv2Mu0",
  },
  links: [
    { label: "ameliegail.carrillo@gmail.com", href: "mailto:ameliegail.carrillo@gmail.com" },
    { label: "Instagram", href: "https://www.instagram.com/ampetw/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ameliecarrillo" },
    { label: "Resume", href: "./about/Amelie_Carrillo_Resume.pdf" },
  ],
  cta: { label: "Explore my work", href: "#work" },
  tools: {
    burst: { aria: "Hold for colour burst (or hold Space)", key: ["Hold ", "Space", " for colour burst"], touch: "Press & hold for colour burst" },
    formation: { aria: "Change formation (F)", label: "Change formation", key: "F" },
  },
} as const;
