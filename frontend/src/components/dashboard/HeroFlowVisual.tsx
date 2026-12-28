import { motion } from 'framer-motion';
import { CheckCircle2, FileText, Mic } from 'lucide-react';
import { PravahaLogo } from '@/components/layout/PravahaLogo';

export function HeroFlowVisual() {
  const waveBars = [18, 34, 52, 40, 68, 45, 28, 58, 42, 22];

  return (
    <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-gradient-to-br from-[#F4EFE4] via-[#EFE7D6] to-[#E6DEC8] border border-[#E5E1D7] p-4 flex items-center justify-center">
      {/* Warm atmospheric sun glow */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.55, 0.8, 0.55] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-10 right-10 w-56 h-56 rounded-full bg-radial from-[#C97854]/25 via-[#A9B49B]/15 to-transparent blur-xl pointer-events-none"
      />

      {/* Animated SVG Bezier Data Streams */}
      <svg
        viewBox="0 0 420 220"
        fill="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <path
          d="M80 78 C145 78, 165 135, 210 135"
          stroke="#59684B"
          strokeOpacity="0.28"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <motion.path
          d="M80 78 C145 78, 165 135, 210 135"
          stroke="#C97854"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="18 140"
          animate={{ strokeDashoffset: [158, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
        />

        <path
          d="M210 62 L210 135"
          stroke="#59684B"
          strokeOpacity="0.28"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <motion.path
          d="M210 62 L210 135"
          stroke="#59684B"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="14 90"
          animate={{ strokeDashoffset: [104, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear', delay: 0.4 }}
        />

        <path
          d="M210 135 C255 135, 275 82, 340 82"
          stroke="#59684B"
          strokeOpacity="0.28"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <motion.path
          d="M210 135 C255 135, 275 82, 340 82"
          stroke="#35422B"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="20 140"
          animate={{ strokeDashoffset: [160, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'linear', delay: 0.9 }}
        />
      </svg>

      {/* Floating Nodes */}
      <div className="relative z-10 w-full h-full grid grid-cols-3 gap-3 items-start pt-2">
        {/* PDF Notice Node */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="paper-card rounded-xl p-3 bg-[#FFFEFA]/95 backdrop-blur-xs"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 rounded-md bg-[#E8ECF4] text-[#4C6085] flex items-center justify-center">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] font-semibold text-[#24251F]">PDF Notice</span>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-[#E5E1D7]" />
            <div className="h-1.5 w-3/4 rounded-full bg-[#E5E1D7]" />
            <div className="h-1.5 w-1/2 rounded-full bg-[#C97854]/45" />
          </div>
        </motion.div>

        {/* Voice Note Node */}
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          className="paper-card rounded-xl p-3 bg-[#FFFEFA]/95 backdrop-blur-xs"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-md bg-[#EEF2EB] text-[#59684B] flex items-center justify-center">
              <Mic className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] font-semibold text-[#24251F]">Voice Note</span>
          </div>
          <div className="flex items-center gap-0.5 h-6 justify-center">
            {waveBars.map((h, idx) => (
              <motion.span
                key={idx}
                className="w-1 rounded-full bg-[#59684B]"
                animate={{ height: [`${h * 0.35}%`, `${h}%`, `${h * 0.4}%`] }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  delay: idx * 0.08,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* Action Plan Node */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
          className="paper-card rounded-xl p-3 bg-[#FFFEFA]/95 backdrop-blur-xs"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 rounded-md bg-[#F9EAE3] text-[#C97854] flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] font-semibold text-[#24251F]">Action Plan</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#59684B]" />
              <div className="h-1.5 flex-1 rounded-full bg-[#A9B49B]/55" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C97854]" />
              <div className="h-1.5 w-4/5 rounded-full bg-[#E5E1D7]" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Central PRAVAHA Hub */}
      <motion.div
        animate={{ boxShadow: ['0 0 0 0 rgba(89,104,75,0.2)', '0 0 0 12px rgba(89,104,75,0)', '0 0 0 0 rgba(89,104,75,0)'] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeOut' }}
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 w-14 h-14 rounded-full bg-[#FFFEFA] border border-[#E5E1D7] shadow-md flex items-center justify-center"
      >
        <PravahaLogo className="w-8 h-7" />
      </motion.div>
    </div>
  );
}
