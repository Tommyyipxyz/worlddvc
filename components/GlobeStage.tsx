"use client";

import { useEffect, useRef, useState } from "react";
import type { City } from "@/lib/world";

type Props = {
  cities: City[];
  showRoutes: boolean;
  autoRotate: boolean;
  onCitySelect: (city: City) => void;
  flyTo?: { lat: number; lng: number; key: number } | null;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
type GlobeApi = {
  width: (w: number) => GlobeApi;
  height: (h: number) => GlobeApi;
  pointOfView: (pov: { lat?: number; lng?: number; altitude?: number }, ms?: number) => GlobeApi;
  controls: () => { autoRotate: boolean; autoRotateSpeed: number; enableDamping: boolean };
  arcsData: (d: object[]) => GlobeApi;
  _destructor?: () => void;
} & Record<string, (...args: any[]) => GlobeApi>;

export default function GlobeStage({ cities, showRoutes, autoRotate, onCitySelect, flyTo }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<GlobeApi | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const citiesRef = useRef(cities);
  citiesRef.current = cities;
  const selectRef = useRef(onCitySelect);
  selectRef.current = onCitySelect;

  // Build once
  useEffect(() => {
    let disposed = false;
    let ro: ResizeObserver | null = null;

    (async () => {
      try {
      const [{ default: Globe }, topojson, { feature }, THREE] = await Promise.all([
        import("globe.gl"),
        import("world-atlas/land-110m.json"),
        import("topojson-client"),
        import("three"),
      ]);
      if (disposed || !wrapRef.current) return;

      /* eslint-disable @typescript-eslint/no-explicit-any */
      const topo = topojson as any;
      const land = feature(topo, topo.objects.land) as unknown as { features: object[] };
      /* eslint-enable @typescript-eslint/no-explicit-any */

      // Checkerboard grid tiles across the sphere — the reference look
      const tiles: { lat: number; lng: number; alt: number; o: number }[] = [];
      let s = 7;
      const rand = () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
      };
      for (let lat = -75; lat <= 75; lat += 15) {
        for (let lng = -180; lng < 180; lng += 15) {
          const checker = ((lat / 15 + lng / 15) % 2 + 2) % 2;
          let o = checker === 0 ? 0.045 : 0.018;
          const r = rand();
          if (r > 0.9) o = 0.085;
          else if (r > 0.78) o = 0.06;
          // Lifted off the surface to avoid z-fighting shimmer while spinning
          tiles.push({ lat: lat, lng: lng + 7.5, alt: 0.008, o });
        }
      }

      const globe = new (Globe as unknown as new (el: HTMLElement) => GlobeApi)(wrapRef.current)
        .backgroundColor("rgba(0,0,0,0)")
        .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
        .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
        .showAtmosphere(true)
        .atmosphereColor("#6f8fce")
        .atmosphereAltitude(0.22)
        // grid tiles
        .tilesData(tiles)
        .tileLat((d: { lat: number }) => d.lat)
        .tileLng((d: { lng: number }) => d.lng)
        .tileAltitude((d: { alt: number }) => d.alt)
        .tileWidth(14.4)
        .tileHeight(14.4)
        .tileUseGlobeProjection(true)
        .tileMaterial((d: { o: number }) => {
          return new THREE.MeshLambertMaterial({
            color: "#9fb6e8",
            opacity: d.o,
            transparent: true,
            depthWrite: false, // never fight the globe surface for depth
            side: THREE.FrontSide,
          });
        })
        .onTileClick((t: { lat: number; lng: number }) => {
          globe.pointOfView({ lat: t.lat, lng: t.lng, altitude: 0.85 }, 900);
        })
        // land subtle outline via polygons (keeps continents readable over texture)
        .polygonsData(land.features)
        .polygonCapColor(() => "rgba(0,0,0,0)")
        .polygonSideColor(() => "rgba(0,0,0,0)")
        .polygonStrokeColor(() => "rgba(212,175,55,0.22)")
        .polygonAltitude(0.004)
        // member pins
        .htmlElementsData(citiesRef.current as unknown as object[])
        .htmlLat((d: City) => d.lat)
        .htmlLng((d: City) => d.lng)
        .htmlAltitude(0.012)
        .htmlElement((d: City) => {
          const el = document.createElement("div");
          el.className = "dvc-pin";
          el.style.position = "relative";
          el.innerHTML = `$<span class="count">${d.members.length}</span>`;
          el.title = `${d.city}, ${d.country} — ${d.members.length} member${d.members.length > 1 ? "s" : ""}`;
          el.onclick = (ev) => {
            ev.stopPropagation();
            selectRef.current(d);
            globe.pointOfView({ lat: d.lat, lng: d.lng, altitude: 0.5 }, 1000);
          };
          return el;
        });

      // routes between cities (sorted west→east for a clean ribbon)
      const sorted = [...citiesRef.current].sort((a, b) => a.lng - b.lng);
      const arcs = sorted.slice(0, -1).map((c, i) => ({
        startLat: c.lat,
        startLng: c.lng,
        endLat: sorted[i + 1].lat,
        endLng: sorted[i + 1].lng,
      }));
      globe
        .arcsData(showRoutes ? arcs : [])
        .arcColor(() => ["rgba(242,204,96,0.65)", "rgba(212,175,55,0.15)"])
        .arcAltitudeAutoScale(0.35)
        .arcStroke(0.35)
        .arcDashLength(0.45)
        .arcDashGap(1.4)
        .arcDashAnimateTime(3600);

      (globe as unknown as { __arcs: object[] }).__arcs = arcs;

      const ctl = globe.controls();
      ctl.autoRotate = autoRotate;
      ctl.autoRotateSpeed = 0.55;
      ctl.enableDamping = true;
      globe.pointOfView({ lat: 18, lng: -30, altitude: 1.9 }, 0);

      const size = () => {
        if (!wrapRef.current) return;
        globe.width(wrapRef.current.clientWidth).height(wrapRef.current.clientHeight);
      };
      size();
      ro = new ResizeObserver(size);
      ro.observe(wrapRef.current);

      globeRef.current = globe;
      } catch (e) {
        console.error("Globe init failed:", e);
        setErr(String(e));
      }
    })();

    return () => {
      disposed = true;
      ro?.disconnect();
      globeRef.current?._destructor?.();
      globeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toggle routes
  useEffect(() => {
    const g = globeRef.current as (GlobeApi & { __arcs?: object[] }) | null;
    if (!g) return;
    g.arcsData(showRoutes ? (g.__arcs ?? []) : []);
  }, [showRoutes]);

  // Toggle auto-rotate
  useEffect(() => {
    const g = globeRef.current;
    if (!g) return;
    g.controls().autoRotate = autoRotate;
  }, [autoRotate]);

  // Fly-to requests from the roster
  useEffect(() => {
    if (!flyTo || !globeRef.current) return;
    globeRef.current.pointOfView({ lat: flyTo.lat, lng: flyTo.lng, altitude: 0.5 }, 1100);
  }, [flyTo]);

  if (err) {
    return (
      <div className="flex h-full w-full items-center justify-center px-8 text-center">
        <p className="max-w-md text-xs leading-relaxed text-dim">
          The globe failed to load on this device.
          <br />
          <span className="text-red-300/80">{err.slice(0, 160)}</span>
        </p>
      </div>
    );
  }
  return <div ref={wrapRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}
