import { useEffect, useState, useSyncExternalStore } from "react";
import { PLAY, type PlayItem } from "../play";

function subscribeMinWidth640(onChange: () => void) {
  const mq = window.matchMedia("(min-width: 640px)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function getMinWidth640() {
  return window.matchMedia("(min-width: 640px)").matches;
}

function PlayMedia({
  item,
  eager,
}: {
  item: PlayItem;
  eager?: boolean;
}) {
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
  return (
    <img
      src={item.src}
      alt={item.title}
      loading={eager ? "eager" : "lazy"}
    />
  );
}

// Same column grid as Work, without hover title overlays. Lightbox on tablet / laptop+.
export function Play() {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const canLightbox = useSyncExternalStore(subscribeMinWidth640, getMinWidth640, () => false);
  const active = lightbox !== null ? PLAY[lightbox] : null;

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("lightbox-open");
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.body.classList.remove("lightbox-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox]);

  return (
    <section
      className={`work play${canLightbox ? " can-lightbox" : ""}`}
      aria-label="Play"
    >
      <div className="work-rail">
        {PLAY.map((item, i) => (
          <figure
            key={item.id}
            className={`work-card play-card${canLightbox ? " is-zoomable" : ""}`}
            onClick={canLightbox ? () => setLightbox(i) : undefined}
            onKeyDown={
              canLightbox
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setLightbox(i);
                    }
                  }
                : undefined
            }
            role={canLightbox ? "button" : undefined}
            tabIndex={canLightbox ? 0 : undefined}
            aria-label={canLightbox ? `View ${item.title} fullscreen` : item.title}
          >
            <PlayMedia item={item} />
          </figure>
        ))}
      </div>

      {active && (
        <div
          className="project-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen media"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            className="project-lightbox-close"
            aria-label="Close fullscreen"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox(null);
            }}
          >
            X
          </button>
          <div
            className="project-lightbox-frame"
            onClick={(e) => e.stopPropagation()}
          >
            <PlayMedia item={active} eager />
          </div>
        </div>
      )}
    </section>
  );
}
