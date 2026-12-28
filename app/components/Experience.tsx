import { ArrowUpRight } from "lucide-react";
import { stats } from "../content";

const tools = [
  "openai",
  "langchain",
  "langgraph",
  "crewai",
  "n8n",
  "mcp",
  "python",
];
const channel = stats.slice(0, 3);
const products = [
  {
    name: "BakarFlow",
    text: "Keeps inventory and daily work in one place.",
    image: "/bakarflow.jpg",
    url: "https://bakarflow.online",
  },
  {
    name: "ABZ Agent SDK",
    text: "For creating and running AI agents.",
    image: "/abzagent.jpg",
    url: "https://abzagent.online",
  },
];

export default function Experience() {
  return (
    <section id="experience" className="experience">
      <div className="wrap">
        <h2 data-reveal>
          Experience<span>.</span>
        </h2>
        <div className="board">
          <article className="job teaching" data-reveal>
            <small>Current role</small>
            <h3>AI Trainer</h3>
            <p className="place">Saylani Mass IT Training</p>
            <p>I train developers to build with AI.</p>
            <ul aria-label="Tools I work with">
              {tools.map((tool) => (
                <li key={tool}>
                  <img src={`/logos/${tool}.svg`} alt={tool} />
                </li>
              ))}
            </ul>
          </article>

          <article className="job channel" data-reveal>
            <img src="/logos/youtube.svg" alt="" />
            <small>Creator</small>
            <h3>My YouTube channel</h3>
            <p>Step-by-step videos on AI automation and agents.</p>
            <dl>
              {channel.map((stat) => (
                <div key={stat.label}>
                  <dt>{stat.label.replace("YouTube ", "")}</dt>
                  <dd>{stat.value.toLocaleString("en-US")}</dd>
                </div>
              ))}
            </dl>
          </article>

          {products.map((product) => (
            <a
              key={product.name}
              className="job product"
              href={product.url}
              target="_blank"
              rel="noreferrer"
              data-reveal
            >
              <img src={product.image} alt="" loading="lazy" />
              <span>
                <small>Founder</small>
                <b>{product.name}</b>
                {product.text}
              </span>
              <ArrowUpRight size="1.375rem" />
            </a>
          ))}

          <article className="job past" data-reveal>
            <small>Before</small>
            <h3>Volunteer faculty, Governor House Pakistan</h3>
          </article>
        </div>
      </div>
    </section>
  );
}
