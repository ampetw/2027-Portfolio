import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { PLAY, type PlayItem } from "../play";
import { Lightbox } from "./Lightbox";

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
  const lastLightbox = useRef(0);
  const canLightbox = useSyncExternalStore(subscribeMinWidth640, getMinWidth640, () => false);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  if (lightbox !== null) lastLightbox.current = lightbox;
  const active = PLAY[lightbox ?? lastLightbox.current];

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

      <Lightbox open={lightbox !== null} onClose={closeLightbox}>
        {active ? <PlayMedia item={active} eager /> : null}
      </Lightbox>
    </section>
  );
}
