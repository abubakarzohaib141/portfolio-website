"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { projects } from "../content";
import ProjectArt from "./ProjectArt";
import { clamp } from "./useEffects3d";

const rest = projects.slice(2);
const step = 360 / rest.length;
export default function Work() {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current!;
    const stage = el.querySelector<HTMLElement>(".ringStage")!;
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".workCard"));
    let frame = 0;
    function update() {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const position =
        clamp(-rect.top / (rect.height - innerHeight)) * (rest.length - 1);
      el.style.setProperty("--turn", `${-position * step}deg`);
      // Shrink the ring to whatever room the screen (and browser zoom) leaves.
      const fit = Math.min(
        1.05,
        stage.clientHeight / (cards[0].offsetHeight + 20),
        stage.clientWidth / (cards[0].offsetWidth + 24),
      );
      el.style.setProperty("--fit", fit.toFixed(3));
      cards.forEach((card, i) => {
        const gap = Math.abs(i - position);
        card.style.setProperty(
          "--dist",
          Math.min(gap, rest.length - gap).toFixed(3),
        );
      });
      setActive(Math.round(position));
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, []);

  function goTo(index: number) {
    const el = track.current!;
    const i = Math.max(0, Math.min(rest.length - 1, index));
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({
      top: top + (i / (rest.length - 1)) * (el.offsetHeight - innerHeight),
      behavior: "smooth",
    });
  }

  return (
    <section id="work" className="work" data-dark>
      <div className="wrap">
        <div className="sectionHead" data-reveal>
          <h2>
            My <em>work</em>
            <span>.</span>
          </h2>
          <p>Two live products, and nine more builds you can spin through.</p>
        </div>
        <div className="featured">
          {projects.slice(0, 2).map(([name, desc, url], i) => (
            <div key={name} data-reveal>
              <a
                className="project"
                href={url}
                target="_blank"
                rel="noreferrer"
                data-tilt="10"
              >
                <div className="screen">
                  <div className="screenBar" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <span>{url.replace("https://", "")}</span>
                  </div>
                  <img
                    src={i ? "/abzagent.jpg" : "/bakarflow.jpg"}
                    alt={name + " website"}
                  />
                </div>
                <div className="caption">
                  <small>
                    0{i + 1} / {i ? "Developer tools" : "Business software"}
                  </small>
                  <div className="title">
                    <h3>{name}</h3>
                    <span className="live">Live</span>
                  </div>
                  <p>{desc}</p>
                  <span className="visit">
                    Visit project <ArrowUpRight size="1.125rem" />
                  </span>
                </div>
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="ringTrack" ref={track}>
        <div className="ringView">
          <div className="ringHead wrap">
            <h3>More builds</h3>
          </div>
          <div className="ringStage">
            <div className="ring" aria-label="All projects" role="list">
              {rest.map(([name, desc, url, source], i) => (
                <a
                  role="listitem"
                  className="workCard"
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  data-front={i === active ? true : undefined}
                  style={{ "--i": i } as React.CSSProperties}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(":focus-visible")) goTo(i);
                  }}
                  onClick={(e) => {
                    if (i !== active) {
                      e.preventDefault();
                      goTo(i);
                    }
                  }}
                >
                  <div className="workVisual" aria-hidden="true">
                    <span className="workNumber">
                      {String(i + 3).padStart(2, "0")}
                    </span>
                    <ProjectArt index={i} />
                  </div>
                  <div className="workCardMeta">
                    <small>{source}</small>
                    <h4>{name}</h4>
                    <p>{desc}</p>
                    <ArrowUpRight aria-hidden="true" />
                  </div>
                </a>
              ))}
            </div>
          </div>
          <div className="ringControls">
            <button
              aria-label="Previous project"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
            >
              <ArrowLeft />
            </button>
            <span>
              {String(active + 3).padStart(2, "0")} / {projects.length}
            </span>
            <button
              aria-label="Next project"
              onClick={() => goTo(active + 1)}
              disabled={active === rest.length - 1}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
