"use client";

import { useEffect } from "react";

export const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** Scroll progress, reveal-on-view and pointer tilt. */
export function useEffects3d() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(pointer: fine)");
    const scrubbed = Array.from(
      document.querySelectorAll<HTMLElement>("[data-scrub]"),
    );
    // The header carries data-dark itself, so leave it out of the blue areas.
    const darkAreas = Array.from(
      document.querySelectorAll<HTMLElement>("[data-dark]:not(.bar)"),
    );
    let frame = 0;

    function update() {
      frame = 0;
      for (const el of scrubbed) {
        const rect = el.getBoundingClientRect();
        const p =
          el.dataset.scrub === "pin"
            ? clamp(-rect.top / Math.max(1, rect.height - innerHeight))
            : clamp((innerHeight - rect.top) / (innerHeight + rect.height));
        el.style.setProperty("--p", p.toFixed(4));
        el.dataset.p = p.toFixed(4);
      }
      const bar = document.querySelector<HTMLElement>(".bar")!;
      const middle = bar.offsetTop + bar.offsetHeight / 2;
      bar.toggleAttribute(
        "data-dark",
        darkAreas.some((area) => {
          const rect = area.getBoundingClientRect();
          return rect.top <= middle && rect.bottom >= middle;
        }),
      );
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((el) => observer.observe(el));
    root.classList.add("motion-ready");

    let tilted: HTMLElement | null = null;

    function release(el: HTMLElement | null, props: string[]) {
      props.forEach((prop) => el?.style.removeProperty(prop));
    }
    function move(event: PointerEvent) {
      if (!fine.matches || reduced.matches) return;
      const target = event.target as Element;
      const card = target.closest<HTMLElement>("[data-tilt]");
      if (card !== tilted) {
        release(tilted, ["--rx", "--ry", "--gx", "--gy"]);
        tilted = card;
      }
      if (card) {
        const r = card.getBoundingClientRect();
        const x = clamp((event.clientX - r.left) / r.width);
        const y = clamp((event.clientY - r.top) / r.height);
        const power = Number(card.dataset.tilt) || 9;
        card.style.setProperty("--rx", `${(0.5 - y) * power}deg`);
        card.style.setProperty("--ry", `${(x - 0.5) * power}deg`);
        card.style.setProperty("--gx", `${x * 100}%`);
        card.style.setProperty("--gy", `${y * 100}%`);
      }
    }
    function leave() {
      release(tilted, ["--rx", "--ry", "--gx", "--gy"]);
    }

    update();
    // The work section changes height when it switches layout.
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.classList.remove("motion-ready");
    };
  }, []);
}
