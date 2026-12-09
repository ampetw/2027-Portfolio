import { WORK } from "../work";

// Equal-width column grid; titles appear centered on hover (Instrument Serif / Amelie face).
export function Work() {
  return (
    <section className="work" aria-label="Selected work">
      <div className="work-rail">
        {WORK.map((item) => (
          <figure key={item.id} className="work-card" tabIndex={0}>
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
            <figcaption className="work-title">{item.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
