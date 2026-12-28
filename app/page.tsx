"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import About from "./components/About";
import Certificates from "./components/Certificates";
import Contact from "./components/Contact";
import Experience from "./components/Experience";
import Hero from "./components/Hero";
import Work from "./components/Work";
import { useEffects3d } from "./components/useEffects3d";
import { useSmoothWheel } from "./components/useSmoothWheel";

const links = ["Work", "About", "Skills", "Experience", "Certificates"];
const marquee = [
  ["Agentic AI", "Automation", "Digital AI Employees", "Multi-agent systems"],
  ["n8n", "Python", "LangChain", "CrewAI", "LangGraph", "Next.js"],
];

export default function Portfolio() {
  const [dark, setDark] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("");
  useSmoothWheel(!menu);
  useEffects3d();
  const nav = useRef<HTMLElement>(null);

  /** Slides the soft highlight under a link: the hovered one, else the current. */
  function glide(link?: HTMLElement | null) {
    const el = nav.current!;
    const target = link ?? el.querySelector<HTMLElement>("[aria-current]");
    el.style.setProperty("--w", `${target?.offsetWidth ?? 0}px`);
    if (target) el.style.setProperty("--x", `${target.offsetLeft}px`);
  }
  useEffect(() => glide(), [active]);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("appearance") === "dark";
      setDark(saved);
      document.documentElement.dataset.theme = saved ? "dark" : "light";
    } catch {}
    function scroll() {
      const passed = Array.from(
        document.querySelectorAll("main section[id], #skills"),
      ).filter((s) => s.getBoundingClientRect().top < innerHeight * 0.36);
      setActive(passed.at(-1)?.id || "");
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(false);
    }
    scroll();
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("scroll", scroll);
      removeEventListener("keydown", escape);
    };
  }, []);

  function theme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      localStorage.setItem("appearance", next ? "dark" : "light");
    } catch {}
  }

  return (
    <div id="top" className="site">
      <a className="skip" href="#work">
        Skip to projects
      </a>
      <header className="bar">
        <a href="#top" className="brand cloud" onClick={() => setMenu(false)}>
          <img alt="" src="/mark.svg" width="34" height="34" />
          Abu BAKAR
        </a>
        <nav
          id="navigation"
          ref={nav}
          className={menu ? "cloud open" : "cloud"}
          onPointerOver={(e) => {
            const link = (e.target as Element).closest("a");
            if (link) glide(link);
          }}
          onPointerLeave={() => glide()}
        >
          <i className="glide" aria-hidden="true" />
          {links.map((link) => (
            <a
              key={link}
              href={"#" + link.toLowerCase()}
              aria-current={
                active === link.toLowerCase() ? "location" : undefined
              }
              onClick={() => setMenu(false)}
            >
              {link}
            </a>
          ))}
        </nav>
        <div className="actions cloud">
          <button
            className="round"
            onClick={theme}
            aria-label={dark ? "Use light theme" : "Use dark theme"}
          >
            {dark ? <Sun size="1.1875rem" /> : <Moon size="1.1875rem" />}
          </button>
          <a
            className="button solid talk"
            href="#contact"
            onClick={() => setMenu(false)}
          >
            Let’s talk <ArrowUpRight size="1.0625rem" />
          </a>
          <button
            className="hamburger round"
            aria-controls="navigation"
            aria-expanded={menu}
            aria-label="Menu"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X size="1.25rem" /> : <Menu size="1.25rem" />}
          </button>
        </div>
      </header>
      <main>
        <Hero />
        <Work />
        <div className="marquee" data-scrub="view" data-dark aria-hidden="true">
          {marquee.map((row, i) => (
            <div className="band" key={i}>
              <div>
                {[...row, ...row, ...row].map((word, j) => (
                  <span key={j}>{word} ✦</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <About />
        <Experience />
        <Certificates />
        <Contact />
      </main>
    </div>
  );
}
