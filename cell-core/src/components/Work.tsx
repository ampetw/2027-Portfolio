import { WORK, type WorkItem } from "../work";

function WorkMedia({ item }: { item: WorkItem }) {
  if (item.kind === "video") {
    return (
      <video
        src={item.src}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        aria-label={item.title}
      />
    );
  }
  return <img src={item.src} alt={item.title} loading="lazy" />;
}

// Equal-width column grid; titles appear centered on hover (Instrument Serif / Amelie face).
export function Work() {
  return (
    <section className="work" aria-label="Selected work">
      <div className="work-rail">
        {WORK.map((item) => (
          <figure key={item.id} className="work-card" tabIndex={0}>
            <WorkMedia item={item} />
            <figcaption className="work-title">{item.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
