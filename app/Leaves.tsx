"use client";
import { useLayoutEffect, type ReactNode } from "react";

export function Leaf({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="leaf" id={id}>
      <div className="viewport">
        <div className="front">
          <div className="paper">{children}</div>
        </div>
        <div className="verso" aria-hidden />
        <div className="crease" aria-hidden />
      </div>
    </div>
  );
}
const clamp = (n: number) => Math.max(0, Math.min(1, n));
export function useBook() {
  useLayoutEffect(() => {
    const main = document.querySelector("main")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const leaves = Array.from(
      main.querySelectorAll<HTMLElement>(".leaf"),
      (el) => {
        const get = (s: string) => el.querySelector<HTMLElement>(s)!;
        return {
          el,
          view: get(".viewport"),
          paper: get(".paper"),
          front: get(".front"),
          back: get(".verso"),
          crease: get(".crease"),
          drawing: get(".drawing"),
          paths: Array.from(
            el.querySelectorAll<SVGPathElement>(".pencil path"),
          ),
          started: 0,
          start: 0,
          extra: 0,
          draw: 0,
          turn: 0,
        };
      },
    );
    let h = 0,
      w = 0,
      frame = 0;
    // Reflect the free corners across the travelling fold. The reverse side
    // stays attached to the same crease in either direction of scrolling.
    function paint() {
      frame = 0;
      if (reduced.matches) return;
      const y = window.scrollY;
      leaves.forEach(
        (
          {
            view,
            front,
            back,
            crease,
            paper,
            drawing,
            paths,
            start,
            extra,
            draw,
            turn,
          },
          i,
        ) => {
          const at = y - start,
            amount = turn ? clamp((at - extra - draw) / turn) : 0;
          const visible = at >= -(leaves[i - 1]?.turn || 0) - 1 && amount < 1;
          view.style.visibility = visible ? "visible" : "hidden";
          view.inert = at < -1 || amount > 0.84;
          if (!visible) {
            leaves[i].started = 0;
            return;
          }
          paper.style.transform =
            "translate3d(0," + -Math.min(extra, Math.max(0, at)) + "px,0)";
          if (drawing) {
            // Pen strokes finish on their own when the reader pauses on a page.
            // Scrolling can overtake the pen and controls the color reveal.
            const leaf = leaves[i];
            const now = performance.now();
            if (at < -2) leaf.started = 0;
            else if (!leaf.started) leaf.started = now;
            const auto = leaf.started
              ? clamp((now - leaf.started) / 1850) * 0.59
              : 0;
            if (leaf.started && auto < 0.59) request();
            const progress = Math.max(auto, clamp((at - extra * 0.65) / draw));

            paths.forEach(
              (p, n) =>
                (p.style.strokeDashoffset = String(
                  1 - clamp((progress * (paths.length + 2)) / 0.63 - n * 0.94),
                )),
            );
            drawing.style.setProperty(
              "--letter",
              String(clamp((progress - 0.12) * 4)),
            );
            drawing.style.setProperty(
              "--wipe",
              clamp((progress - 0.61) / 0.27) * 116 + "%",
            );
            drawing.style.setProperty(
              "--fade",
              String(1 - clamp((progress - 0.63) * 4)),
            );
          }
          if (amount === 0) {
            front.style.clipPath = "none";
            back.style.display = crease.style.display = "none";
            return;
          }
          const slope =
            Math.min(0.21, (0.26 * w) / h) * Math.sin(Math.PI * amount);
          const top = w * (1 - amount) + slope * h * 0.5,
            bottom = top - slope * h;
          const reflect = (x: number, y: number) => {
            const d = (2 * (x + slope * y - top)) / (1 + slope * slope);
            return x - d + "px " + (y - slope * d) + "px";
          };
          front.style.clipPath =
            "polygon(0 0," + top + "px 0," + bottom + "px 100%,0 100%)";
          back.style.display = crease.style.display = "block";
          back.style.clipPath =
            "polygon(" +
            top +
            "px 0," +
            reflect(w, 0) +
            "," +
            reflect(w, h) +
            "," +
            bottom +
            "px 100%)";
          const angle = 90 + (Math.atan(slope) * 180) / Math.PI;
          const dist = top / Math.hypot(1, slope);
          back.style.backgroundImage =
            "linear-gradient(" +
            angle +
            "deg,#e4d8bd, #fffdf4 " +
            (dist - 100) +
            "px,#f6efd9 " +
            (dist - 35) +
            "px,#c4b797 " +
            dist +
            "px)";
          crease.style.background =
            "linear-gradient(" +
            angle +
            "deg,transparent " +
            (dist - 3) +
            "px,#31250d47 " +
            dist +
            "px,transparent " +
            (dist + Math.min(92, w * 0.12)) +
            "px)";
        },
      );
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function measure() {
      main.classList.toggle("turning", !reduced.matches);
      h = leaves[0].view.clientHeight;
      w = main.clientWidth;
      let offset = 0;
      leaves.forEach((l, i) => {
        const last = i === leaves.length - 1;
        l.start = offset;
        l.extra = Math.max(0, l.paper.offsetHeight - h);
        l.draw = l.drawing ? Math.round(h * 1.35) : 0;
        l.turn = last ? 0 : Math.round(h * 0.85);
        const size = l.extra + l.draw + l.turn + (last ? h : 0);
        offset += size;
        l.el.style.height = reduced.matches ? "auto" : size + "px";
        l.view.style.zIndex = String(20 - i);
        if (reduced.matches) {
          l.view.inert = false;
          [l.view, l.front, l.paper, l.back, l.crease].forEach((el) =>
            el.removeAttribute("style"),
          );
        }
      });
      if (!reduced.matches) paint();
    }
    function replay(e: Event) {
      const leaf = leaves.find((l) => l.el.contains(e.target as Node));
      if (leaf) {
        leaf.started = 0;
        request();
      }
    }
    main.addEventListener("replay", replay);
    const resize = new ResizeObserver(measure);
    leaves.forEach((l) => resize.observe(l.paper));
    measure();
    const hash = leaves.find((l) => "#" + l.el.id === location.hash);
    if (hash) hash.el.scrollIntoView({ behavior: "instant" });
    function scroll() {
      if (!reduced.matches) request();
    }
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", measure);
    reduced.addEventListener("change", measure);
    return () => {
      main.removeEventListener("replay", replay);
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
      reduced.removeEventListener("change", measure);
    };
  }, []);
}
