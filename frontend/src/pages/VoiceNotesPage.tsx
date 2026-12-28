import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Loader2, Mic, Save, Sparkles, Square, Volume2 } from 'lucide-react';
import { api } from '@/services/api';

export function VoiceNotesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: notes = [] } = useQuery({ queryKey: ['voiceNotes'], queryFn: api.listVoiceNotes });

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);

  const transcribeMutation = useMutation({
    mutationFn: ({ blob, filename, dur }: { blob: Blob; filename: string; dur: number }) =>
      api.transcribeVoice(blob, filename, 'te-IN', dur, 'Telugu Voice Recording'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['voiceNotes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const saveTranscriptMutation = useMutation({
    mutationFn: ({ id, transcript }: { id: string; transcript: string }) =>
      api.updateVoiceTranscript(id, transcript),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['voiceNotes'] }),
  });

  const workflowMutation = useMutation({
    mutationFn: (vnId: string) =>
      api.startWorkflow({
        documentIds: [],
        voiceNoteIds: [vnId],
        instruction: 'Extract actionable tasks from this Telugu voice note.',
        outputLanguage: 'te-IN',
      }),
    onSuccess: (wf) => navigate(`/app/processing/${wf.id}`),
  });

  const toggleRecording = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    chunksRef.current = [];
    recordStartRef.current = Date.now();
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      const dur = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000));
      transcribeMutation.mutate({ blob, filename: 'voice_note.webm', dur });
    };
    mediaRecorderRef.current = recorder;
    recorder.start();
    setIsRecording(true);
  };

  const handlePlayTts = async (id: string, text: string) => {
    if (speakingId) return;
    setSpeakingId(id);
    try {
      const audio = await api.synthesizeAndPlay(text, 'te-IN');
      audio.onended = () => setSpeakingId(null);
    } catch {
      setSpeakingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-meta text-xs uppercase tracking-wider text-[#59684B]">Voice Notes (te-IN)</p>
          <h1 className="font-editorial text-3xl text-[#24251F] mt-1">
            Telugu voice transcripts &amp; spoken summaries
          </h1>
        </div>

        <button
          type="button"
          onClick={toggleRecording}
          disabled={transcribeMutation.isPending}
          className={`whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#FFFEFA] transition-colors cursor-pointer ${
            isRecording ? 'bg-[#C97854]' : 'bg-[#35422B] hover:bg-[#59684B]'
          }`}
        >
          {transcribeMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isRecording ? (
            <Square className="w-4 h-4" />
          ) : (
            <Mic className="w-4 h-4" />
          )}
          {transcribeMutation.isPending
            ? 'Transcribing...'
            : isRecording
            ? 'Stop & Transcribe'
            : 'Record Telugu Voice Note'}
        </button>
      </div>

      <div className="grid gap-5">
        {notes.map((note) => {
          const textValue = drafts[note.id] ?? note.transcript;
          return (
            <div key={note.id} className="paper-card rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[#24251F]">{note.title}</h2>
                  <p className="text-xs font-mono-meta text-[#59684B]">
                    {note.language} • {note.durationLabel} • {note.recordedAt}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#E9EFE6] text-[#59684B]">
                  <Mic className="w-3.5 h-3.5" /> Saaras v4 Ready
                </span>
              </div>

              <div className="flex items-center gap-1 h-10 px-3 rounded-xl bg-[#F7F5EF] border border-[#E5E1D7]">
                {note.waveform.map((h, i) => (
                  <motion.span
                    key={i}
                    className="flex-1 rounded-full bg-[#59684B]"
                    animate={
                      speakingId === note.id
                        ? { height: [`${h * 0.4}%`, `${h}%`, `${h * 0.5}%`] }
                        : { height: `${h * 0.6}%` }
                    }
                    transition={{ duration: 0.7, repeat: speakingId === note.id ? Infinity : 0, delay: i * 0.04 }}
                  />
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#59684B] mb-1.5">
                  Editable Telugu Transcript (persisted before reasoning)
                </label>
                <textarea
                  rows={2}
                  value={textValue}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [note.id]: e.target.value }))}
                  className="w-full rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] p-3 text-sm text-[#24251F] outline-none focus:border-[#59684B]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handlePlayTts(note.id, textValue)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#59684B] hover:text-[#24251F] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-[#C97854]" />
                    {speakingId === note.id ? 'Speaking in Telugu...' : 'Listen via Bulbul v4 Flash'}
                  </button>

                  {drafts[note.id] !== undefined && drafts[note.id] !== note.transcript && (
                    <button
                      type="button"
                      onClick={() => saveTranscriptMutation.mutate({ id: note.id, transcript: textValue })}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#35422B] underline cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Transcript
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => workflowMutation.mutate(note.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#35422B] text-[#FFFEFA] text-xs font-semibold hover:bg-[#59684B] transition-colors cursor-pointer"
                >
                  Generate Action Plan
                  <Sparkles className="w-3.5 h-3.5 text-[#C97854]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
