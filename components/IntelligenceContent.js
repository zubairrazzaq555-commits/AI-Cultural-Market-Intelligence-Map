"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ── Animation Helpers ── */
const fadeIn = (i = 0) => ({
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
});

/* ── Color Palette ── */
const palette = {
  cyan:    { bg: "bg-cyan-400/5",    border: "border-cyan-400/15",    text: "text-cyan-400",    tag: "bg-cyan-400/10 text-cyan-400 border-cyan-400/20",       dot: "bg-cyan-400" },
  emerald: { bg: "bg-emerald-400/5", border: "border-emerald-400/15", text: "text-emerald-400", tag: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20", dot: "bg-emerald-400" },
  violet:  { bg: "bg-violet-400/5",  border: "border-violet-400/15",  text: "text-violet-400",  tag: "bg-violet-400/10 text-violet-400 border-violet-400/20",   dot: "bg-violet-400" },
  rose:    { bg: "bg-rose-400/5",    border: "border-rose-400/15",    text: "text-rose-400",    tag: "bg-rose-400/10 text-rose-400 border-rose-400/20",       dot: "bg-rose-400" },
  amber:   { bg: "bg-amber-400/5",   border: "border-amber-400/15",   text: "text-amber-400",   tag: "bg-amber-400/10 text-amber-400 border-amber-400/20",     dot: "bg-amber-400" },
};

/* ── Tag Chip ── */
function Tag({ label, colors }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[10px] font-medium ${colors.tag}`}>
      <span className={`w-1 h-1 rounded-full ${colors.dot}`} />
      {label}
    </span>
  );
}

/* ── Section Card — with loading/arrived glow states ── */
function Section({ index, icon, title, colors, isLoading, hasData, children }) {
  const [justArrived, setJustArrived] = useState(false);
  const prevLoading = useRef(isLoading);

  // Detect transition from loading → loaded to trigger snap-in flash
  useEffect(() => {
    if (prevLoading.current && !isLoading && hasData) {
      setJustArrived(true);
      const timer = setTimeout(() => setJustArrived(false), 900);
      return () => clearTimeout(timer);
    }
    prevLoading.current = isLoading;
  }, [isLoading, hasData]);

  const glowClass = isLoading
    ? "ai-section-loading"
    : justArrived
    ? "ai-data-arrived"
    : "";

  return (
    <motion.section
      custom={index}
      variants={fadeIn(index)}
      initial="hidden"
      animate="visible"
      className={`relative p-5 rounded-2xl border ${colors.border} ${colors.bg} transition-colors duration-200 hover:bg-white/5 ${glowClass}`}
    >
      <div className="relative z-10">
        <div className="flex items-center gap-2.5 mb-3">
          <span className="text-lg">{icon}</span>
          <h3 className={`text-sm font-semibold ${colors.text}`} style={{ fontFamily: "'Outfit', sans-serif" }}>{title}</h3>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="ml-auto"
            >
              <svg className="animate-spin h-3.5 w-3.5 text-cyan-400/60" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </motion.div>
          )}
        </div>
        {children}
      </div>
    </motion.section>
  );
}

/* ── Skeleton Pulse for AI blocks ── */
function AiGlowSkeleton({ lines = 3 }) {
  return (
    <div className="space-y-2.5 ai-glow-block">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton-line" style={{ width: `${85 - i * 15}%`, height: i === 0 ? "12px" : "10px", animationDelay: `${i * 150}ms` }} />
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   Vertical Timeline — Descending Order, Expandable
   Merges quickTimeline (Wikipedia) + aiTimeline (Groq)
   ══════════════════════════════════════════════════════════════ */

function mergeTimelines(quickTimeline, aiTimeline) {
  const all = [];
  const seenYears = new Set();

  // AI data takes priority (richer descriptions)
  const addEvents = (events, source) => {
    if (!events?.length) return;
    for (const entry of events) {
      const yearStr = String(entry.year).trim();
      if (!seenYears.has(yearStr)) {
        seenYears.add(yearStr);
        all.push({ ...entry, year: yearStr, source });
      }
    }
  };

  addEvents(aiTimeline, "ai");
  addEvents(quickTimeline, "wiki");

  // Sort descending by year
  all.sort((a, b) => {
    const parse = (y) => {
      const s = String(y);
      return s.includes("BC") ? -parseInt(s.replace(/[^0-9]/g, ""), 10) : parseInt(s.replace(/[^0-9]/g, ""), 10) || 0;
    };
    return parse(b.year) - parse(a.year);
  });

  return all;
}

function VerticalTimeline({ quickTimeline, aiTimeline, isAiLoading }) {
  const INITIAL = 5;
  const [expanded, setExpanded] = useState(false);

  const merged = mergeTimelines(quickTimeline, aiTimeline);

  if (!merged.length && !isAiLoading) return null;

  const visible = expanded ? merged : merged.slice(0, INITIAL);
  const hasMore = merged.length > INITIAL;

  return (
    <div className="relative pl-6">
      {/* Vertical line */}
      <div className="absolute left-[7px] top-1 bottom-1 w-px bg-gradient-to-b from-amber-400/60 via-amber-400/30 to-transparent" />

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {visible.map((entry, i) => (
            <motion.div
              key={`${entry.year}-${i}`}
              className="relative flex items-start gap-4"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3, delay: i * 0.06 }}
            >
              {/* Timeline dot */}
              <div className="absolute -left-6 top-1 flex items-center justify-center">
                <span className={`w-3.5 h-3.5 rounded-full border-2 border-amber-400/60 bg-space-900 flex items-center justify-center ${i === 0 ? "timeline-dot-active" : ""}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                </span>
              </div>

              {/* Year label */}
              <span className="text-[11px] font-mono font-bold text-amber-400/90 w-16 flex-shrink-0 mt-0.5 text-right tabular-nums">
                {entry.year}
              </span>

              {/* Event text */}
              <div className="flex-1 min-w-0">
                <span className="text-sm text-slate-300 leading-relaxed">{entry.event}</span>
                {entry.source === "wiki" && (
                  <span className="ml-1.5 text-[9px] text-slate-500 uppercase tracking-wider">wiki</span>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading indicator for more AI events */}
        {isAiLoading && merged.length > 0 && (
          <motion.div
            className="relative flex items-center gap-4 pl-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="absolute -left-6 top-1 flex items-center justify-center">
              <span className="w-3.5 h-3.5 rounded-full border-2 border-cyan-400/40 bg-space-900 flex items-center justify-center animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/60" />
              </span>
            </div>
            <span className="text-[11px] font-mono text-cyan-400/50 w-16 flex-shrink-0 text-right">····</span>
            <span className="text-xs text-cyan-400/50 italic">AI loading deeper history…</span>
          </motion.div>
        )}
      </div>

      {/* Show More / Show Less button */}
      {hasMore && (
        <motion.button
          onClick={() => setExpanded(!expanded)}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="mt-4 ml-16 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-[11px] font-medium text-amber-400 hover:bg-amber-400/20 transition-all duration-200"
        >
          <svg
            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            className={`transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
          {expanded ? "Show Less" : `Show More History (${merged.length - INITIAL} more)`}
        </motion.button>
      )}

      {/* Event count indicator */}
      {merged.length > 0 && (
        <div className="mt-3 ml-16 text-[10px] text-slate-500">
          Showing {visible.length} of {merged.length} events
          {isAiLoading && " • More loading…"}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   Main Intelligence Content — Progressive Rendering
   ══════════════════════════════════════════════════════════════ */

export default function IntelligenceContent({ country, basicData, aiData, isAiLoading, aiError }) {
  const wikipedia = basicData?.wikipedia;
  const quickTimeline = basicData?.quickTimeline ?? [];
  const aiTimeline = aiData?.historyTimeline ?? [];

  // Determine if timeline section has ANY data
  const hasTimelineData = quickTimeline.length > 0 || aiTimeline.length > 0;

  return (
    <div className="space-y-5">
      {/* ── Wikipedia Summary — Blur-Up Reveal ── */}
      {wikipedia?.summary && (
        <div className="wiki-reveal">
          <motion.div
            className="flex gap-5 p-5 rounded-2xl border border-white/10 bg-white/5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {wikipedia.thumbnail && (
              <img src={wikipedia.thumbnail} alt={wikipedia.title} className="w-24 h-24 rounded-xl object-cover flex-shrink-0 border border-white/10" />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Wikipedia</span>
                {wikipedia.description && <span className="text-[10px] text-slate-500 italic truncate">— {wikipedia.description}</span>}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed line-clamp-4">{wikipedia.summary}</p>
            </div>
          </motion.div>
        </div>
      )}

      {/* ── Data Sections Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Economy */}
        <Section index={0} icon="📈" title="Economy & Market" colors={palette.emerald} isLoading={isAiLoading} hasData={!!aiData?.economy}>
          {isAiLoading ? <AiGlowSkeleton lines={4} /> : aiData?.economy ? (
            <motion.div
              className="space-y-3"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {aiData.economy.growthRate && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider w-20 flex-shrink-0">Growth</span>
                  <span className="text-sm text-slate-200 font-medium">{aiData.economy.growthRate}</span>
                </div>
              )}
              {aiData.economy.topImports?.length > 0 && (
                <div><p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Top Imports</p>
                <div className="flex flex-wrap gap-1.5">{aiData.economy.topImports.map((x) => <Tag key={x} label={x} colors={palette.emerald} />)}</div></div>
              )}
              {aiData.economy.topExports?.length > 0 && (
                <div><p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Top Exports</p>
                <div className="flex flex-wrap gap-1.5">{aiData.economy.topExports.map((x) => <Tag key={x} label={x} colors={palette.cyan} />)}</div></div>
              )}
              {aiData.economy.topCompanies?.length > 0 && (
                <div><p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Leading Companies</p>
                <div className="flex flex-wrap gap-1.5">{aiData.economy.topCompanies.map((x) => <Tag key={x} label={x} colors={palette.amber} />)}</div></div>
              )}
            </motion.div>
          ) : <p className="text-sm text-slate-500 italic">No economy data available.</p>}
        </Section>

        {/* Politics */}
        <Section index={1} icon="🏛️" title="Political Landscape" colors={palette.violet} isLoading={isAiLoading} hasData={!!aiData?.politics}>
          {isAiLoading ? <AiGlowSkeleton lines={3} /> : aiData?.politics ? (
            <motion.p
              className="text-sm text-slate-300 leading-relaxed"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {aiData.politics.currentCondition}
            </motion.p>
          ) : <p className="text-sm text-slate-500 italic">No political data available.</p>}
        </Section>

        {/* Red Flags */}
        <Section index={2} icon="🚩" title="Cultural Red Flags (Chuhai)" colors={palette.rose} isLoading={isAiLoading} hasData={aiData?.culturalRedFlags?.length > 0}>
          {isAiLoading ? <AiGlowSkeleton lines={3} /> : aiData?.culturalRedFlags?.length > 0 ? (
            <motion.ul
              className="space-y-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {aiData.culturalRedFlags.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <span className="text-rose-400 mt-0.5 flex-shrink-0">▸</span>
                  <span className="leading-relaxed">{f}</span>
                </li>
              ))}
            </motion.ul>
          ) : <p className="text-sm text-slate-500 italic">No cultural data available.</p>}
        </Section>

        {/* Historical Timeline — Merged Wikipedia + AI */}
        <Section index={3} icon="📜" title="Historical Timeline" colors={palette.amber} isLoading={isAiLoading && !hasTimelineData} hasData={hasTimelineData}>
          {!hasTimelineData && isAiLoading ? (
            <AiGlowSkeleton lines={5} />
          ) : hasTimelineData ? (
            <VerticalTimeline
              quickTimeline={quickTimeline}
              aiTimeline={aiTimeline}
              isAiLoading={isAiLoading}
            />
          ) : (
            <p className="text-sm text-slate-500 italic">No timeline data available.</p>
          )}
        </Section>
      </div>

      {/* ── AI Error Notice ── */}
      {aiError && !isAiLoading && (
        <motion.div
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-400/10 border border-rose-400/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <span className="text-rose-400 text-sm">⚠</span>
          <span className="text-xs text-rose-300">AI error: {aiError}. Wikipedia data shown.</span>
        </motion.div>
      )}

      {/* ── Footer note ── */}
      <motion.p
        className="text-[10px] text-slate-500 text-center pt-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        Wikipedia (instant) + Groq LLaMA AI (deep analysis). Verify critical insights with local experts.
      </motion.p>
    </div>
  );
}
