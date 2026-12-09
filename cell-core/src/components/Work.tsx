import { WORK } from "../work";

// Equal-width column grid; each piece keeps its full aspect ratio (nothing cropped).
export function Work() {
  return (
    <section className="work" aria-label="Selected work">
      <div className="work-rail">
        {WORK.map((item) => (
          <figure key={item.id} className="work-card">
            {item.kind === "video" ? (
              <video
                src={item.src}
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
                aria-label={item.title}
              />
            ) : (
              <img src={item.src} alt={item.title} loading="lazy" />
            )}
            <figcaption>{item.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
