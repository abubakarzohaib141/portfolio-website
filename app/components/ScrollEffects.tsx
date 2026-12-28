"use client";
import { useEffect } from "react";
export default function ScrollEffects() {
  useEffect(() => {
    const entrance = document.querySelector<HTMLElement>("#entrance")!,
      bar = document.querySelector<HTMLElement>("header")!,
      reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const clamp = (x: number) => Math.min(1, Math.max(0, x));
    function update() {
      const y = scrollY,
        p = clamp(y / Math.max(1, entrance.offsetHeight - innerHeight));
      entrance.style.setProperty(
        "--zoom",
        String(reduced.matches ? 1 : 1 + 4.4 * p * p),
      );
      entrance.style.setProperty("--fade", String(1 - clamp(p * 3.6)));
      entrance.style.setProperty("--veil", String(clamp((p - 0.35) * 1.6)));
      entrance.style.setProperty("--in", String(clamp((p - 0.52) * 3)));
      entrance.querySelector<HTMLElement>(".intro")!.inert = p < 0.57;
      entrance.querySelector<HTMLElement>(".copy")!.inert = p > 0.36;
      bar.classList.toggle("solid", y > 55);
      bar.style.setProperty(
        "--read",
        String(
          clamp(y / (document.documentElement.scrollHeight - innerHeight)),
        ),
      );
      document.querySelectorAll<HTMLElement>(".piece").forEach((el) => {
        const r = el.getBoundingClientRect(),
          v = clamp((innerHeight - r.top) / (innerHeight + r.height));
        el.style.setProperty(
          "--size",
          String(reduced.matches ? 1 : 1 + 0.23 * Math.abs(v * 2 - 1)),
        );
      });
    }
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);
  return null;
}
