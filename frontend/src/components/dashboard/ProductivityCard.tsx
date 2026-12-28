import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

interface ProductivityCardProps {
  completionRate?: number;
  completedCount?: number;
  pendingCount?: number;
  upcomingCount?: number;
  weeklyBars?: { day: string; value: number }[];
}

export function ProductivityCard({
  completionRate = 25,
  completedCount = 1,
  pendingCount = 3,
  upcomingCount = 3,
  weeklyBars = [
    { day: 'Mon', value: 42 },
    { day: 'Tue', value: 65 },
    { day: 'Wed', value: 52 },
    { day: 'Thu', value: 78 },
    { day: 'Fri', value: 88 },
    { day: 'Sat', value: 60 },
    { day: 'Sun', value: 75 },
  ],
}: ProductivityCardProps) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionRate / 100) * circumference;

  return (
    <div className="paper-card rounded-2xl p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#59684B]" />
          <h2 className="text-base font-semibold text-[#24251F]">Your Productivity</h2>
        </div>
        <span className="text-xs font-medium text-[#59684B] bg-[#F7F5EF] border border-[#E5E1D7] px-2.5 py-1 rounded-lg">
          Live
        </span>
      </div>

      <div className="flex items-center gap-5 my-1">
        {/* Animated Ring with clean inner padding */}
        <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r={radius} stroke="#E5E1D7" strokeWidth="10" fill="none" />
            <motion.circle
              cx="60"
              cy="60"
              r={radius}
              stroke="#35422B"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
            <span className="text-2xl font-bold text-[#24251F] leading-none">{completionRate}%</span>
            <span className="text-[10px] text-[#24251F]/65 mt-1 leading-tight">Completed</span>
          </div>
        </div>

        {/* Live Stat Breakdown */}
        <div className="grid grid-cols-3 gap-2 flex-1 text-center">
          <div className="p-2 rounded-xl bg-[#F7F5EF] border border-[#E5E1D7]/70">
            <p className="text-lg font-bold text-[#24251F]">{completedCount}</p>
            <p className="text-[11px] text-[#59684B] font-medium">Completed</p>
          </div>
          <div className="p-2 rounded-xl bg-[#F7F5EF] border border-[#E5E1D7]/70">
            <p className="text-lg font-bold text-[#C97854]">{pendingCount}</p>
            <p className="text-[11px] text-[#C97854] font-medium">Pending</p>
          </div>
          <div className="p-2 rounded-xl bg-[#F7F5EF] border border-[#E5E1D7]/70">
            <p className="text-lg font-bold text-[#24251F]">{upcomingCount}</p>
            <p className="text-[11px] text-[#59684B] font-medium">Upcoming</p>
          </div>
        </div>
      </div>

      {/* Animated Weekly Bars */}
      <div className="mt-4 pt-3 border-t border-[#E5E1D7]/70">
        <div className="flex items-end justify-between gap-2 h-14 px-1">
          {weeklyBars.map((bar, i) => (
            <div key={bar.day} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${bar.value}%` }}
                transition={{ duration: 0.65, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className={`w-full max-w-[14px] rounded-full ${
                  i === weeklyBars.length - 1 ? 'bg-[#35422B]' : 'bg-[#A9B49B]'
                }`}
              />
              <span className="text-[10px] font-mono-meta text-[#24251F]/55">{bar.day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
