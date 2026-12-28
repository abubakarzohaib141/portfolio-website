"use client";

import { useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { contact, socials } from "../content";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(contact);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt("Copy email", contact);
    }
  }
  return (
    <section id="contact" className="contact">
      <div className="wrap">
        <div className="invite" data-reveal>
          <div>
            <h2>
              Have an idea?
              <br />
              Let’s build it.
            </h2>
            <p>
              An AI agent, an automation or a training session. Tell me what you
              need.
            </p>
            <div className="buttons">
              <a className="button solid" href={"mailto:" + contact}>
                {contact}
                <ArrowUpRight size="1.125rem" />
              </a>
              <button className="button" onClick={copy}>
                {copied ? <Check size="1.125rem" /> : <Copy size="1.125rem" />}
                {copied ? "Copied" : "Copy email"}
              </button>
            </div>
          </div>
          <svg
            viewBox="150 40 740 960"
            preserveAspectRatio="xMidYMax meet"
            aria-hidden="true"
          >
            <image
              href="/hero-profile-standing.webp"
              width="1024"
              height="1536"
            />
          </svg>
        </div>
        <ul className="socialCards">
          {socials.map(([name, url]) => (
            <li key={name} data-reveal>
              <a href={url} target="_blank" rel="noreferrer">
                <img src={`/logos/${name.toLowerCase()}.svg`} alt="" />
                <span>
                  <b>{name}</b>@{url.replace(/\/$/, "").split("/").pop()}
                </span>
                <ArrowUpRight size="1.25rem" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <footer>
        <p className="signature" aria-hidden="true">
          ABU BAKAR
        </p>
        <div className="wrap footLine">
          <span>© Abu Bakar · AI developer and trainer</span>
          <a href="#top">
            Back to top <ArrowUp size="1rem" />
          </a>
        </div>
      </footer>
    </section>
  );
}
