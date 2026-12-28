import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Keyboard,
  MessageSquare,
  Mic,
  Play,
  Sparkles,
  Upload,
} from 'lucide-react';
import { api } from '@/services/api';
import { HeroFlowVisual } from '@/components/dashboard/HeroFlowVisual';
import { ProductivityCard } from '@/components/dashboard/ProductivityCard';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: api.getDashboard,
    refetchInterval: 8000,
  });

  const attentionActions = dashboard?.attentionActions ?? [];
  const activities = dashboard?.recentActivities ?? [];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {/* Editorial Hero Banner */}
      <motion.section
        variants={itemVariants}
        className="paper-card rounded-2xl p-6 sm:p-8 grid lg:grid-cols-12 gap-6 items-center overflow-hidden"
      >
        <div className="lg:col-span-6 space-y-4">
          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight text-[#24251F]">
            Your information has a <span className="italic text-[#C97854]">next step.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#24251F]/75 leading-relaxed max-w-lg">
            Documents, voice notes and everyday instructions — understood and turned into actions.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => navigate('/app/workspace')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#35422B] text-[#FFFEFA] text-sm font-medium hover:bg-[#59684B] transition-colors shadow-xs cursor-pointer"
            >
              Go to Workspace
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => navigate('/app/actions')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFEFA] border border-[#E5E1D7] text-[#24251F] text-sm font-medium hover:border-[#A9B49B] transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-[#24251F]" />
              Review Actions
            </motion.button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <HeroFlowVisual />
        </div>
      </motion.section>

      {/* Middle Row: Attention List + Live Productivity */}
      <div className="grid lg:grid-cols-12 gap-6">
        <motion.section variants={itemVariants} className="lg:col-span-7 paper-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#59684B]" />
              <h2 className="text-base sm:text-lg font-semibold text-[#24251F]">What needs your attention?</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/actions')}
              className="text-xs font-medium text-[#59684B] hover:text-[#24251F] inline-flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-[#F7F5EF] animate-pulse" />
              ))}
            </div>
          ) : attentionActions.length === 0 ? (
            <div className="rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] p-6 text-center space-y-2">
              <p className="text-sm font-semibold text-[#24251F]">All caught up!</p>
              <p className="text-xs text-[#24251F]/65">Upload a new document or voice note in AI Workspace.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {attentionActions.map((action, idx) => {
                const Icon = idx === 0 ? Calendar : idx === 1 ? FileText : MessageSquare;
                const iconBg =
                  idx === 0
                    ? 'bg-[#F9EAE3] text-[#C97854]'
                    : idx === 1
                    ? 'bg-[#E9EFE6] text-[#59684B]'
                    : 'bg-[#E8ECF4] text-[#4C6085]';

                return (
                  <motion.div
                    key={action.id}
                    whileHover={{ x: 3 }}
                    onClick={() => navigate('/app/actions')}
                    className="paper-card-hover rounded-xl border border-[#E5E1D7] bg-[#FFFEFA] p-3.5 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${iconBg}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm sm:text-[15px] font-semibold text-[#24251F] truncate">
                          {action.title}
                        </p>
                        <p className="text-xs text-[#24251F]/60 truncate">
                          From: {action.evidence[0]?.sourceName || 'Context'}
                          {action.evidence[0]?.pageNumber ? ` • Page ${action.evidence[0].pageNumber}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            action.priority === 'high'
                              ? 'bg-[#F9EAE3] text-[#C97854]'
                              : 'bg-[#E8ECF4] text-[#4C6085]'
                          }`}
                        >
                          {action.priority === 'high' ? 'High Priority' : action.priority === 'medium' ? 'Medium' : 'Low'}
                        </span>
                        <p className="text-[11px] font-mono-meta text-[#24251F]/60 mt-1">{action.deadlineLabel}</p>
                      </div>

                      <div className="w-8 h-8 rounded-full bg-[#35422B] text-[#FFFEFA] flex items-center justify-center">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.section>

        <motion.section variants={itemVariants} className="lg:col-span-5">
          <ProductivityCard
            completionRate={dashboard?.completionRate}
            completedCount={dashboard?.completedCount}
            pendingCount={dashboard?.pendingCount}
            upcomingCount={dashboard?.upcomingCount}
            weeklyBars={dashboard?.weeklyBars}
          />
        </motion.section>
      </div>

      {/* Bottom Row */}
      <div className="grid md:grid-cols-2 lg:grid-cols-12 gap-6">
        <motion.section variants={itemVariants} className="lg:col-span-4 paper-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-[#59684B]" />
              <h2 className="text-base font-semibold text-[#24251F]">Upload • Speak • Instruct</h2>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mb-4">
              {[
                { label: 'Upload', sub: 'PDF or Image', icon: Upload, to: '/app/workspace' },
                { label: 'Record', sub: 'Voice Note', icon: Mic, to: '/app/voice' },
                { label: 'Type', sub: 'Instruction', icon: Keyboard, to: '/app/workspace' },
              ].map((tile) => {
                const TileIcon = tile.icon;
                return (
                  <motion.button
                    key={tile.label}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => navigate(tile.to)}
                    className="rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] hover:border-[#59684B] p-3 flex flex-col items-center text-center transition-colors cursor-pointer"
                  >
                    <TileIcon className="w-4 h-4 text-[#59684B] mb-1.5" />
                    <span className="text-xs font-semibold text-[#24251F]">{tile.label}</span>
                    <span className="text-[10px] text-[#24251F]/60 leading-tight mt-0.5">{tile.sub}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => navigate('/app/workspace')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#35422B] text-[#FFFEFA] text-sm font-medium hover:bg-[#59684B] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            Understand and Organise
            <Sparkles className="w-4 h-4 text-[#C97854]" />
          </motion.button>
        </motion.section>

        <motion.section variants={itemVariants} className="lg:col-span-4 paper-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#59684B]" />
              <h2 className="text-base font-semibold text-[#24251F]">Recent Activity</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/documents')}
              className="text-xs font-medium text-[#59684B] hover:text-[#24251F] inline-flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {activities.slice(0, 3).map((act, idx) => {
              const Icon = idx === 0 ? CheckCircle2 : idx === 1 ? FileText : Mic;
              const badgeCls =
                idx === 0
                  ? 'bg-[#E9EFE6] text-[#59684B]'
                  : idx === 1
                  ? 'bg-[#E8ECF4] text-[#4C6085]'
                  : 'bg-[#F3EBF7] text-[#7D5A94]';

              return (
                <div key={act.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${badgeCls}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#24251F] truncate">{act.title}</p>
                      <p className="text-xs text-[#24251F]/60 truncate">{act.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono-meta text-[#24251F]/50 shrink-0">{act.timeAgo}</span>
                </div>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          variants={itemVariants}
          className="md:col-span-2 lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#35422B] to-[#242D1D] text-[#FFFEFA] p-5 sm:p-6 relative overflow-hidden flex flex-col justify-between"
        >
          <div className="relative z-10 max-w-[75%]">
            <h2 className="font-editorial text-2xl leading-snug">
              A Smarter You, <br />
              With PRAVAHA
            </h2>
            <p className="text-xs text-[#A9B49B] mt-2">Plan • Organise • Get Things Done</p>
          </div>

          <div className="relative z-10 mt-6">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => navigate('/app/workspace')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFEFA] text-[#24251F] text-xs font-semibold hover:bg-[#F7F5EF] transition-colors cursor-pointer"
            >
              Start a Workflow
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-4 bottom-3 w-24 h-24 rounded-full bg-[#59684B]/30 border border-[#A9B49B]/30 flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#FFFEFA]/10 backdrop-blur-xs border border-[#FFFEFA]/20 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-[#C97854]" />
            </div>
          </motion.div>
        </motion.section>
      </div>
    </motion.div>
  );
}
