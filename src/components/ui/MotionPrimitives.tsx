import React, { useRef, useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/* ============================================================================
   TECH VORTEX Design System Motion Primitives
   Inspired by Linear, Vercel, Aceternity UI, Magic UI & React Bits
   Respects prefers-reduced-motion automatically.
   ============================================================================ */

export const AuroraBackground: React.FC<{ children?: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <div className={`relative overflow-hidden bg-[#050505] ${className}`}>
      {/* Animated Violet / Cyan / Blue Aurora Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, 30, -20, 0],
                  y: [0, -25, 20, 0],
                  scale: [1, 1.08, 0.96, 1],
                }
          }
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full bg-violet-600/20 blur-[120px]"
        />
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, -35, 25, 0],
                  y: [0, 25, -20, 0],
                  scale: [1, 0.94, 1.08, 1],
                }
          }
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 right-0 h-[460px] w-[460px] rounded-full bg-cyan-500/15 blur-[120px]"
        />
        <div className="absolute bottom-0 left-1/3 h-[380px] w-[480px] rounded-full bg-blue-600/10 blur-[130px]" />
        <div className="absolute inset-0 bg-tech-grid opacity-80" />
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
};

export const MagneticButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'violet' | 'ghost';
  }
> = ({ children, className = '', variant = 'primary', ...props }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    setPos({ x: dx, y: dy });
  };

  const reset = () => setPos({ x: 0, y: 0 });

  const styles =
    variant === 'primary'
      ? 'bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 text-white shadow-[0_0_25px_rgba(139,92,246,0.35)] hover:shadow-[0_0_35px_rgba(34,211,238,0.45)]'
      : variant === 'violet'
      ? 'bg-[#C7FF4A] text-[#050505] shadow-[0_0_24px_rgba(199,255,74,0.28)] hover:bg-[#b8f53a]'
      : 'bg-[#141414]/90 text-[#F5F5F5] border border-[#262626] hover:border-cyan-400/50 hover:text-white';

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors cursor-pointer ${styles} ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
};

export const Tilt3DCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  glowColor?: 'violet' | 'cyan' | 'lime';
}> = ({ children, className = '', glowColor = 'violet' }) => {
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x: px, y: py });
    setTilt({
      rotateX: ((py - 50) / 50) * -5,
      rotateY: ((px - 50) / 50) * 5,
    });
  };

  const handleLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const spotRgba =
    glowColor === 'cyan'
      ? 'rgba(34,211,238,0.12)'
      : glowColor === 'lime'
      ? 'rgba(199,255,74,0.12)'
      : 'rgba(139,92,246,0.14)';

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleLeave}
      animate={tilt}
      transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      style={{
        transformStyle: 'preserve-3d',
        backgroundImage: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, ${spotRgba}, transparent 75%)`,
      }}
      className={`relative rounded-2xl bg-[#0C0C0C]/90 border border-[#262626] hover:border-violet-500/40 transition-colors ${className}`}
    >
      {children}
    </motion.div>
  );
};

export const TextReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = '' }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const AnimatedCounter: React.FC<{
  value: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}> = ({ value, suffix = '', durationMs = 1100, className = '' }) => {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    let start = 0;
    const stepTime = 20;
    const totalSteps = Math.max(1, Math.round(durationMs / stepTime));
    const increment = value / totalSteps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(start));
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [value, durationMs, prefersReduced]);

  return (
    <span className={className}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
};

export const BentoGrid: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 ${className}`}>{children}</div>
);

export const BentoCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  colSpan?: string;
}> = ({ children, className = '', colSpan = '' }) => (
  <Tilt3DCard className={`p-6 overflow-hidden ${colSpan} ${className}`}>{children}</Tilt3DCard>
);

export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`rounded-2xl bg-[#0C0C0C] border border-[#262626] p-5 space-y-3 animate-pulse ${className}`}>
    <div className="h-4 w-1/3 rounded bg-[#1C1C1C]" />
    <div className="h-3 w-4/5 rounded bg-[#141414]" />
    <div className="h-3 w-2/3 rounded bg-[#141414]" />
    <div className="h-8 w-full rounded-xl bg-[#1C1C1C] mt-4" />
  </div>
);

export const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};
