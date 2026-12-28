"use client";
import { useEffect, useState, useRef } from "react";

export default function Music() {
  const [on, set] = useState(false),
    player = useRef<null | (() => void)>(null);
  useEffect(() => () => player.current?.(), []);
  function toggle() {
    if (player.current) {
      player.current();
      set(false);
      return;
    }
    const ctx = new AudioContext(),
      gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.value = 0.13;
    let next = ctx.currentTime + 0.04,
      beat = 0;
    const melody = [
      64, 71, 76, 78, 76, 71, 66, 69, 62, 69, 73, 76, 73, 69, 64, 66,
    ];
    function tone(key: number, t: number, len: number, vol: number) {
      const osc = ctx.createOscillator(),
        env = ctx.createGain();
      osc.frequency.value = 440 * 2 ** ((key - 69) / 12);
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(vol, t + 0.12);
      env.gain.exponentialRampToValueAtTime(0.0001, t + len);
      osc.connect(env).connect(gain);
      osc.start(t);
      osc.stop(t + len);
    }
    function play() {
      if (next < ctx.currentTime) next = ctx.currentTime + 0.02;
      while (next < ctx.currentTime + 1) {
        if (beat % 4 === 0) tone([45, 41, 38, 43][beat / 4], next, 5, 0.55);
        tone(melody[beat], next, 3.6, 0.38);
        next += 0.84;
        beat = (beat + 1) % 16;
      }
    }
    play();
    const id = setInterval(play, 300);
    player.current = () => {
      clearInterval(id);
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      setTimeout(() => ctx.close(), 500);
      player.current = null;
    };
    set(true);
  }
  return (
    <button aria-pressed={on} onClick={toggle}>
      <span className="wave" aria-hidden="true">
        {[6, 14, 21, 10, 16, 6].map((h, i) => (
          <i key={i} style={{ height: h, animationDelay: i * -0.22 + "s" }} />
        ))}
      </span>
      Music {on ? "on" : "off"}
    </button>
  );
}
