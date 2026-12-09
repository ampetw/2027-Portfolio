import { PLAY, type PlayItem } from "../play";

function PlayMedia({ item }: { item: PlayItem }) {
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

// Same column grid as Work, without hover title overlays.
export function Play() {
  return (
    <section className="work play" aria-label="Play">
      <div className="work-rail">
        {PLAY.map((item) => (
          <figure key={item.id} className="work-card play-card">
            <PlayMedia item={item} />
          </figure>
        ))}
      </div>
    </section>
  );
}
