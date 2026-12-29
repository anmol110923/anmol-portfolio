"use client";
import { achievements, featured, profile, skills } from "@/lib/content";
import { setState } from "@/lib/store";
import { startTour } from "@/lib/tour";
import { useState } from "react";
import { SocialIcon } from "./SocialIcons";

export function About() {
  return (
    <section className="about" id="about">
      <div className="container about-grid">
        <div>
          <p className="eyebrow">About</p>
          <h2 className="section-title">
            A bit about <em>me.</em>
          </h2>
        </div>
        <div className="about-text">
          <p>{profile.about}</p>
          <p className="muted">{profile.education}</p>
          <div className="skills">
            {Object.entries(skills).map(([group, list]) => (
              <div key={group} className="skill-group">
                <h3>{group}</h3>
                <ul>
                  {list.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="achievements" id="achievements">
            <h3>Achievements</h3>
            <ul>
              {achievements.map((a) => (
                <li key={a.event}>
                  <strong>{a.result}</strong>
                  <span className="ach-event">{a.event}</span>
                  <span className="ach-note">{a.note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const { email, linkedin, github, instagram, youtube, medium } = profile.links;
  const [copied, setCopied] = useState(false);
  const socials = [
    { name: "linkedin", label: "LinkedIn", handle: "kunwar-anmol", href: linkedin },
    { name: "github", label: "GitHub", handle: "anmol110923", href: github },
    { name: "instagram", label: "Instagram", handle: "@anmol.dmg", href: instagram },
    { name: "youtube", label: "YouTube", handle: "@collegeindino", href: youtube },
    { name: "medium", label: "Medium", handle: medium.split("/").pop() || "", href: medium },
  ].filter((x) => x.href);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="container contact-inner">
        <div className="contact-orb" aria-hidden="true" />
        <h2 className="contact-title">
          Hiring, or building <em>something?</em>
        </h2>
        <p className="hero-sub">Email or call me. Or ask Anmol.ai first if you&apos;d rather.</p>

        <div className="reach">
          {email ? (
            <div className="reach-card">
              <span className="reach-icon"><SocialIcon name="mail" /></span>
              <div className="reach-text">
                <span className="reach-label">Email</span>
                <a href={`mailto:${email}`} className="reach-value">{email}</a>
              </div>
              <div className="reach-actions">
                <button className="reach-btn" onClick={copyEmail} aria-live="polite">
                  {copied ? "Copied" : "Copy"}
                </button>
                <a className="reach-btn reach-btn-dark" href={`mailto:${email}`}>Email</a>
              </div>
            </div>
          ) : null}
          {profile.phone?.tel ? (
            <div className="reach-card">
              <span className="reach-icon"><SocialIcon name="phone" /></span>
              <div className="reach-text">
                <span className="reach-label">Phone</span>
                <a href={`tel:${profile.phone.tel}`} className="reach-value">{profile.phone.display}</a>
              </div>
              <div className="reach-actions">
                <a className="reach-btn reach-btn-dark" href={`tel:${profile.phone.tel}`}>Call</a>
              </div>
            </div>
          ) : null}
        </div>

        <div className="hero-actions">
          <button className="btn btn-dark" onClick={() => setState({ chatOpen: true })}>
            Ask Anmol.ai
          </button>
          <button className="btn btn-ghost" onClick={() => startTour()}>
            Replay the tour
          </button>
        </div>

        <ul className="socials" aria-label="Social links">
          {socials.map((x) => (
            <li key={x.name}>
              <a href={x.href} target="_blank" rel="noopener noreferrer" className={`social social-${x.name}`}>
                <SocialIcon name={x.name} />
                <span className="social-text">
                  <strong>{x.label}</strong>
                  <span>{x.handle}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="contact-links">
          <span className="contact-links-label">Projects</span>
          {featured.flatMap((p) => p.links || [])
            .filter((l, i, all) => all.findIndex((x) => x.href === l.href) === i)
            .filter((l) => !l.href.includes("youtube.com"))
            .map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label.replace(/^Open /, "")}
              </a>
            ))}
        </div>
      </div>
      <footer className="footer container">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span className="footer-social">
          {socials.map((x) => (
            <a key={x.name} href={x.href} target="_blank" rel="noopener noreferrer" aria-label={x.label} title={x.label}>
              <SocialIcon name={x.name} size={16} />
            </a>
          ))}
        </span>
        <span>Voice by Sarvam · {profile.location}</span>
      </footer>
    </section>
  );
}
