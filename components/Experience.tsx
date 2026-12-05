"use client";
import { experience, ventures } from "@/lib/content";
import { scrollToProject } from "@/lib/scroll";
import { ArrowIcon } from "./LinkPill";

function Logo({ src, bg, alt, size = 48 }: { src: string; bg: string; alt: string; size?: number }) {
  return (
    <span className="xp-logo" style={{ background: bg, width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" width={size} height={size} />
    </span>
  );
}

function Ext({ href, label }: { href: string; label: string }) {
  return (
    <a className="link-pill" href={href} target="_blank" rel="noopener noreferrer">
      {label}
      <ArrowIcon />
    </a>
  );
}

export default function Experience() {
  return (
    <section className="experience" id="experience">
      <div className="container">
        <p className="eyebrow">Experience</p>
        <h2 className="section-title">
          Where I&apos;ve <em>worked.</em>
        </h2>

        <ol className="xp-list">
          {experience.map((x) => {
            const current = x.roles.some((r) => r.end === "Present");
            const first = x.roles[x.roles.length - 1];
            const last = x.roles[0];
            return (
              <li key={x.company} className={`xp-item ${current ? "is-current" : ""}`}>
                <div className="xp-when">
                  <span className="xp-dates">
                    {first.start} – {last.end}
                  </span>
                  <span className="xp-duration">{x.duration}</span>
                </div>
                <span className="xp-dot" aria-hidden="true" />
                <article className="xp-card">
                  <header className="xp-head">
                    <Logo src={x.logo} bg={x.logoBg} alt={`${x.company} logo`} />
                    <div className="xp-title">
                      <h3>{x.company}</h3>
                      <p>
                        {x.location} <span className="xp-sep">·</span> {x.workplace}
                      </p>
                    </div>
                    {current ? <span className="xp-badge">Present</span> : null}
                  </header>

                  <ul className={`xp-roles ${x.roles.length > 1 ? "is-multi" : ""}`}>
                    {x.roles.map((r) => (
                      <li key={r.title}>
                        <strong>{r.title}</strong>
                        <span>
                          {r.type} <span className="xp-sep">·</span> {r.start} – {r.end}{" "}
                          <span className="xp-sep">·</span> {r.duration}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <p className="xp-summary">{x.summary}</p>
                  {x.highlights.length ? (
                    <ul className="xp-highlights">
                      {x.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  ) : null}
                  {x.link || x.project || x.skills ? (
                    <div className="xp-actions">
                      {x.link ? <Ext href={x.link.href} label={x.link.label} /> : null}
                      {x.project ? (
                        <button className="xp-story" onClick={() => scrollToProject(x.project!)}>
                          See the project story →
                        </button>
                      ) : null}
                      {x.skills ? (
                        <span className="xp-skills">
                          {x.skills.map((s) => (
                            <span key={s}>{s}</span>
                          ))}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              </li>
            );
          })}
        </ol>

        <div className="love" id="ventures">
          <h3 className="love-title">
            For the love of <em>Products.</em>
          </h3>
          <p className="love-sub">Things I started or built on my own, outside a job.</p>

          <div className="love-startups">
            {ventures
              .filter((v) => v.tag === "Startup")
              .map((v) => (
                <article key={v.name} className="love-card is-startup">
                  <header className="xp-head">
                    {v.logo ? <Logo src={v.logo} bg={v.logoBg || "#fff"} alt={`${v.name} logo`} size={52} /> : null}
                    <div className="xp-title">
                      <h4>{v.name}</h4>
                      <p>
                        {v.role}
                        {v.period ? (
                          <>
                            {" "}
                            <span className="xp-sep">·</span> {v.period}
                          </>
                        ) : null}
                      </p>
                    </div>
                    <span className="tag tag-startup">Startup</span>
                  </header>
                  <p className="love-text">{v.text}</p>
                  {v.stats ? (
                    <div className="love-stats">
                      {v.stats.map((s) => (
                        <div key={s.label}>
                          <strong>{s.value}</strong>
                          <span>{s.label}</span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  <div className="xp-actions">
                    {v.links?.map((l) => <Ext key={l.href} href={l.href} label={l.label} />)}
                    {v.project ? (
                      <button className="xp-story" onClick={() => scrollToProject(v.project!)}>
                        See the story →
                      </button>
                    ) : null}
                  </div>
                </article>
              ))}
          </div>

          <div className="love-projects">
            {ventures
              .filter((v) => v.tag === "Project")
              .map((v) => (
                <article key={v.name} className="love-card">
                  <header className="love-proj-head">
                    <h4>{v.name}</h4>
                    <span className="tag tag-project">Project</span>
                  </header>
                  <p className="love-text">{v.text}</p>
                  {v.links?.length || v.project ? (
                    <div className="xp-actions">
                      {v.links?.map((l) => <Ext key={l.href} href={l.href} label={l.label} />)}
                      {v.project ? (
                        <button className="xp-story" onClick={() => scrollToProject(v.project!)}>
                          See the story →
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
