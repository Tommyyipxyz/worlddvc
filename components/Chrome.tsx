"use client";

import { flagEmoji, streetViewUrl, type City } from "@/lib/world";

/* ---------- Top nav, reference-style ---------- */
export function TopNav({
  rosterOpen,
  onToggleRoster,
}: {
  rosterOpen: boolean;
  onToggleRoster: () => void;
}) {
  return (
    <header className="relative z-30 flex items-stretch border-b border-ice/10 bg-[#05070f]">
      <div className="flex items-center gap-2 bg-gold px-6 font-display text-xs font-bold tracking-widest text-space">
        <span className="text-sm">⬡</span> EXPLORE
      </div>
      <button
        onClick={onToggleRoster}
        className={`hidden items-center px-6 font-display text-xs font-bold tracking-widest transition-colors sm:flex ${
          rosterOpen ? "text-gold" : "text-dim hover:text-ice"
        }`}
      >
        MEMBERS
      </button>
      <a
        href="https://dollar-vibe-hq.vercel.app"
        target="_blank"
        rel="noopener noreferrer"
        className="hidden items-center px-6 font-display text-xs font-bold tracking-widest text-dim transition-colors hover:text-ice sm:flex"
      >
        DVC HQ ↗
      </a>
      <div className="ml-auto flex items-center gap-2 px-5 py-3.5 font-display">
        <span className="text-sm font-semibold tracking-wide text-ice">DOLLAR VIBE</span>
        <span className="text-gold">×</span>
        <span className="text-sm font-bold tracking-wide text-gold">MY DVC WORLD</span>
      </div>
    </header>
  );
}

/* ---------- Bottom-left brand panel ---------- */
export function BrandPanel({ memberCount, countryCount }: { memberCount: number; countryCount: number }) {
  return (
    <div className="pointer-events-none absolute bottom-6 left-6 z-20 max-w-sm">
      <h1 className="font-display text-3xl font-bold leading-[1.04] tracking-tight text-ice sm:text-4xl">
        MY DVC
        <br />
        <span className="italic text-gold-bright">WORLD</span>
      </h1>
      <p className="mt-3 text-xs leading-relaxed text-dim">
        {memberCount} vibe coders &amp; students across {countryCount} countries.
        Spin the globe, tap a pin, walk their streets.
      </p>
      <p className="pointer-events-auto mt-4 text-[10px] tracking-wider text-dim/70">
        © {new Date().getFullYear()} DOLLAR VIBE CLUB ·{" "}
        <a
          href="https://dollar-vibe-hq.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="underline-offset-2 hover:text-gold hover:underline"
        >
          JOIN THE CLUB
        </a>
      </p>
    </div>
  );
}

/* ---------- Bottom-right control toggles ---------- */
export function Toggles({
  showRoutes,
  autoRotate,
  onRoutes,
  onRotate,
}: {
  showRoutes: boolean;
  autoRotate: boolean;
  onRoutes: (v: boolean) => void;
  onRotate: (v: boolean) => void;
}) {
  return (
    <div className="absolute bottom-6 right-6 z-20 space-y-3 text-right">
      {(
        [
          ["SHOW ROUTES", showRoutes, onRoutes],
          ["AUTO ROTATE", autoRotate, onRotate],
        ] as [string, boolean, (v: boolean) => void][]
      ).map(([label, on, set]) => (
        <div key={label} className="flex items-center justify-end gap-3">
          <span className="font-display text-[10px] font-bold tracking-[0.2em] text-ice/85">
            {label}
          </span>
          <span className={`text-[9px] font-bold ${on ? "text-dim" : "text-ice"}`}>OFF</span>
          <button
            type="button"
            className="switch"
            data-on={on}
            onClick={() => set(!on)}
            aria-label={`${label} ${on ? "on" : "off"}`}
          />
          <span className={`text-[9px] font-bold ${on ? "text-gold-bright" : "text-dim"}`}>ON</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- Selected-city card ---------- */
export function CityCard({ city, onClose }: { city: City; onClose: () => void }) {
  const coders = city.members.filter((m) => m.type === "vibe_coder").length;
  return (
    <div className="glass absolute left-1/2 top-52 z-30 w-[min(92vw,380px)] -translate-x-1/2 rounded-2xl p-5 sm:left-[152px] sm:top-[78px] sm:translate-x-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg font-bold text-ice">
            {flagEmoji(city.country_code)} {city.city}
          </p>
          <p className="text-xs text-dim">
            {city.country} · {city.members.length} member{city.members.length > 1 ? "s" : ""} (
            {coders} coder{coders === 1 ? "" : "s"}, {city.members.length - coders} student
            {city.members.length - coders === 1 ? "" : "s"})
          </p>
        </div>
        <button
          onClick={onClose}
          className="rounded-md px-2 py-1 text-sm text-dim transition-colors hover:text-gold"
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {city.members.slice(0, 8).map((m) => (
          <span
            key={m.id}
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
              m.type === "vibe_coder"
                ? "bg-gold/15 text-gold-bright"
                : "bg-sky-400/15 text-sky-300"
            }`}
          >
            {m.handle}
          </span>
        ))}
        {city.members.length > 8 && (
          <span className="rounded-full bg-ice/10 px-2.5 py-1 text-[10px] font-semibold text-dim">
            +{city.members.length - 8} more
          </span>
        )}
      </div>

      <a
        href={streetViewUrl(city.lat, city.lng)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 block rounded-lg bg-gradient-to-br from-gold-bright via-gold to-gold-deep px-6 py-3 text-center font-display text-xs font-bold tracking-[0.15em] text-space transition-transform hover:scale-[1.02]"
      >
        GO TO STREET — WALK {city.city.toUpperCase()} ↗
      </a>
      <p className="mt-2 text-center text-[10px] text-dim/80">
        Opens Google Street View at this city
      </p>
    </div>
  );
}
