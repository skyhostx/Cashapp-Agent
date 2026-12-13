import React from 'react';

const AMBIENT_PARTICLES = [
  { left: '8%', size: 5, duration: '15s', delay: '0s', opacity: 0.35 },
  { left: '19%', size: 4, duration: '19s', delay: '3s', opacity: 0.25 },
  { left: '34%', size: 6, duration: '17s', delay: '6s', opacity: 0.3 },
  { left: '52%', size: 4, duration: '21s', delay: '2s', opacity: 0.28 },
  { left: '68%', size: 5, duration: '16s', delay: '8s', opacity: 0.32 },
  { left: '81%', size: 6, duration: '20s', delay: '4s', opacity: 0.26 },
  { left: '92%', size: 4, duration: '14s', delay: '1s', opacity: 0.35 },
];

/**
 * Continuous living emerald atmosphere (drifting glow orbs + rising micro-sparks)
 * that stays gracefully animated even without scrolling.
 */
export const AmbientMotionBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Subtle animated cyber-grid shimmer */}
      <div className="ambient-cyber-grid absolute inset-0 opacity-[0.14]" />

      {/* Drifting emerald glow orb (top-left) */}
      <div className="animate-drift-orb-a absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#00D632]/12 blur-[120px]" />

      {/* Drifting emerald-cyan glow orb (bottom-right) */}
      <div className="animate-drift-orb-b absolute -bottom-32 -right-24 w-[460px] h-[460px] rounded-full bg-emerald-500/10 blur-[130px]" />

      {/* Drifting warm-amber subtle accent orb (mid-right) */}
      <div className="animate-drift-orb-c absolute top-[42%] right-[10%] w-[280px] h-[280px] rounded-full bg-[#F7931A]/[0.06] blur-[110px]" />

      {/* Gently rising emerald micro-sparks */}
      {AMBIENT_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="ambient-particle"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: p.duration,
            animationDelay: p.delay,
            opacity: p.opacity,
          }}
        />
      ))}
    </div>
  );
};
