"use client";

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 pointer-events-none">
      {/* Logo & Brand */}
      <div className="flex items-center gap-3 pointer-events-auto">
        {/* Logo mark */}
        <div className="relative flex items-center justify-center w-10 h-10">
          <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-violet opacity-20 blur-sm" />
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-space-800 border border-glass-border">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="#06b6d4"
                strokeWidth="1.5"
                opacity="0.6"
              />
              <ellipse
                cx="12"
                cy="12"
                rx="10"
                ry="4"
                stroke="#06b6d4"
                strokeWidth="1.5"
                opacity="0.8"
              />
              <ellipse
                cx="12"
                cy="12"
                rx="4"
                ry="10"
                stroke="#8b5cf6"
                strokeWidth="1.5"
                opacity="0.6"
              />
              <circle cx="12" cy="12" r="2" fill="#22d3ee" />
            </svg>
          </div>
        </div>

        <div>
          <h1
            className="text-base font-bold tracking-tight"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            <span className="text-white">Culture</span>
            <span className="text-neon-cyan">Lens</span>
            <span className="text-neon-violet ml-1 text-xs font-medium align-super">
              AI
            </span>
          </h1>
          <p className="text-[10px] text-slate-500 tracking-widest uppercase -mt-0.5">
            Global Intelligence
          </p>
        </div>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-space-800/60 border border-glass-border text-xs text-slate-400">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-neon-emerald animate-pulse" />
          <span>195 Countries Indexed</span>
        </div>

        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-neon-cyan/10 to-neon-violet/10 border border-neon-cyan/20 text-sm text-neon-cyan-light hover:border-neon-cyan/40 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] transition-all duration-300"
          id="upgrade-btn"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          Upgrade
        </button>
      </div>
    </nav>
  );
}
