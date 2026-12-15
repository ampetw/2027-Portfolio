import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/hero.css";
import "./styles/work.css";
import "./styles/about.css";
import "./styles/project.css";

// No StrictMode: the engine attaches once to the rendered page, as the original script did (its cleanup is real,
// but a second start would rebuild the scene and replay the intro).
createRoot(document.getElementById("root")!).render(<App />);
