"use client";

import { useEffect } from "react";

export function useSmoothWheel(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const desktopMotion = matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;
    let destination = 0;
    let position = 0;
    let previousTime = 0;
    let lastWritten = 0;

    function cancel() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function animate(now: number) {
      frame = 0;
      // A scrollbar drag, keyboard scroll, or anchor jump takes over immediately.
      if (Math.abs(window.scrollY - lastWritten) > 2) return;
      const elapsed = Math.min(40, now - previousTime);
      previousTime = now;
      const remaining = destination - position;
      position =
        Math.abs(remaining) < 0.75
          ? destination
          : position + remaining * (1 - Math.exp(-elapsed / 150));
      window.scrollTo({ top: position, behavior: "instant" });
      lastWritten = window.scrollY;
      if (position !== destination) frame = requestAnimationFrame(animate);
    }

    function wheel(event: WheelEvent) {
      if (
        !desktopMotion.matches ||
        event.defaultPrevented ||
        !event.cancelable ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
        document.querySelector("dialog[open]")
      )
        return;

      if (event.target instanceof Element) {
        for (
          let el: Element | null = event.target;
          el && el !== document.body;
          el = el.parentElement
        ) {
          if (
            el.scrollHeight > el.clientHeight &&
            /^(auto|scroll)$/.test(getComputedStyle(el).overflowY)
          )
            return;
        }
      }
      const root = document.scrollingElement;
      if (!root || root.scrollHeight <= root.clientHeight) return;
      event.preventDefault();
      if (frame && Math.abs(window.scrollY - lastWritten) > 2) cancel();
      if (!frame) position = destination = lastWritten = window.scrollY;
      const unit =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      const delta = event.deltaY * unit * 0.82;
      if ((destination - position) * delta < 0) destination = position;
      destination = Math.max(
        0,
        Math.min(root.scrollHeight - root.clientHeight, destination + delta),
      );
      if (!frame) {
        previousTime = performance.now();
        frame = requestAnimationFrame(animate);
      }
    }

    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", cancel);
    window.addEventListener("pointerdown", cancel);
    window.addEventListener("touchstart", cancel, { passive: true });
    desktopMotion.addEventListener("change", cancel);
    return () => {
      cancel();
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", cancel);
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("touchstart", cancel);
      desktopMotion.removeEventListener("change", cancel);
    };
  }, [enabled]);
}
