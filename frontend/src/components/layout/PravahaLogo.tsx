import { motion } from 'framer-motion';

interface PravahaLogoProps {
  className?: string;
  animated?: boolean;
}

export function PravahaLogo({ className = 'w-9 h-9', animated = true }: PravahaLogoProps) {
  return (
    <svg viewBox="0 0 48 36" fill="none" className={className} aria-hidden="true">
      <motion.path
        d="M4 16C11 7 18 7 24 14C30 21 37 21 44 12"
        stroke="#35422B"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="60"
        initial={animated ? { strokeDashoffset: 48, opacity: 0.6 } : undefined}
        animate={animated ? { strokeDashoffset: 0, opacity: 1 } : undefined}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M6 25C13 17 20 17 26 23C32 29 38 28 43 20"
        stroke="#59684B"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="60"
        initial={animated ? { strokeDashoffset: 48, opacity: 0.5 } : undefined}
        animate={animated ? { strokeDashoffset: 0, opacity: 1 } : undefined}
        transition={{ duration: 1.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.circle
        cx="38"
        cy="10"
        r="2.5"
        fill="#C97854"
        animate={animated ? { scale: [1, 1.35, 1], opacity: [0.8, 1, 0.8] } : undefined}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}
