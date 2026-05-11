"use client";

export default function GlobeOverlay() {
  return (
    <>
      {/* Top gradient fade */}
      <div className="fixed top-0 left-0 right-0 h-32 bg-gradient-to-b from-space-900 via-space-900/60 to-transparent z-10 pointer-events-none" />

      {/* Bottom gradient fade */}
      <div className="fixed bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-space-900 via-space-900/70 to-transparent z-10 pointer-events-none" />

      {/* Left gradient fade */}
      <div className="fixed top-0 left-0 bottom-0 w-24 bg-gradient-to-r from-space-900/60 to-transparent z-10 pointer-events-none" />

      {/* Bottom instruction hint */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-5 py-2.5 rounded-full bg-space-800/40 border border-glass-border backdrop-blur-md pointer-events-none">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#64748b"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 15l-2 5L9 9l11 4-5 2z" />
        </svg>
        <span className="text-xs text-slate-500">
          Click any country to generate AI intelligence report
        </span>
      </div>

      {/* Decorative corner accents */}
      <div className="fixed top-20 left-6 z-20 pointer-events-none">
        <div className="flex flex-col gap-1.5">
          <div className="w-8 h-px bg-gradient-to-r from-neon-cyan/40 to-transparent" />
          <div className="w-5 h-px bg-gradient-to-r from-neon-cyan/20 to-transparent" />
          <div className="w-3 h-px bg-gradient-to-r from-neon-cyan/10 to-transparent" />
        </div>
      </div>
      <div className="fixed top-20 right-6 z-20 pointer-events-none">
        <div className="flex flex-col items-end gap-1.5">
          <div className="w-8 h-px bg-gradient-to-l from-neon-violet/40 to-transparent" />
          <div className="w-5 h-px bg-gradient-to-l from-neon-violet/20 to-transparent" />
          <div className="w-3 h-px bg-gradient-to-l from-neon-violet/10 to-transparent" />
        </div>
      </div>
    </>
  );
}
