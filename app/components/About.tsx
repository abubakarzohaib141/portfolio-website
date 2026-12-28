"use client";

import { useEffect, useRef } from "react";
import { Bot, GraduationCap, Workflow } from "lucide-react";
import { age, pillars, stats, tools } from "../content";

const pillarIcons = [Bot, Workflow, GraduationCap];
const story = `I’m Abu Bakar, and I’m ${age}. I like building things that do real work. I started BakarFlow to keep inventory and daily work in one place, and ABZ Agent SDK for creating and running AI agents. I also teach developers at Saylani, and when I learn something useful, I make a video about it on YouTube.`;

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const format = (n: number) => n.toLocaleString("en-US") + suffix;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 1600);
          el.textContent = format(Math.round(value * (1 - (1 - p) ** 3)));
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, suffix]);
  return <strong ref={ref}>{value.toLocaleString("en-US") + suffix}</strong>;
}

export default function About() {
  const words = story.split(" ");
  return (
    <section id="about" className="about">
      <div className="wrap">
        <p className="eyebrow">About</p>
        <h2 data-reveal>
          A little <em>about me</em>
          <span>.</span>
        </h2>
        <p
          className="story"
          data-scrub="view"
          style={{ "--n": words.length } as React.CSSProperties}
        >
          {words.map((word, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {word}{" "}
            </span>
          ))}
        </p>

        <ul className="stats">
          {stats.map((stat) => (
            <li key={stat.label} data-reveal>
              <Counter value={stat.value} suffix={stat.suffix} />
              <span>{stat.label}</span>
            </li>
          ))}
        </ul>

        <div className="pillars">
          {pillars.map(([title, text], i) => {
            const Icon = pillarIcons[i];
            return (
              <article key={title} data-reveal>
                <Icon size="1.875rem" strokeWidth={1.5} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            );
          })}
        </div>

        <div id="skills">
          <div className="skillsTitle" data-reveal>
            <h3>Skills</h3>
            <p>The tools I build with.</p>
          </div>
          <ul className="toolGrid">
            {tools.map(([name, logo], i) => (
              <li
                key={name}
                data-reveal
                style={{ "--i": i } as React.CSSProperties}
              >
                <span className="toolLogo">
                  <img src={`/logos/${logo}.svg`} alt="" />
                </span>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
