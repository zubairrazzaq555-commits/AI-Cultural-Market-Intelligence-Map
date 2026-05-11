"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Globe from "react-globe.gl";

/* ── ALL URLs with explicit https:// ── */
const GEOJSON_URL =
  "https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson";
const GLOBE_IMAGE =
  "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg";
const BUMP_IMAGE =
  "https://unpkg.com/three-globe/example/img/earth-topology.png";
const NIGHT_SKY =
  "https://unpkg.com/three-globe/example/img/night-sky.png";

export default function InteractiveGlobe({ onCountryClick, selectedCountry }) {
  const globeEl = useRef();
  const [countries, setCountries] = useState([]);
  const [hoverD, setHoverD] = useState(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  /* ── 1. Track window dimensions safely ── */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const update = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  /* ── 2. Fetch GeoJSON country data ── */
  useEffect(() => {
    fetch(GEOJSON_URL)
      .then((res) => res.json())
      .then((data) => {
        setCountries(data.features);
      })
      .catch((err) => console.error("Failed to load countries:", err));
  }, []);

  /* ── 3. Configure globe controls (manual control + zoom) ── */
  useEffect(() => {
    // Disable auto-rotation, allow only manual control and zooming
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = false; 
      globeEl.current.controls().enableZoom = true;
    }
  }, []);

  /* ── 4. Camera panning logic for navigation arrows ── */
  const PAN_DEG = 25;
  const ANIMATION_MS = 400;

  const handlePan = useCallback((dLat, dLng) => {
    if (!globeEl.current) return;
    const currentPov = globeEl.current.pointOfView();
    globeEl.current.pointOfView({
      lat: currentPov.lat + dLat,
      lng: currentPov.lng + dLng,
      altitude: currentPov.altitude
    }, ANIMATION_MS);
  }, []);

  /* ── 5. Hover handler ── */
  const handlePolygonHover = useCallback((d) => {
    setHoverD(d);
  }, []);

  /* ── 6. Click handler — fly to country & notify parent ── */
  const handlePolygonClick = useCallback(
    (d) => {
      if (!d || !onCountryClick) return;

      const name =
        d.properties?.ADMIN ||
        d.properties?.NAME ||
        d.properties?.name ||
        "Unknown";
      const iso = d.properties?.ISO_A2 || d.properties?.ISO_A3 || "";

      // Fly camera to the clicked country
      const coords = d.geometry?.coordinates;
      if (coords && globeEl.current) {
        let lat = 0,
          lng = 0,
          count = 0;
        const extract = (arr) => {
          if (typeof arr[0] === "number") {
            lng += arr[0];
            lat += arr[1];
            count++;
          } else {
            arr.forEach(extract);
          }
        };
        extract(coords);
        if (count > 0) {
          globeEl.current.pointOfView(
            { lat: lat / count, lng: lng / count, altitude: 1.8 },
            1000
          );
        }
      }

      onCountryClick({ name, iso, id: d.properties?.ISO_A3 || name });
    },
    [onCountryClick]
  );

  /* ── 7. Polygon style callbacks ── */

  // Cap color: default semi-transparent green, hover = bright yellow, selected = cyan
  const getCapColor = useCallback(
    (d) => {
      if (
        selectedCountry &&
        (d.properties?.ISO_A3 === selectedCountry.id ||
          d.properties?.ADMIN === selectedCountry.name)
      ) {
        return "rgba(6, 182, 212, 0.6)"; // Cyan — selected
      }
      if (d === hoverD) {
        return "rgba(255, 255, 0, 0.7)"; // Bright yellow — hovered
      }
      return "rgba(20, 200, 80, 0.2)"; // Light green — default
    },
    [hoverD, selectedCountry]
  );

  // Side color
  const getSideColor = useCallback(
    (d) => {
      if (d === hoverD) return "rgba(255, 255, 0, 0.3)";
      return "rgba(0, 100, 0, 0.1)";
    },
    [hoverD]
  );

  // Stroke color: CLEAR WHITE for visibility
  const getStrokeColor = useCallback(() => {
    return "#ffffff";
  }, []);

  // Tooltip
  const getLabel = useCallback((d) => {
    const name =
      d.properties?.ADMIN || d.properties?.NAME || d.properties?.name || "";
    return `
      <div style="
        background: rgba(0, 0, 0, 0.85);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(6, 182, 212, 0.4);
        border-radius: 8px;
        padding: 8px 14px;
        color: #e2e8f0;
        font-family: 'Inter', system-ui, sans-serif;
        font-size: 13px;
        font-weight: 500;
        pointer-events: none;
        box-shadow: 0 4px 20px rgba(6, 182, 212, 0.15);
      ">
        <span style="color: #22d3ee; font-weight: 700;">⬢</span> <b>${name}</b>
        <div style="font-size: 10px; color: #94a3b8; margin-top: 3px;">Click for AI Intelligence</div>
      </div>
    `;
  }, []);

  return (
    <div className="relative w-full h-screen flex justify-center items-center bg-black cursor-grab active:cursor-grabbing overflow-hidden">
      <Globe
        ref={globeEl}
        width={dimensions.width}
        height={dimensions.height}
        /* ── Textures (all https://) ── */
        globeImageUrl={GLOBE_IMAGE}
        bumpImageUrl={BUMP_IMAGE}
        backgroundImageUrl={NIGHT_SKY}
        /* ── Atmosphere ── */
        showAtmosphere={true}
        atmosphereColor="rgba(6, 182, 212, 0.15)"
        atmosphereAltitude={0.2}
        /* ── Country Polygons ── */
        polygonsData={countries}
        polygonAltitude={0.01}
        polygonCapColor={getCapColor}
        polygonSideColor={getSideColor}
        polygonStrokeColor={getStrokeColor}
        polygonLabel={getLabel}
        onPolygonHover={handlePolygonHover}
        onPolygonClick={handlePolygonClick}
        polygonsTransitionDuration={300}
      />

      {/* ── Navigation D-Pad Overlay ── */}
      <div className="absolute bottom-8 right-8 z-50 flex flex-col items-center gap-1 select-none">
        {/* Up */}
        <button
          id="nav-up"
          onClick={() => handlePan(PAN_DEG, 0)}
          className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/30 hover:border-cyan-400/40 hover:text-cyan-300 active:scale-90 transition-all duration-200 cursor-pointer shadow-lg shadow-black/30"
          aria-label="Pan up"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        </button>

        <div className="flex gap-1">
          {/* Left */}
          <button
            id="nav-left"
            onClick={() => handlePan(0, -PAN_DEG)}
            className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/30 hover:border-cyan-400/40 hover:text-cyan-300 active:scale-90 transition-all duration-200 cursor-pointer shadow-lg shadow-black/30"
            aria-label="Pan left"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Center spacer with subtle globe icon */}
          <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white/30">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.6 9h16.8M3.6 15h16.8" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3a15.3 15.3 0 014 9 15.3 15.3 0 01-4 9 15.3 15.3 0 01-4-9 15.3 15.3 0 014-9z" />
            </svg>
          </div>

          {/* Right */}
          <button
            id="nav-right"
            onClick={() => handlePan(0, PAN_DEG)}
            className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/30 hover:border-cyan-400/40 hover:text-cyan-300 active:scale-90 transition-all duration-200 cursor-pointer shadow-lg shadow-black/30"
            aria-label="Pan right"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Down */}
        <button
          id="nav-down"
          onClick={() => handlePan(-PAN_DEG, 0)}
          className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/30 hover:border-cyan-400/40 hover:text-cyan-300 active:scale-90 transition-all duration-200 cursor-pointer shadow-lg shadow-black/30"
          aria-label="Pan down"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
