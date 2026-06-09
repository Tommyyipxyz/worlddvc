"use client";

import { useEffect, useRef, useState } from "react";

/** Demo ships — looped. Real backend later: members shipping real projects. */
const SHIPS = [
  { emoji: "💸", name: "PipFlip", by: "CyberCraft75", tagline: "Flip pips into profit — paper-trading arcade.", url: "https://dollar-vibe-hq.vercel.app" },
  { emoji: "🧠", name: "VibeBoard", by: "MintByte", tagline: "Mood-driven kanban for vibe coders.", url: "https://my-dvc-world.vercel.app" },
  { emoji: "🤖", name: "CashLoop AI", by: "NeonHustle", tagline: "Agents that find your next 100 customers.", url: "https://dollar-vibe-hq.vercel.app" },
  { emoji: "📦", name: "DropZone", by: "AstroForge", tagline: "One-click digital product storefronts.", url: "https://my-dvc-world.vercel.app" },
  { emoji: "🌙", name: "MoonMetrics", by: "ZenFlow", tagline: "Analytics that only show the numbers that matter.", url: "https://dollar-vibe-hq.vercel.app" },
  { emoji: "⏱️", name: "GrindTimer", by: "PixelWave", tagline: "Deep-work timer with public accountability.", url: "https://my-dvc-world.vercel.app" },
  { emoji: "📸", name: "StackSnap", by: "SolarCoder", tagline: "Screenshot your stack, share your setup.", url: "https://dollar-vibe-hq.vercel.app" },
  { emoji: "🛒", name: "EchoCart", by: "CryptoRider", tagline: "Voice-first checkout for indie shops.", url: "https://my-dvc-world.vercel.app" },
];

const FIRST_LAUNCH_MS = 6_000;
const INTERVAL_MS = 75_000;
const FLIGHT_MS = 5_600;

// Moon anchor (px from viewport top-left)
const MOON = { x: 34, y: 84, size: 96 };

type Phase = "idle" | "flying" | "landed";

export default function LaunchPad() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [shipIdx, setShipIdx] = useState(-1);
  const [shipped, setShipped] = useState(0);
  const [flash, setFlash] = useState(false);
  const [cardVisible, setCardVisible] = useState(false);

  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const glyphRef = useRef<HTMLDivElement>(null);
  const idxRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    function launch() {
      if (cancelled) return;
      const idx = idxRef.current % SHIPS.length;
      idxRef.current += 1;
      setShipIdx(idx);
      setCardVisible(false);
      setPhase("flying");

      // next frame: run the flight animation
      requestAnimationFrame(() => {
        const outer = outerRef.current;
        const inner = innerRef.current;
        const glyph = glyphRef.current;
        if (!outer || !inner || !glyph) return;

        // Launch from the globe's lower limb, land on the moon
        const startX = Math.max(window.innerWidth * 0.34, 260);
        const startY = window.innerHeight * 0.74;
        const endX = MOON.x + MOON.size * 0.62;
        const endY = MOON.y + MOON.size * 0.55;

        outer.style.left = `${startX}px`;
        outer.style.top = `${startY}px`;

        const dx = endX - startX;
        const dy = endY - startY;

        // Curved arc: X eases in, Y rises fast then cruises
        const ax = outer.animate(
          [{ transform: "translateX(0px)" }, { transform: `translateX(${dx}px)` }],
          { duration: FLIGHT_MS, easing: "cubic-bezier(0.5,0.05,0.6,1)", fill: "forwards" }
        );
        inner.animate(
          [{ transform: "translateY(0px)" }, { transform: `translateY(${dy}px)` }],
          { duration: FLIGHT_MS, easing: "cubic-bezier(0.25,0.75,0.45,1)", fill: "forwards" }
        );
        glyph.animate(
          [
            { transform: "rotate(-45deg) scale(1)" },
            { transform: "rotate(-80deg) scale(0.85)", offset: 0.45 },
            { transform: "rotate(-118deg) scale(0.5)" },
          ],
          { duration: FLIGHT_MS, easing: "ease-in-out", fill: "forwards" }
        );

        ax.onfinish = () => {
          if (cancelled) return;
          setPhase("landed");
          setFlash(true);
          setShipped((n) => n + 1);
          timers.push(setTimeout(() => setFlash(false), 700));
          timers.push(setTimeout(() => setCardVisible(true), 250));
        };
      });
    }

    timers.push(setTimeout(launch, FIRST_LAUNCH_MS));
    const loop = setInterval(launch, INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(loop);
      timers.forEach(clearTimeout);
    };
  }, []);

  const ship = shipIdx >= 0 ? SHIPS[shipIdx % SHIPS.length] : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[15]">
      {/* ---- The Moon ---- */}
      <div
        className="absolute"
        style={{ left: MOON.x, top: MOON.y, width: MOON.size, height: MOON.size }}
      >
        <div className="moon h-full w-full rounded-full">
          <span className="crater" style={{ left: "22%", top: "30%", width: 18, height: 18 }} />
          <span className="crater" style={{ left: "58%", top: "18%", width: 11, height: 11 }} />
          <span className="crater" style={{ left: "46%", top: "58%", width: 14, height: 14 }} />
          <span className="crater" style={{ left: "70%", top: "62%", width: 9, height: 9 }} />
        </div>
        {/* landing flash */}
        {flash && <span className="moon-flash" />}
        {/* tiny flag once something landed */}
        {shipped > 0 && (
          <span className="absolute right-1 top-3 text-sm" aria-hidden="true">
            🚩
          </span>
        )}
        <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-display text-[9px] font-bold tracking-[0.25em] text-gold/80">
          {shipped} SHIPPED
        </span>
      </div>

      {/* ---- The rocket in flight ---- */}
      {phase === "flying" && (
        <div ref={outerRef} className="absolute will-change-transform">
          <div ref={innerRef} className="will-change-transform">
            <div ref={glyphRef} className="relative text-3xl will-change-transform">
              <span className="rocket-flame" aria-hidden="true" />
              🚀
            </div>
          </div>
        </div>
      )}

      {/* ---- Shipped card off the moon ---- */}
      {ship && phase === "landed" && (
        <div
          className={`glass pointer-events-auto absolute w-[min(82vw,300px)] rounded-2xl p-4 transition-all duration-500 ${
            cardVisible ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
          }`}
          style={{ left: MOON.x + MOON.size + 22, top: MOON.y - 6 }}
        >
          <span className="absolute inset-x-0 top-0 h-[2px] rounded-t-2xl bg-gradient-to-r from-transparent via-gold to-transparent opacity-70" />
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-full bg-gold/20 px-2.5 py-1 font-display text-[9px] font-bold tracking-[0.2em] text-gold-bright">
              🚀 JUST SHIPPED
            </span>
            <button
              onClick={() => setCardVisible(false)}
              className="ml-auto text-xs text-dim transition-colors hover:text-gold"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-2xl leading-none">{ship.emoji}</span>
            <div className="min-w-0">
              <p className="font-display text-base font-bold leading-tight text-ice">{ship.name}</p>
              <p className="text-[11px] text-gold-bright">by {ship.by}</p>
            </div>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-dim">{ship.tagline}</p>
          <a
            href={ship.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block rounded-lg bg-gradient-to-br from-gold-bright via-gold to-gold-deep px-5 py-2.5 text-center font-display text-[11px] font-bold tracking-[0.15em] text-space transition-transform hover:scale-[1.02]"
          >
            VISIT PROJECT ↗
          </a>
        </div>
      )}
    </div>
  );
}
