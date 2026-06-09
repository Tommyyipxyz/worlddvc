import raw from "./members.json";

export type Member = {
  id: number;
  handle: string;
  type: "vibe_coder" | "student";
  country: string;
  country_code: string;
  city: string;
  lat: number;
  lng: number;
  tz: string;
};

export type City = {
  city: string;
  country: string;
  country_code: string;
  lat: number;
  lng: number;
  tz: string;
  members: Member[];
};

export const MEMBERS: Member[] = raw.members as Member[];

export function groupByCity(members: Member[]): City[] {
  const map = new Map<string, City>();
  for (const m of members) {
    const key = `${m.city}|${m.country_code}`;
    if (!map.has(key)) {
      map.set(key, {
        city: m.city,
        country: m.country,
        country_code: m.country_code,
        lat: m.lat,
        lng: m.lng,
        tz: m.tz,
        members: [],
      });
    }
    map.get(key)!.members.push(m);
  }
  return [...map.values()];
}

export function flagEmoji(code: string): string {
  return code
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

/** Keyless Google Street View deep link — opens the pano at the city center. */
export function streetViewUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;
}

const fmtCache = new Map<string, Intl.DateTimeFormat>();
export function localTime(tz: string, now: Date): string {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: tz,
    });
    fmtCache.set(tz, f);
  }
  return f.format(now);
}

export function initials(handle: string): string {
  const caps = handle.match(/[A-Z]/g);
  return ((caps?.[0] ?? handle[0]) + (caps?.[1] ?? handle[1] ?? "")).toUpperCase();
}

export function hueFor(handle: string): number {
  let h = 0;
  for (const ch of handle) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}
