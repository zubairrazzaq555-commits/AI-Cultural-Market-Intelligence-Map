"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SkeletonLoader from "./SkeletonLoader";
import IntelligenceContent from "./IntelligenceContent";

export default function IntelligencePanel({ isOpen, country, onClose }) {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  // Fetch real intelligence data when a country is selected
  useEffect(() => {
    if (!isOpen || !country) return;

    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setData(null);
    setError(null);

    fetch("/api/intelligence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ countryName: country.name }),
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`API returned ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!controller.signal.aborted) {
          setData(json);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        console.error("[IntelligencePanel] Fetch error:", err);
        setError(err.message);
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [isOpen, country?.name]);

  return (
    <AnimatePresence mode="wait">
      {isOpen && country && (
        /* ── Full-screen blur overlay ── */
        <motion.div
          key="overlay"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          id="intelligence-overlay"
        >
          {/* Blurred backdrop — click to close */}
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-md"
            onClick={onClose}
            id="overlay-backdrop"
          />

          {/* ── Glassmorphism Data Card ── */}
          <motion.div
            className="relative w-11/12 max-w-5xl max-h-[85vh] overflow-y-auto bg-white/10 backdrop-blur-xl border border-white/20 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] rounded-3xl p-8 text-white"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            id="intelligence-card"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(6,182,212,0.3) transparent",
            }}
          >
            {/* ── Close Button ── */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 border border-white/20 hover:bg-white/25 hover:border-cyan-400/40 transition-all duration-200 group z-10"
              id="close-panel-btn"
              aria-label="Close intelligence panel"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-slate-400 group-hover:text-cyan-300 transition-colors"
              >
                <path d="M18 6L6 18" />
                <path d="M6 6l12 12" />
              </svg>
            </button>

            {/* ── Header ── */}
            <div className="mb-6 pr-12">
              {/* AI Status Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/20 mb-4">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isLoading
                      ? "bg-amber-400 animate-pulse"
                      : error
                      ? "bg-rose-400"
                      : "bg-emerald-400"
                  }`}
                />
                <span className="text-[10px] font-semibold tracking-wider uppercase text-cyan-400">
                  {isLoading
                    ? "Querying Wikipedia + Gemini AI…"
                    : error
                    ? "Analysis Error"
                    : "AI Report Ready"}
                </span>
              </div>

              {/* Country Name — massive glowing heading */}
              <h2
                className="text-4xl md:text-5xl font-bold tracking-tight"
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  textShadow:
                    "0 0 40px rgba(6, 182, 212, 0.3), 0 0 80px rgba(6, 182, 212, 0.1)",
                }}
              >
                {country.name}
              </h2>

              {/* Meta info — show capital if available */}
              <p className="text-sm text-slate-400 mt-2">
                {data?.capital && data.capital !== "N/A"
                  ? `Capital: ${data.capital} • `
                  : ""}
                ISO: {country.iso || country.id} • Cultural &amp; Market
                Intelligence Report
              </p>
            </div>

            {/* ── Divider ── */}
            <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mb-6" />

            {/* ── Content Area ── */}
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <SkeletonLoader />
                </motion.div>
              ) : error ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-12"
                >
                  <p className="text-rose-400 text-lg mb-2">⚠ Analysis Failed</p>
                  <p className="text-slate-400 text-sm mb-4">{error}</p>
                  <button
                    onClick={() => {
                      setError(null);
                      setIsLoading(true);
                      fetch("/api/intelligence", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ countryName: country.name }),
                      })
                        .then((r) => r.json())
                        .then((d) => {
                          setData(d);
                          setIsLoading(false);
                        })
                        .catch((e) => {
                          setError(e.message);
                          setIsLoading(false);
                        });
                    }}
                    className="px-5 py-2 rounded-xl bg-cyan-400/10 border border-cyan-400/20 text-sm text-cyan-400 hover:bg-cyan-400/20 transition-all"
                  >
                    ↻ Retry
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <IntelligenceContent country={country} data={data} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Footer ── */}
            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
              <p className="text-[10px] text-slate-500">
                Powered by CultureLens AI Engine v2.1 • Wikipedia + Gemini
              </p>
              <button
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-400/10 border border-cyan-400/20 text-xs text-cyan-400 hover:bg-cyan-400/20 transition-all duration-200"
                id="export-report-btn"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Export Report
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
