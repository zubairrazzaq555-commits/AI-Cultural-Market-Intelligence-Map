"use client";

export default function GlobeLoader() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-space-900 z-10">
      {/* Animated concentric rings */}
      <div className="relative w-48 h-48">
        {/* Outer ring */}
        <div
          className="absolute inset-0 rounded-full border border-neon-cyan/20"
          style={{
            animation: "spin 8s linear infinite",
          }}
        />
        {/* Middle ring */}
        <div
          className="absolute inset-4 rounded-full border border-neon-emerald/25"
          style={{
            animation: "spin 6s linear infinite reverse",
          }}
        />
        {/* Inner ring with gradient */}
        <div
          className="absolute inset-8 rounded-full border border-neon-violet/30"
          style={{
            animation: "spin 4s linear infinite",
          }}
        />

        {/* Pulsing core */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="loading-pulse">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-neon-cyan/20 to-neon-emerald/20 backdrop-blur-sm border border-neon-cyan/30 flex items-center justify-center">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="12" cy="12" r="10" stroke="#06b6d4" strokeWidth="1" opacity="0.6" />
                <ellipse cx="12" cy="12" rx="10" ry="4" stroke="#06b6d4" strokeWidth="1" opacity="0.8" />
                <ellipse cx="12" cy="12" rx="4" ry="10" stroke="#10b981" strokeWidth="1" opacity="0.6" />
                <circle cx="12" cy="12" r="2" fill="#22d3ee" />
              </svg>
            </div>
          </div>
        </div>

        {/* Orbiting dot 1 */}
        <div
          className="absolute inset-0"
          style={{ animation: "spin 3s linear infinite" }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neon-cyan shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
        </div>

        {/* Orbiting dot 2 */}
        <div
          className="absolute inset-4"
          style={{ animation: "spin 4s linear infinite reverse" }}
        >
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 rounded-full bg-neon-emerald shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
        </div>
      </div>

      {/* Loading text */}
      <div className="mt-8 text-center">
        <p
          className="text-sm font-medium text-white/80 tracking-wide"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Initializing Globe
        </p>
        <p className="text-xs text-slate-500 mt-1.5 tracking-wider">
          Loading WebGL renderer & world topology...
        </p>
      </div>

      {/* Progress bar */}
      <div className="mt-4 w-48 h-0.5 rounded-full bg-space-700 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-emerald"
          style={{
            animation: "loading-bar 2.5s ease-in-out infinite",
          }}
        />
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes loading-bar {
          0% { width: 0%; transform: translateX(0); }
          50% { width: 100%; }
          100% { width: 0%; transform: translateX(192px); }
        }
      `}</style>
    </div>
  );
}
