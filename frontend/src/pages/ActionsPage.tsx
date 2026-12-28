import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, FileText, Mic, ShieldAlert, Sparkles, Volume2, X, XCircle } from 'lucide-react';
import { api } from '@/services/api';
import type { ActionItem, ActionStatus, Priority } from '@/types/pravaha';

export function ActionsPage() {
  const queryClient = useQueryClient();
  const { data: actions = [], isLoading } = useQuery({ queryKey: ['actions'], queryFn: api.listActions });

  const [statusFilter, setStatusFilter] = useState<'all' | ActionStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [selectedEvidence, setSelectedEvidence] = useState<ActionItem | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['actions'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['schedule'] });
  };

  const approveMutation = useMutation({ mutationFn: api.approveAction, onSuccess: invalidateAll });
  const completeMutation = useMutation({ mutationFn: api.completeAction, onSuccess: invalidateAll });
  const dismissMutation = useMutation({ mutationFn: api.dismissAction, onSuccess: invalidateAll });

  const handleSpeak = async (action: ActionItem) => {
    if (speakingId) return;
    setSpeakingId(action.id);
    try {
      const audio = await api.synthesizeAndPlay(`${action.title}. ${action.description}`, 'te-IN');
      audio.onended = () => setSpeakingId(null);
    } catch {
      setSpeakingId(null);
    }
  };

  const filtered = actions.filter((a) => {
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchPriority = priorityFilter === 'all' || a.priority === priorityFilter;
    return matchStatus && matchPriority;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-meta text-xs uppercase tracking-wider text-[#59684B]">Action Centre</p>
          <h1 className="font-editorial text-3xl text-[#24251F] mt-1">Evidence-grounded actions</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ActionStatus)}
            className="px-3 py-2 rounded-xl bg-[#FFFEFA] border border-[#E5E1D7] text-xs font-medium outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending_approval">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="completed">Completed</option>
            <option value="dismissed">Dismissed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | Priority)}
            className="px-3 py-2 rounded-xl bg-[#FFFEFA] border border-[#E5E1D7] text-xs font-medium outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-[#FFFEFA] border border-[#E5E1D7] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((action) => (
            <motion.div
              key={action.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="paper-card paper-card-hover rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      action.priority === 'high'
                        ? 'bg-[#F9EAE3] text-[#C97854]'
                        : action.priority === 'medium'
                        ? 'bg-[#E8ECF4] text-[#4C6085]'
                        : 'bg-[#E9EFE6] text-[#59684B]'
                    }`}
                  >
                    {action.priority.toUpperCase()}
                  </span>

                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-meta bg-[#F7F5EF] border border-[#E5E1D7] text-[#24251F]/75">
                    {action.status.replace('_', ' ')}
                  </span>

                  {action.isSuggestion && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F7F5EF] text-[#59684B] border border-[#A9B49B]">
                      <Sparkles className="w-3 h-3" /> Inferred suggestion
                    </span>
                  )}

                  <span className="font-mono-meta text-[11px] text-[#59684B]">
                    Confidence {Math.round(action.confidence * 100)}%
                  </span>
                </div>

                <h2 className="text-lg font-semibold text-[#24251F]">{action.title}</h2>
                {action.englishSubtitle && (
                  <p className="text-xs font-medium text-[#59684B]">{action.englishSubtitle}</p>
                )}
                <p className="text-sm text-[#24251F]/75">{action.description}</p>

                <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedEvidence(action)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F5EF] border border-[#E5E1D7] hover:border-[#59684B] text-[#24251F] font-medium transition-colors cursor-pointer"
                  >
                    {action.evidence[0]?.sourceType === 'voice' ? (
                      <Mic className="w-3.5 h-3.5 text-[#59684B]" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-[#59684B]" />
                    )}
                    View Evidence ({action.evidence[0]?.sourceName || 'Source'}
                    {action.evidence[0]?.pageNumber ? ` • p.${action.evidence[0].pageNumber}` : ''})
                  </button>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono-meta ${
                      action.deadline === null
                        ? 'bg-[#F9EAE3]/60 text-[#C97854] border border-[#C97854]/30'
                        : 'bg-[#F7F5EF] text-[#24251F]/75 border border-[#E5E1D7]'
                    }`}
                  >
                    {action.deadline === null && <ShieldAlert className="w-3.5 h-3.5" />}
                    {action.deadlineLabel}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleSpeak(action)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFEFA] border border-[#E5E1D7] hover:border-[#59684B] text-[#35422B] font-medium cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#C97854]" />
                    {speakingId === action.id ? 'Speaking...' : 'Listen'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {action.status === 'pending_approval' && (
                  <button
                    type="button"
                    onClick={() => approveMutation.mutate(action.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#35422B] text-[#FFFEFA] text-xs font-semibold hover:bg-[#59684B] transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                )}
                {action.status !== 'completed' && action.status !== 'dismissed' && (
                  <button
                    type="button"
                    onClick={() => completeMutation.mutate(action.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFEFA] border border-[#E5E1D7] hover:border-[#59684B] text-xs font-semibold text-[#24251F] transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#59684B]" /> Complete
                  </button>
                )}
                {action.status !== 'dismissed' && (
                  <button
                    type="button"
                    onClick={() => dismissMutation.mutate(action.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFEFA] border border-[#E5E1D7] hover:border-[#C97854] text-xs font-medium text-[#24251F]/70 hover:text-[#C97854] transition-colors cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Dismiss
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedEvidence && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#24251F]/30 backdrop-blur-xs flex justify-end"
            onClick={() => setSelectedEvidence(null)}
          >
            <motion.div
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="w-full max-w-md bg-[#FFFEFA] border-l border-[#E5E1D7] h-full p-6 overflow-y-auto flex flex-col justify-between"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono-meta text-xs uppercase tracking-wider text-[#59684B]">
                    Source Evidence
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedEvidence(null)}
                    className="p-1.5 rounded-lg hover:bg-[#F7F5EF] text-[#24251F]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <h3 className="font-editorial text-2xl text-[#24251F]">{selectedEvidence.title}</h3>
                  <p className="text-xs text-[#59684B] mt-1">{selectedEvidence.englishSubtitle}</p>
                </div>

                <div className="space-y-3">
                  {selectedEvidence.evidence.map((ev) => (
                    <div key={ev.id} className="rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#35422B]">
                        <span>{ev.sourceName}</span>
                        <span className="font-mono-meta text-[#C97854]">
                          {ev.pageNumber
                            ? `Page ${ev.pageNumber}`
                            : `${ev.startTimeSeconds ?? 0}s – ${ev.endTimeSeconds ?? 0}s`}
                        </span>
                      </div>
                      <blockquote className="text-sm italic text-[#24251F]/85 border-l-2 border-[#C97854] pl-3">
                        “{ev.quotedText}”
                      </blockquote>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedEvidence(null)}
                className="w-full py-2.5 rounded-xl bg-[#35422B] text-[#FFFEFA] text-sm font-semibold cursor-pointer"
              >
                Close Evidence Panel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
