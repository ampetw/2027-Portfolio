import { getNextProjectId, getProject } from "../projects";

type Props = {
  id: string;
  onNext: (id: string) => void;
};

const NEXT_ARROW = (
  <svg viewBox="0 0 9 11" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M0.351562 2.55172H8.03156V10M8.03156 2.55172L0.351562 10M0.351562 0.5H8.35156" stroke="currentColor" />
  </svg>
);

// Case study: date/title/description, media gallery, then Next Project CTA.
export function Project({ id, onNext }: Props) {
  const project = getProject(id);
  if (!project) return null;

  const nextId = getNextProjectId(id);

  return (
    <section
      className={`project${project.layout === "full" ? " is-full" : ""}${project.layout === "wide" ? " is-wide" : ""}`}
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
          <figure key={`${item.src}-${i}`} className="project-shot">
            {item.kind === "video" ? (
              <video
                src={item.src}
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
                aria-label={i === 0 ? project.title : undefined}
              />
            ) : (
              <img
                src={item.src}
                alt={i === 0 ? project.title : ""}
                loading={i === 0 ? "eager" : "lazy"}
              />
            )}
          </figure>
        ))}
      </div>
      <button
        className="cta project-next"
        type="button"
        onClick={() => onNext(nextId)}
      >
        Next Project
        {NEXT_ARROW}
        <span className="rule" />
      </button>
    </section>
  );
}
