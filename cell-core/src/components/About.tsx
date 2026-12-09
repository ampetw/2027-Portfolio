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
        <p>{CONTENT.about}</p>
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
