"use client";

import { useEffect, useMemo, useState } from "react";
import {
  flagEmoji,
  hueFor,
  initials,
  localTime,
  streetViewUrl,
  type Member,
} from "@/lib/world";

type Filter = "all" | "vibe_coder" | "student";

export default function Roster({
  members,
  onMemberClick,
}: {
  members: Member[];
  onMemberClick: (m: Member) => void;
}) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return members.filter((m) => {
      if (filter !== "all" && m.type !== filter) return false;
      if (!needle) return true;
      return (
        m.handle.toLowerCase().includes(needle) ||
        m.city.toLowerCase().includes(needle) ||
        m.country.toLowerCase().includes(needle)
      );
    });
  }, [members, q, filter]);

  return (
    <aside className="glass flex h-full flex-col rounded-2xl">
      <div className="border-b border-ice/10 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold tracking-[0.25em] text-gold">
            MEMBERS
          </h2>
          <span className="text-[11px] text-dim">
            {list.length}/{members.length}
          </span>
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, city, country…"
          className="w-full rounded-lg border border-ice/15 bg-deep px-3.5 py-2 text-sm text-ice placeholder:text-dim/70 outline-none transition-colors focus:border-gold/70"
        />
        <div className="mt-3 flex gap-2">
          {(
            [
              ["all", "ALL"],
              ["vibe_coder", "VIBE CODERS"],
              ["student", "STUDENTS"],
            ] as [Filter, string][]
          ).map(([v, label]) => (
            <button
              key={v}
              onClick={() => setFilter(v)}
              className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-wider transition-colors ${
                filter === v
                  ? "bg-gold text-space"
                  : "border border-ice/15 text-dim hover:border-gold/50 hover:text-gold"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="roster-scroll flex-1 overflow-y-auto p-2">
        {list.map((m) => (
          <button
            key={m.id}
            onClick={() => onMemberClick(m)}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-ice/5"
            title={`Fly to ${m.city}`}
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-space"
              style={{
                background: `linear-gradient(135deg, hsl(${hueFor(m.handle)} 70% 72%), hsl(${hueFor(m.handle)} 75% 48%))`,
              }}
            >
              {initials(m.handle)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate text-[13px] font-semibold text-ice group-hover:text-gold-bright">
                  {m.handle}
                </span>
                <span
                  className={`shrink-0 rounded-sm px-1.5 py-0.5 text-[8px] font-bold tracking-[0.12em] ${
                    m.type === "vibe_coder"
                      ? "bg-gold/20 text-gold-bright"
                      : "bg-sky-400/20 text-sky-300"
                  }`}
                >
                  {m.type === "vibe_coder" ? "VIBE CODER" : "STUDENT"}
                </span>
              </span>
              <span className="block truncate text-[11px] text-dim">
                {flagEmoji(m.country_code)} {m.city}, {m.country}
              </span>
            </span>
            <span className="shrink-0 text-right">
              <span
                suppressHydrationWarning
                className="block font-display text-[13px] font-bold tabular-nums text-ice/90"
              >
                {localTime(m.tz, now)}
              </span>
              <a
                href={streetViewUrl(m.lat, m.lng)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-[9px] font-bold tracking-wider text-dim transition-colors hover:text-gold"
                title={`Street View — ${m.city}`}
              >
                STREET ↗
              </a>
            </span>
          </button>
        ))}
        {list.length === 0 && (
          <p className="px-4 py-10 text-center text-xs text-dim">No members match.</p>
        )}
      </div>
    </aside>
  );
}
