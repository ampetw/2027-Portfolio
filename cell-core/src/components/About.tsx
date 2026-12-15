import { CONTENT } from "../content";

// Portrait left (viewport-tall with margins), bio + contact links right.
export function About() {
  return (
    <section className="about" aria-label="About">
      <figure className="about-photo">
        <img
          src="./about/amelie-pfp.jpg"
          alt="Amelie Carrillo holding a bouquet of flowers"
          loading="eager"
        />
      </figure>
      <div className="about-copy">
        <h2 className="about-heading">{CONTENT.aboutHeading}</h2>
        {CONTENT.about.split(/\n\n+/).map((para) => (
          <p key={para.slice(0, 32)}>{para}</p>
        ))}
        <a
          className="about-listening"
          href={CONTENT.listening.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${CONTENT.listening.title} by ${CONTENT.listening.artist}`}
        >
          <img
            className="about-listening-cover"
            src={CONTENT.listening.cover}
            alt=""
            width={56}
            height={56}
            loading="lazy"
          />
          <span className="about-listening-text">
            <span className="about-listening-label">{CONTENT.listening.label}</span>
            <span className="about-listening-track">
              {CONTENT.listening.title}
              <span className="about-listening-artist"> — {CONTENT.listening.artist}</span>
            </span>
          </span>
        </a>
        <ul className="about-links">
          {CONTENT.links.map((link) => (
            <li key={link.href}>
              <a
                className="about-link"
                href={link.href}
                {...(link.href.startsWith("http") || link.href.endsWith(".pdf")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {link.label}
                <span className="rule" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
