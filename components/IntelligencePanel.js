"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SkeletonLoader from "./SkeletonLoader";
import IntelligenceContent from "./IntelligenceContent";

export default function IntelligencePanel({ isOpen, country, onClose }) {
  /* ── Two-phase state: basic (Wikipedia) + AI (Groq) ── */
  const [basicData, setBasicData] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [isBasicLoading, setIsBasicLoading] = useState(true);
  const [isAiLoading, setIsAiLoading] = useState(true);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!isOpen || !country) return;

    // Cancel any in-flight requests
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setBasicData(null);
    setAiData(null);
    setIsBasicLoading(true);
    setIsAiLoading(true);
    setError(null);

    const fetchOpts = (body) => ({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    /* ── Call A: Basic (Wikipedia) — instant ── */
    fetch("/api/intelligence/basic", fetchOpts({ countryName: country.name }))
      .then((res) => {
        if (!res.ok) throw new Error(`Basic API returned ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!controller.signal.aborted) {
          setBasicData(json);
          setIsBasicLoading(false);
        }
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        console.error("[Panel] Basic fetch error:", err);
        setIsBasicLoading(false);
      });

    /* ── Call B: AI (Groq) — deep analysis ── */
    fetch("/api/intelligence/ai", fetchOpts({ countryName: country.name }))
      .then((res) => {
        if (!res.ok) throw new Error(`AI API returned ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!controller.signal.aborted) {
          setAiData(json);
          setIsAiLoading(false);
        }
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        console.error("[Panel] AI fetch error:", err);
        setError(err.message);
        setIsAiLoading(false);
      });

    return () => controller.abort();
  }, [isOpen, country?.name]);

  /* ── Derived states ── */
  const hasAnyData = basicData || aiData;
  const allDone = !isBasicLoading && !isAiLoading;

  /* ── Status badge logic ── */
  const badgeStatus = isBasicLoading
    ? { color: "bg-amber-400 animate-pulse", text: "Fetching data…" }
    : isAiLoading
    ? { color: "bg-cyan-400 animate-pulse", text: "Wikipedia ready • AI analyzing…" }
    : error
    ? { color: "bg-rose-400", text: "AI Error — Wikipedia data shown" }
    : { color: "bg-emerald-400", text: "Full Report Ready" };

  return (
    <AnimatePresence mode="wait">
      {isOpen && country && (
        <motion.div
          key="overlay"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          id="intelligence-overlay"
        >
          {/* Backdrop — blur ramp animation */}
          <motion.div
            className="absolute inset-0 bg-black/40"
            initial={{ backdropFilter: "blur(0px)" }}
            animate={{ backdropFilter: "blur(12px)" }}
            exit={{ backdropFilter: "blur(0px)" }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            style={{ WebkitBackdropFilter: "blur(12px)" }}
            onClick={onClose}
            id="overlay-backdrop"
          />

          {/* ── Glassmorphism Card ── */}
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
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 border border-white/20 hover:bg-white/25 hover:border-cyan-400/40 transition-all duration-200 group z-10"
              id="close-panel-btn"
              aria-label="Close intelligence panel"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 group-hover:text-cyan-300 transition-colors">
                <path d="M18 6L6 18" />
                <path d="M6 6l12 12" />
              </svg>
            </button>

            {/* ── Header ── */}
            <div className="mb-6 pr-12">
              {/* Status Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/20 mb-4">
                <span className={`w-1.5 h-1.5 rounded-full ${badgeStatus.color}`} />
                <span className="text-[10px] font-semibold tracking-wider uppercase text-cyan-400">
                  {badgeStatus.text}
                </span>
              </div>

              {/* Country Name */}
              <h2
                className="text-4xl md:text-5xl font-bold tracking-tight"
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  textShadow: "0 0 40px rgba(6, 182, 212, 0.3), 0 0 80px rgba(6, 182, 212, 0.1)",
                }}
              >
                {country.name}
              </h2>

              {/* Meta */}
              <p className="text-sm text-slate-400 mt-2">
                {aiData?.capital && aiData.capital !== "N/A" ? `Capital: ${aiData.capital} • ` : ""}
                ISO: {country.iso || country.id} • Cultural & Market Intelligence Report
              </p>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mb-6" />

            {/* ── Content Area ── */}
            <AnimatePresence mode="wait">
              {isBasicLoading && !hasAnyData ? (
                /* Phase 0: Full skeleton while nothing has arrived yet */
                <motion.div
                  key="skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <SkeletonLoader />
                </motion.div>
              ) : (
                /* Phase 1+2: Progressive rendering */
                <motion.div
                  key="content"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <IntelligenceContent
                    country={country}
                    basicData={basicData}
                    aiData={aiData}
                    isAiLoading={isAiLoading}
                    aiError={error}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Footer ── */}
            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
              <p className="text-[10px] text-slate-500">
                Powered by CultureLens AI Engine v3.0 • Wikipedia + Groq LLaMA
              </p>
              <button
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-400/10 border border-cyan-400/20 text-xs text-cyan-400 hover:bg-cyan-400/20 transition-all duration-200"
                id="export-report-btn"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
