import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { api } from '@/services/api';

export function SchedulePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: scheduled = [], isLoading } = useQuery({ queryKey: ['schedule'], queryFn: api.getSchedule });
  const [filter, setFilter] = useState<'upcoming' | 'all'>('upcoming');

  const completeMutation = useMutation({
    mutationFn: api.completeAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
      queryClient.invalidateQueries({ queryKey: ['actions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const items =
    filter === 'upcoming' ? scheduled.filter((a) => a.status !== 'completed') : scheduled;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-meta text-xs uppercase tracking-wider text-[#59684B]">My Schedule</p>
          <h1 className="font-editorial text-3xl text-[#24251F] mt-1">Upcoming deadlines &amp; reminders</h1>
        </div>

        <div className="flex items-center gap-1.5 bg-[#FFFEFA] border border-[#E5E1D7] rounded-xl p-1">
          {(['upcoming', 'all'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                filter === tab ? 'bg-[#35422B] text-[#FFFEFA]' : 'text-[#24251F]/70 hover:text-[#24251F]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-48 rounded-2xl bg-[#FFFEFA] border border-[#E5E1D7] animate-pulse" />
      ) : items.length === 0 ? (
        <div className="paper-card rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-[#24251F]">No upcoming deadlines in this view.</p>
          <p className="text-xs text-[#24251F]/65">Actions with explicit source deadlines appear here automatically.</p>
        </div>
      ) : (
        <div className="paper-card rounded-2xl divide-y divide-[#E5E1D7]">
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F5EF]/50 transition-colors"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F9EAE3] text-[#C97854] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#24251F]">{item.title}</h2>
                  {item.englishSubtitle && <p className="text-xs text-[#59684B]">{item.englishSubtitle}</p>}
                  <p className="text-xs text-[#24251F]/60 mt-1">
                    Evidence: {item.deadlineSource || item.evidence[0]?.sourceName || 'Verified'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
                <div className="flex items-center gap-1.5 font-mono-meta text-xs text-[#35422B] bg-[#F7F5EF] border border-[#E5E1D7] px-3 py-1.5 rounded-lg">
                  <Clock className="w-3.5 h-3.5 text-[#C97854]" />
                  {item.deadlineLabel}
                </div>

                {item.status !== 'completed' && (
                  <button
                    type="button"
                    onClick={() => completeMutation.mutate(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#35422B] text-[#FFFEFA] text-xs font-semibold hover:bg-[#59684B] transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Done
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => navigate('/app/actions')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5E1D7] bg-[#FFFEFA] text-xs font-medium text-[#24251F] hover:border-[#59684B] cursor-pointer"
                >
                  Details <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
