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

type Props = {
  onOpenProject: (id: string) => void;
};

// Equal-width column grid; every piece opens its project page on click.
export function Work({ onOpenProject }: Props) {
  return (
    <section className="work" aria-label="Selected work">
      <div className="work-rail">
        {WORK.map((item) => (
          <figure
            key={item.id}
            className="work-card is-link"
            tabIndex={0}
            role="link"
            aria-label={`Open ${item.title}`}
            onClick={() => onOpenProject(item.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenProject(item.id);
              }
            }}
          >
            <WorkMedia item={item} />
            <figcaption className="work-title">{item.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
