"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { certs } from "../content";

export default function Certificates() {
  const [current, setCurrent] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const next = (step: number) =>
    setCurrent((n) => (n + step + certs.length) % certs.length);

  return (
    <section id="certificates" className="certificates">
      <div className="wrap">
        <h2 data-reveal>
          Certificates<span>.</span>
        </h2>
        <div className="certs">
          {certs.map(([name, org, path], i) => (
            <div
              key={path}
              data-reveal
              style={{ "--i": i % 4 } as React.CSSProperties}
            >
              <button
                data-tilt="16"
                onClick={() => {
                  setCurrent(i);
                  viewer.current?.showModal();
                }}
              >
                <span className="paper">
                  <img loading="lazy" src={path} alt="" />
                </span>
                <span className="certText">
                  <small>{org}</small>
                  <b>{name}</b>
                </span>
                <ArrowUpRight aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>
      <dialog
        ref={viewer}
        aria-label="Certificate viewer"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") next(-1);
          if (e.key === "ArrowRight") next(1);
        }}
      >
        <div className="viewer">
          <strong>{certs[current][0]}</strong>
          <button
            className="round"
            aria-label="Close"
            onClick={() => viewer.current?.close()}
          >
            <X />
          </button>
        </div>
        <img key={current} src={certs[current][2]} alt={certs[current][0]} />
        <div className="viewer">
          <button
            className="round"
            aria-label="Previous certificate"
            onClick={() => next(-1)}
          >
            <ChevronLeft />
          </button>
          <div className="viewerLinks">
            <a href={certs[current][2]} target="_blank" rel="noreferrer">
              Open full size <ArrowUpRight size="1rem" />
            </a>
            {certs[current][3] && (
              <a href={certs[current][3]} target="_blank" rel="noreferrer">
                Verify on Coursera <ArrowUpRight size="1rem" />
              </a>
            )}
          </div>
          <button
            className="round"
            aria-label="Next certificate"
            onClick={() => next(1)}
          >
            <ChevronRight />
          </button>
        </div>
      </dialog>
    </section>
  );
}
