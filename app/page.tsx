"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Roster from "@/components/Roster";
import LaunchPad from "@/components/LaunchPad";
import { TopNav, BrandPanel, Toggles, CityCard } from "@/components/Chrome";
import { MEMBERS, groupByCity, type City, type Member } from "@/lib/world";

const GlobeStage = dynamic(() => import("@/components/GlobeStage"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <p className="font-display text-xs font-bold tracking-[0.3em] text-gold/70">
        SPINNING UP THE WORLD…
      </p>
    </div>
  ),
});

export default function WorldPage() {
  const cities = useMemo(() => groupByCity(MEMBERS), []);
  const countryCount = useMemo(
    () => new Set(MEMBERS.map((m) => m.country_code)).size,
    []
  );

  const [selected, setSelected] = useState<City | null>(null);
  const [showRoutes, setShowRoutes] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [rosterOpen, setRosterOpen] = useState(true);
  const [flyTo, setFlyTo] = useState<{ lat: number; lng: number; key: number } | null>(null);

  function handleMemberClick(m: Member) {
    const city = cities.find((c) => c.city === m.city && c.country_code === m.country_code);
    if (city) {
      setSelected(city);
      setFlyTo({ lat: city.lat, lng: city.lng, key: Date.now() });
    }
  }

  return (
    <div className="bg-grid relative flex h-[100svh] flex-col overflow-hidden">
      {/* Universe backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="cloud left-[5%] top-[12%] h-44 w-80 bg-[#1d2a4e]" />
        <div className="cloud right-[8%] top-[8%] h-52 w-96 bg-[#16203d]" style={{ animationDelay: "-9s" }} />
        <div className="cloud bottom-[10%] left-[14%] h-48 w-72 bg-[#101a33]" style={{ animationDelay: "-17s" }} />
        <div className="cloud bottom-[16%] right-[12%] h-40 w-80 bg-[#1a2547]" style={{ animationDelay: "-5s" }} />
        {/* hatched accent squares */}
        <div className="hatch absolute left-[8%] top-[30%] h-14 w-14 opacity-40" />
        <div className="hatch absolute right-[20%] top-[55%] h-14 w-14 opacity-30" />
        <div className="hatch absolute left-[30%] bottom-[18%] h-14 w-14 opacity-35" />
        {/* stars */}
        {Array.from({ length: 70 }).map((_, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-ice"
            style={{
              width: i % 9 === 0 ? 2.5 : 1.5,
              height: i % 9 === 0 ? 2.5 : 1.5,
              left: `${(i * 37) % 100}%`,
              top: `${(i * 53) % 100}%`,
              opacity: 0.5,
              animation: `twinkle ${2.4 + (i % 5)}s ease-in-out infinite`,
              animationDelay: `${(i % 10) * 0.4}s`,
            }}
          />
        ))}
      </div>

      <TopNav rosterOpen={rosterOpen} onToggleRoster={() => setRosterOpen((v) => !v)} />

      <main className="relative z-10 flex min-h-0 flex-1">
        {/* Globe stage */}
        <div className="relative min-w-0 flex-1">
          <GlobeStage
            cities={cities}
            showRoutes={showRoutes}
            autoRotate={autoRotate}
            onCitySelect={setSelected}
            flyTo={flyTo}
          />
          {selected && <CityCard city={selected} onClose={() => setSelected(null)} />}
          <LaunchPad cardHidden={!!selected} />
          <BrandPanel memberCount={MEMBERS.length} countryCount={countryCount} />
          <Toggles
            showRoutes={showRoutes}
            autoRotate={autoRotate}
            onRoutes={setShowRoutes}
            onRotate={setAutoRotate}
          />
          {/* Mobile roster switch */}
          <button
            onClick={() => setRosterOpen((v) => !v)}
            className="absolute right-4 top-4 z-20 rounded-full border border-gold/50 bg-deep/80 px-4 py-2 font-display text-[10px] font-bold tracking-widest text-gold sm:hidden"
          >
            {rosterOpen ? "GLOBE" : "MEMBERS"}
          </button>
        </div>

        {/* Roster panel */}
        {rosterOpen && (
          <div className="absolute inset-x-3 bottom-3 top-16 z-20 sm:static sm:inset-auto sm:z-10 sm:w-[400px] sm:shrink-0 sm:p-4 sm:pl-0">
            <Roster members={MEMBERS} onMemberClick={handleMemberClick} />
          </div>
        )}
      </main>
    </div>
  );
}
