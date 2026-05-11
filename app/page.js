"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import IntelligencePanel from "@/components/IntelligencePanel";
import GlobeOverlay from "@/components/GlobeOverlay";
import GlobeLoader from "@/components/GlobeLoader";

/* ── SSR-disabled dynamic import for the WebGL Globe ── */
const InteractiveGlobe = dynamic(
  () => import("@/components/InteractiveGlobe"),
  {
    ssr: false,
    loading: () => <GlobeLoader />,
  }
);

export default function HomePage() {
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const handleCountryClick = useCallback((country) => {
    setSelectedCountry(country);
    setIsPanelOpen(true);
  }, []);

  const handleClosePanel = useCallback(() => {
    setIsPanelOpen(false);
    // Delay clearing so exit animation plays fully
    setTimeout(() => setSelectedCountry(null), 400);
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-space-900">
      {/* Navigation */}
      <Navbar />

      {/* Globe Overlay UI (gradient edges, instructions) */}
      <GlobeOverlay />

      {/* 3D WebGL Globe */}
      <div className="globe-container absolute inset-0 z-0">
        <InteractiveGlobe
          onCountryClick={handleCountryClick}
          selectedCountry={selectedCountry}
        />
      </div>

      {/* Intelligence Sidebar */}
      <IntelligencePanel
        isOpen={isPanelOpen}
        country={selectedCountry}
        onClose={handleClosePanel}
      />
    </main>
  );
}
