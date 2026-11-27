import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface EduFlowAnimatedLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<EduFlowAnimatedLogoProps['size']>, string> = {
  xs: 'w-6 h-4',
  sm: 'w-9 h-6',
  md: 'w-14 h-9',
  lg: 'w-20 h-14',
  hero: 'w-28 h-20 sm:w-32 sm:h-22'
};

/**
 * Custom EduFlow braided dual-ribbon wave logo with continuous in-place fluid animation.
 * Anchored cleanly at a single point while its cyan -> cobalt -> emerald strands flow continuously.
 */
export const EduFlowAnimatedLogo: React.FC<EduFlowAnimatedLogoProps> = ({
  size = 'md',
  className = ''
}) => {
  const uid = React.useId().replace(/:/g, '');
  const gradAId = `ef-grad-a-${uid}`;
  const gradBId = `ef-grad-b-${uid}`;
  const gleamId = `ef-gleam-${uid}`;
  const shadowId = `ef-shadow-${uid}`;

  // Two intertwined smooth wave ribbons forming the signature EduFlow "W" braid
  const strandAPath =
    'M 18 44 C 18 60, 38 60, 46 40 C 54 20, 72 20, 80 40 C 88 58, 106 56, 108 40';
  const strandBPath =
    'M 18 28 C 28 16, 42 22, 50 40 C 58 58, 74 58, 82 38 C 90 18, 104 20, 108 32';

  // Short crossover cap so strand B cleanly weaves over strand A at the right crossing
  const weaveOverPath = 'M 73 49 C 77 46, 80 42, 83 36';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
      aria-hidden="true"
    >
      {/* Subtle in-place breathing aura */}
      <motion.div
        animate={{
          opacity: [0.42, 0.78, 0.42],
          scale: [0.92, 1.08, 0.92]
        }}
        transition={{
          duration: 3.2,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        className="absolute inset-0 rounded-full blur-md pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(34,211,238,0.42) 0%, rgba(37,99,235,0.34) 48%, rgba(34,197,94,0.38) 100%)'
        }}
      />

      <motion.svg
        viewBox="0 0 126 76"
        fill="none"
        className="relative z-10 w-full h-full overflow-visible"
        animate={{
          scale: [1, 1.035, 1]
        }}
        transition={{
          duration: 2.8,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      >
        <defs>
          <linearGradient id={gradAId} x1="14" y1="44" x2="112" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="32%" stopColor="#06b6d4" />
            <stop offset="56%" stopColor="#2563eb" />
            <stop offset="82%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#4ade80" />
          </linearGradient>

          <linearGradient id={gradBId} x1="16" y1="24" x2="112" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="30%" stopColor="#1d4ed8" />
            <stop offset="60%" stopColor="#0ea5e9" />
            <stop offset="85%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#4ade80" />
          </linearGradient>

          <linearGradient id={gleamId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.72)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>

          <filter id={shadowId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#020617" floodOpacity="0.65" />
          </filter>
        </defs>

        {/* Strand B (Under-layer) */}
        <motion.g
          animate={{ y: [1.1, -1.3, 1.1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          filter={`url(#${shadowId})`}
        >
          <path
            d={strandBPath}
            stroke={`url(#${gradBId})`}
            strokeWidth="12.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <motion.path
            d={strandBPath}
            stroke={`url(#${gleamId})`}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray="28 140"
            animate={{ strokeDashoffset: [0, -168] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'linear' }}
            opacity={0.7}
          />
        </motion.g>

        {/* Strand A (Over-layer at left crossing) */}
        <motion.g
          animate={{ y: [-1.2, 1.2, -1.2] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          filter={`url(#${shadowId})`}
        >
          <path
            d={strandAPath}
            stroke={`url(#${gradAId})`}
            strokeWidth="12.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <motion.path
            d={strandAPath}
            stroke={`url(#${gleamId})`}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray="32 140"
            animate={{ strokeDashoffset: [-172, 0] }}
            transition={{ duration: 2.3, repeat: Infinity, ease: 'linear' }}
            opacity={0.85}
          />
        </motion.g>

        {/* Interlocked weave overlap cap for 3D braided depth */}
        <motion.path
          d={weaveOverPath}
          stroke={`url(#${gradBId})`}
          strokeWidth="12.5"
          strokeLinecap="round"
          animate={{ y: [1.1, -1.3, 1.1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          filter={`url(#${shadowId})`}
        />
      </motion.svg>
    </div>
  );
};

interface EduFlowLogoOverlayProps {
  visible: boolean;
  label?: string;
}

/**
 * Full-canvas atmospheric splash / transition overlay matching the deep midnight + warm terracotta/indigo glow,
 * displaying the continuously animating EduFlow logo centered in one point.
 */
export const EduFlowLogoOverlay: React.FC<EduFlowLogoOverlayProps> = ({
  visible,
  label = 'EduFlow'
}) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="eduflow-logo-splash-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="eduflow-splash-stage absolute inset-0 z-[80] flex flex-col items-center justify-center gap-4 select-none pointer-events-auto"
          role="status"
          aria-live="polite"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.04, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center justify-center gap-4"
          >
            <EduFlowAnimatedLogo size="hero" />
            {label && (
              <p className="text-xs sm:text-sm font-display font-semibold tracking-wide text-slate-200/85">
                {label}
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
