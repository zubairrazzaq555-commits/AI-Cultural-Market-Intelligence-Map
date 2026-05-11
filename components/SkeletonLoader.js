"use client";

import { motion } from "framer-motion";

const shimmerLines = [
  { width: "70%", height: "14px", delay: 0 },
  { width: "100%", height: "60px", delay: 0.05 },
  { width: "85%", height: "14px", delay: 0.1 },
  { width: "55%", height: "14px", delay: 0.15 },
];

function SkeletonSection({ delay = 0 }) {
  return (
    <motion.div
      className="mb-6"
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="skeleton-line w-5 h-5 rounded-md" />
        <div className="skeleton-line h-4" style={{ width: "40%" }} />
      </div>
      <div className="space-y-2.5 pl-7">
        {shimmerLines.map((line, i) => (
          <div
            key={i}
            className="skeleton-line"
            style={{
              width: line.width,
              height: line.height,
              animationDelay: `${(delay + line.delay) * 1000}ms`,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

export default function SkeletonLoader() {
  return (
    <div className="space-y-2">
      <motion.div
        className="flex items-center gap-2 mb-5 px-3 py-2.5 rounded-xl bg-neon-cyan/5 border border-neon-cyan/10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <svg className="animate-spin h-4 w-4 text-neon-cyan" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span className="text-xs text-neon-cyan/80 font-medium">Generating cultural intelligence report...</span>
      </motion.div>
      {[0, 0.15, 0.3, 0.45].map((d, i) => (
        <SkeletonSection key={i} delay={d} />
      ))}
    </div>
  );
}
