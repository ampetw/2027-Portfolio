import { useEffect, useState, useSyncExternalStore } from "react";
import { getNextProjectId, getProject, type ProjectMedia } from "../projects";

function subscribeMinWidth640(onChange: () => void) {
  const mq = window.matchMedia("(min-width: 640px)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function getMinWidth640() {
  return window.matchMedia("(min-width: 640px)").matches;
}

type Props = {
  id: string;
  onNext: (id: string) => void;
};

const NEXT_ARROW = (
  <svg viewBox="0 0 9 11" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M0.351562 2.55172H8.03156V10M8.03156 2.55172L0.351562 10M0.351562 0.5H8.35156" stroke="currentColor" />
  </svg>
);

function Media({
  item,
  alt,
  eager,
}: {
  item: ProjectMedia;
  alt?: string;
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
        aria-label={alt}
      />
    );
  }
  return <img src={item.src} alt={alt ?? ""} loading={eager ? "eager" : "lazy"} />;
}

// Case study: date/title/description, media gallery (lightbox on tablet+), then Next Project CTA.
export function Project({ id, onNext }: Props) {
  const project = getProject(id);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const canLightbox = useSyncExternalStore(subscribeMinWidth640, getMinWidth640, () => false);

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

  if (!project) return null;

  const nextId = getNextProjectId(id);
  const zoomable = canLightbox && project.layout !== "full" && project.layout !== "wide";
  const active = lightbox !== null ? project.media[lightbox] : null;

  return (
    <section
      className={`project${project.layout === "full" ? " is-full" : ""}${project.layout === "wide" ? " is-wide" : ""}${zoomable ? " can-lightbox" : ""}`}
      aria-label={project.title}
    >
      <div className="project-copy">
        <p className="project-date">{project.date}</p>
        <h2 className="project-heading">{project.title}</h2>
        <p>{project.description}</p>
        {project.links?.map((link) => (
          <p key={link.href} className="project-desc-link">
            <a href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          </p>
        ))}
      </div>
      <div className="project-gallery" aria-label={`${project.title} gallery`}>
        {project.media.map((item, i) => (
          <figure
            key={`${item.src}-${i}`}
            className={`project-shot${zoomable ? " is-zoomable" : ""}`}
            onClick={zoomable ? () => setLightbox(i) : undefined}
            onKeyDown={
              zoomable
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setLightbox(i);
                    }
                  }
                : undefined
            }
            role={zoomable ? "button" : undefined}
            tabIndex={zoomable ? 0 : undefined}
            aria-label={zoomable ? `View ${project.title} media fullscreen` : undefined}
          >
            <Media item={item} alt={i === 0 ? project.title : undefined} eager={i === 0} />
          </figure>
        ))}
      </div>
      <div className="project-next-row">
        <button
          className="cta project-next"
          type="button"
          onClick={() => onNext(nextId)}
        >
          Next Project
          {NEXT_ARROW}
          <span className="rule" />
        </button>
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
            <Media item={active} alt={project.title} eager />
          </div>
        </div>
      )}
    </section>
  );
}
