"use client";

import { motion } from "framer-motion";

// ── Animation variants ──────────────────────────────────────
const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  }),
};

// ── Color palette per section ───────────────────────────────
const palette = {
  cyan: {
    bg: "bg-cyan-400/5",
    border: "border-cyan-400/15",
    text: "text-cyan-400",
    tag: "bg-cyan-400/10 text-cyan-400 border-cyan-400/20",
    dot: "bg-cyan-400",
    icon: "text-cyan-400",
  },
  emerald: {
    bg: "bg-emerald-400/5",
    border: "border-emerald-400/15",
    text: "text-emerald-400",
    tag: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
    dot: "bg-emerald-400",
    icon: "text-emerald-400",
  },
  violet: {
    bg: "bg-violet-400/5",
    border: "border-violet-400/15",
    text: "text-violet-400",
    tag: "bg-violet-400/10 text-violet-400 border-violet-400/20",
    dot: "bg-violet-400",
    icon: "text-violet-400",
  },
  rose: {
    bg: "bg-rose-400/5",
    border: "border-rose-400/15",
    text: "text-rose-400",
    tag: "bg-rose-400/10 text-rose-400 border-rose-400/20",
    dot: "bg-rose-400",
    icon: "text-rose-400",
  },
  amber: {
    bg: "bg-amber-400/5",
    border: "border-amber-400/15",
    text: "text-amber-400",
    tag: "bg-amber-400/10 text-amber-400 border-amber-400/20",
    dot: "bg-amber-400",
    icon: "text-amber-400",
  },
};

// ── Reusable tag pill ───────────────────────────────────────
function Tag({ label, colors }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[10px] font-medium ${colors.tag}`}
    >
      <span className={`w-1 h-1 rounded-full ${colors.dot}`} />
      {label}
    </span>
  );
}

// ── Section card wrapper ────────────────────────────────────
function Section({ index, icon, title, colors, children }) {
  return (
    <motion.section
      custom={index}
      variants={sectionVariants}
      initial="hidden"
      animate="visible"
      className={`p-5 rounded-2xl border ${colors.border} ${colors.bg} transition-colors duration-200 hover:bg-white/5`}
    >
      <div className="flex items-center gap-2.5 mb-3">
        <span className="text-lg">{icon}</span>
        <h3
          className={`text-sm font-semibold ${colors.text}`}
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          {title}
        </h3>
      </div>
      {children}
    </motion.section>
  );
}

// ═════════════════════════════════════════════════════════════
//  Main Component
// ═════════════════════════════════════════════════════════════

export default function IntelligenceContent({ country, data }) {
  if (!data) return null;

  const { wikipedia, economy, politics, culturalRedFlags, historyTimeline } = data;

  return (
    <div className="space-y-5">
      {/* ── Wikipedia Overview ────────────────────────────── */}
      {wikipedia?.summary && (
        <motion.div
          className="flex gap-5 p-5 rounded-2xl border border-white/10 bg-white/5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {/* Thumbnail */}
          {wikipedia.thumbnail && (
            <img
              src={wikipedia.thumbnail}
              alt={wikipedia.title}
              className="w-24 h-24 rounded-xl object-cover flex-shrink-0 border border-white/10"
            />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                Wikipedia
              </span>
              {wikipedia.description && (
                <span className="text-[10px] text-slate-500 italic truncate">
                  — {wikipedia.description}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-300 leading-relaxed line-clamp-4">
              {wikipedia.summary}
            </p>
          </div>
        </motion.div>
      )}

      {/* ── Data Grid ────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1 — Economy */}
        {economy && (
          <Section index={0} icon="📈" title="Economy & Market" colors={palette.emerald}>
            <div className="space-y-3">
              {/* Growth Rate */}
              {economy.growthRate && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider w-20 flex-shrink-0">
                    Growth
                  </span>
                  <span className="text-sm text-slate-200 font-medium">
                    {economy.growthRate}
                  </span>
                </div>
              )}

              {/* Top Imports */}
              {economy.topImports?.length > 0 && (
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">
                    Top Imports
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {economy.topImports.map((item) => (
                      <Tag key={item} label={item} colors={palette.emerald} />
                    ))}
                  </div>
                </div>
              )}

              {/* Top Exports */}
              {economy.topExports?.length > 0 && (
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">
                    Top Exports
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {economy.topExports.map((item) => (
                      <Tag key={item} label={item} colors={palette.cyan} />
                    ))}
                  </div>
                </div>
              )}

              {/* Top Companies */}
              {economy.topCompanies?.length > 0 && (
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">
                    Leading Companies
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {economy.topCompanies.map((item) => (
                      <Tag key={item} label={item} colors={palette.amber} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Section>
        )}

        {/* 2 — Political Landscape */}
        {politics && (
          <Section index={1} icon="🏛️" title="Political Landscape" colors={palette.violet}>
            <p className="text-sm text-slate-300 leading-relaxed">
              {politics.currentCondition}
            </p>
          </Section>
        )}

        {/* 3 — Cultural Red Flags */}
        {culturalRedFlags?.length > 0 && (
          <Section index={2} icon="🚩" title="Cultural Red Flags (Chuhai)" colors={palette.rose}>
            <ul className="space-y-2">
              {culturalRedFlags.map((flag, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <span className="text-rose-400 mt-0.5 flex-shrink-0">▸</span>
                  <span className="leading-relaxed">{flag}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* 4 — History Timeline */}
        {historyTimeline?.length > 0 && (
          <Section index={3} icon="📜" title="Historical Timeline" colors={palette.amber}>
            <div className="space-y-2.5">
              {historyTimeline.map((entry, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-xs font-mono text-amber-400/80 w-16 flex-shrink-0 mt-0.5 text-right">
                    {entry.year}
                  </span>
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-amber-400/50 flex-shrink-0" />
                    <span className="text-sm text-slate-300 leading-relaxed">
                      {entry.event}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>

      {/* ── Disclaimer ── */}
      <motion.p
        className="text-[10px] text-slate-500 text-center pt-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        Intelligence sourced from Wikipedia (instant) + Gemini AI (deep analysis).
        Verify critical insights with local experts before making business decisions.
      </motion.p>
    </div>
  );
}
