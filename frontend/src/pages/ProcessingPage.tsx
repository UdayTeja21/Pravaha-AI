import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, CheckCircle2, Loader2, ShieldCheck, Volume2 } from 'lucide-react';
import { api } from '@/services/api';

export function ProcessingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [speaking, setSpeaking] = useState(false);

  const { data: workflow, error } = useQuery({
    queryKey: ['workflow', id],
    queryFn: () => api.getWorkflow(id!),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const st = query.state.data?.status;
      if (st === 'completed' || st === 'failed') return false;
      return 600;
    },
  });

  const isComplete = workflow?.status === 'completed';
  const isFailed = workflow?.status === 'failed' || Boolean(error);
  const progress = workflow?.progress ?? 5;
  const stages = workflow?.stages ?? [];

  const handleSpeakSummary = async () => {
    if (!workflow?.summary || speaking) return;
    setSpeaking(true);
    try {
      const audio = await api.synthesizeAndPlay(workflow.summary, 'te-IN');
      audio.onended = () => setSpeaking(false);
    } catch {
      setSpeaking(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="paper-card rounded-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <p className="font-mono-meta text-xs uppercase tracking-wider text-[#59684B]">
              Live Workflow • {id}
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl mt-1">
              {isFailed
                ? 'Workflow encountered an error'
                : isComplete
                ? 'Action plan verified & ready'
                : 'Understanding your inputs with Sarvam AI...'}
            </h1>
          </div>
          <div className="text-right">
            <span className="font-mono-meta text-2xl font-semibold text-[#35422B]">{progress}%</span>
          </div>
        </div>

        <div className="h-2.5 w-full rounded-full bg-[#E5E1D7] overflow-hidden mb-8">
          <motion.div
            className={`h-full rounded-full ${isFailed ? 'bg-[#C97854]' : 'bg-[#35422B]'}`}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <div className="space-y-3">
          {stages.map((stage) => {
            const done = stage.status === 'done';
            const current = stage.status === 'running';
            const failed = stage.status === 'failed';

            return (
              <div
                key={stage.id}
                className={`rounded-xl border p-4 flex items-center justify-between gap-4 transition-colors ${
                  current
                    ? 'bg-[#F7F5EF] border-[#59684B]'
                    : failed
                    ? 'bg-[#F9EAE3] border-[#C97854]'
                    : done
                    ? 'bg-[#FFFEFA] border-[#E5E1D7]'
                    : 'bg-[#FFFEFA]/60 border-[#E5E1D7]/60 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      done
                        ? 'bg-[#35422B] text-[#FFFEFA]'
                        : current
                        ? 'bg-[#F9EAE3] text-[#C97854]'
                        : failed
                        ? 'bg-[#C97854] text-[#FFFEFA]'
                        : 'bg-[#E5E1D7]/60 text-[#24251F]/50'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : current ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : failed ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <span className="font-mono-meta text-xs">{stage.id}</span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#24251F]">{stage.label}</p>
                    <p className="text-xs text-[#24251F]/65">{stage.detail}</p>
                  </div>
                </div>
                <span className="font-mono-meta text-[11px] text-[#59684B] capitalize">{stage.status}</span>
              </div>
            );
          })}
        </div>

        {isFailed && (
          <div className="mt-6 pt-5 border-t border-[#E5E1D7] flex items-center justify-between gap-4">
            <p className="text-xs text-[#C97854] font-medium">
              {workflow?.errorMessage || (error as Error)?.message || 'Unknown workflow error'}
            </p>
            <button
              type="button"
              onClick={() => navigate('/app/workspace')}
              className="px-4 py-2 rounded-xl bg-[#35422B] text-[#FFFEFA] text-xs font-semibold cursor-pointer"
            >
              Back to Workspace
            </button>
          </div>
        )}

        {isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 pt-6 border-t border-[#E5E1D7] space-y-4"
          >
            {workflow?.summary && (
              <div className="rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-[#24251F] font-medium">{workflow.summary}</p>
                <button
                  type="button"
                  onClick={handleSpeakSummary}
                  disabled={speaking}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFEFA] border border-[#E5E1D7] hover:border-[#59684B] text-xs font-semibold text-[#35422B] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#C97854]" />
                  {speaking ? 'Speaking...' : 'Listen in Telugu'}
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-sm text-[#35422B] font-medium">
                <ShieldCheck className="w-5 h-5 text-[#C97854]" />
                <span>{workflow?.actionsCreated ?? 0} evidence-grounded action(s) saved for your approval.</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  queryClient.invalidateQueries({ queryKey: ['actions'] });
                  queryClient.invalidateQueries({ queryKey: ['dashboard'] });
                  navigate('/app/actions');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#35422B] text-[#FFFEFA] text-sm font-semibold hover:bg-[#59684B] transition-colors cursor-pointer"
              >
                Review Actions
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
