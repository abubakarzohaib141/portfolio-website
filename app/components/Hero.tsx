import { ArrowDown, ArrowUpRight } from "lucide-react";
import { age, socials, stats } from "../content";

const facts = [
  ["2", "Live products"],
  ...stats
    .slice(0, 2)
    .map((s) => [s.value.toLocaleString("en-US") + s.suffix, s.label]),
];

export default function Hero() {
  return (
    <div className="hero">
      <div className="heroCopy">
        <p className="heroName">
          <b>Abu Bakar</b>
          <span>{age}-year-old AI developer &amp; trainer</span>
        </p>
        <h1>
          I build <em>AI employees.</em>
        </h1>
        <p className="lead">
          Agents and automations that do real work, not demos. I founded
          BakarFlow and ABZ Agent SDK, and I teach developers at Saylani.
        </p>
        <div className="heroActions">
          <a className="button solid" href="#work">
            View projects <ArrowDown size="1.125rem" />
          </a>
          {socials
            .filter(([name]) => name !== "X")
            .map(([name, url]) => (
              <a
                className="textLink"
                key={name}
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                {name}
                <ArrowUpRight size="1rem" />
              </a>
            ))}
        </div>
        <ul className="facts">
          {facts.map(([value, label]) => (
            <li key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="heroPhoto">
        <div className="panel" aria-hidden="true" />
        <svg
          viewBox="100 0 840 1220"
          role="img"
          aria-label="Abu BAKAR standing in a blue hoodie"
        >
          <image
            href="/hero-profile-standing.webp"
            width="1024"
            height="1536"
          />
        </svg>
      </div>
    </div>
  );
}
