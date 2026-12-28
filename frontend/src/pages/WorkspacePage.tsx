import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Check, FileText, Globe, Loader2, Mic, Sparkles, Square, Upload } from 'lucide-react';
import { api } from '@/services/api';
import type { LanguageCode } from '@/types/pravaha';

export function WorkspacePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: documents = [] } = useQuery({ queryKey: ['documents'], queryFn: api.listDocuments });
  const { data: voiceNotes = [] } = useQuery({ queryKey: ['voiceNotes'], queryFn: api.listVoiceNotes });

  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(['doc-school-circular-01']);
  const [selectedVoiceIds, setSelectedVoiceIds] = useState<string[]>(['voice-telugu-01']);
  const [instruction, setInstruction] = useState(
    'ఈ సర్క్యులర్ మరియు వాయిస్ నోట్ ఆధారంగా ముఖ్యమైన పనులు మరియు గడువు తేదీలను తెలుగులో స్పష్టంగా తీసి ఇవ్వండి.'
  );
  const [language, setLanguage] = useState<LanguageCode>('te-IN');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{ text: string; docId?: string } | null>(null);

  // Real browser MediaRecorder state
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);

  const uploadDocMutation = useMutation({
    mutationFn: (file: File) => api.uploadDocument(file),
    onSuccess: (doc) => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setSelectedDocIds((prev) => (prev.includes(doc.id) ? prev : [doc.id, ...prev]));
      setErrorMsg(null);
      setStatusBanner({
        text: `Parsed "${doc.fileName}" (${doc.pageCount} page${doc.pageCount > 1 ? 's' : ''}) — selected for Sarvam-105B reasoning.`,
        docId: doc.id,
      });
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const transcribeMutation = useMutation({
    mutationFn: ({ blob, filename, dur }: { blob: Blob; filename: string; dur: number }) =>
      api.transcribeVoice(blob, filename, language, dur, `Recorded Voice (${language})`),
    onSuccess: (vn) => {
      queryClient.invalidateQueries({ queryKey: ['voiceNotes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setSelectedVoiceIds((prev) => (prev.includes(vn.id) ? prev : [vn.id, ...prev]));
      setErrorMsg(null);
      setStatusBanner({ text: `Transcribed "${vn.title}" via Saaras v4 and attached to workflow.` });
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const startWorkflowMutation = useMutation({
    mutationFn: () =>
      api.startWorkflow({
        documentIds: selectedDocIds,
        voiceNoteIds: selectedVoiceIds,
        instruction,
        outputLanguage: language,
      }),
    onSuccess: (wf) => {
      navigate(`/app/processing/${wf.id}`);
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const toggleRecording = async () => {
    setErrorMsg(null);
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    try {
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
        transcribeMutation.mutate({ blob, filename: 'mic_recording.webm', dur });
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorMsg('Microphone permission denied or unavailable. You can still upload an audio file.');
    }
  };

  const toggleDoc = (id: string) =>
    setSelectedDocIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const toggleVoice = (id: string) =>
    setSelectedVoiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-meta text-xs uppercase tracking-wider text-[#59684B]">AI Workspace</p>
          <h1 className="font-editorial text-3xl text-[#24251F] mt-1">
            Combine documents, voice &amp; instructions
          </h1>
        </div>

        <div className="flex items-center gap-2 bg-[#FFFEFA] border border-[#E5E1D7] rounded-xl px-3 py-2">
          <Globe className="w-4 h-4 text-[#59684B]" />
          <label htmlFor="output-lang" className="text-xs font-medium text-[#24251F]/70">
            Output Language:
          </label>
          <select
            id="output-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="text-xs font-semibold bg-transparent text-[#24251F] outline-none cursor-pointer"
          >
            <option value="te-IN">Telugu (te-IN)</option>
            <option value="en-IN">English (en-IN)</option>
            <option value="hi-IN">Hindi (hi-IN)</option>
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-[#F9EAE3] border border-[#C97854]/40 px-4 py-3 text-xs font-medium text-[#24251F]">
          {errorMsg}
        </div>
      )}

      {statusBanner && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-[#E9EFE6] border border-[#59684B]/35 px-4 py-3 flex items-center justify-between gap-3 text-xs font-medium text-[#24251F]"
        >
          <span>{statusBanner.text}</span>
          {statusBanner.docId && (
            <button
              type="button"
              onClick={() => navigate(`/app/documents/${statusBanner.docId}`)}
              className="shrink-0 font-semibold text-[#35422B] underline cursor-pointer"
            >
              Inspect Pages →
            </button>
          )}
        </motion.div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* 1. Upload PDF / Image */}
        <div className="paper-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#E8ECF4] text-[#4C6085] flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">1. Upload PDF or Text</h2>
                <p className="text-[11px] text-[#24251F]/60">Real page-level PDF extraction</p>
              </div>
            </div>

            <label className="mt-2 border-2 border-dashed border-[#E5E1D7] hover:border-[#59684B] rounded-xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-[#F7F5EF]/60">
              {uploadDocMutation.isPending ? (
                <Loader2 className="w-6 h-6 text-[#59684B] animate-spin mb-2" />
              ) : (
                <Upload className="w-6 h-6 text-[#59684B] mb-2" />
              )}
              <span className="text-xs font-medium text-[#24251F]">
                {uploadDocMutation.isPending ? 'Parsing document...' : 'Upload PDF, TXT, or Image'}
              </span>
              <input
                type="file"
                accept=".pdf,.txt,.md,image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadDocMutation.mutate(f);
                }}
              />
            </label>
          </div>

          <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
            {documents.map((doc) => {
              const checked = selectedDocIds.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => toggleDoc(doc.id)}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    checked ? 'bg-[#E9EFE6]/70 border-[#59684B]' : 'bg-[#F7F5EF] border-[#E5E1D7]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{doc.fileName}</p>
                    <p className="text-[10px] font-mono-meta text-[#59684B]">
                      {doc.fileSizeLabel} • {doc.pageCount} page(s)
                    </p>
                  </div>
                  {checked && <Check className="w-4 h-4 text-[#35422B] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Record or Upload Audio */}
        <div className="paper-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#E9EFE6] text-[#59684B] flex items-center justify-center">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">2. Record or Upload Voice</h2>
                <p className="text-[11px] text-[#24251F]/60">Live Saaras v4 transcription</p>
              </div>
            </div>

            <div className="mt-2 rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] p-4 flex flex-col items-center justify-center text-center">
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={toggleRecording}
                disabled={transcribeMutation.isPending}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isRecording ? 'bg-[#C97854] text-[#FFFEFA]' : 'bg-[#35422B] text-[#FFFEFA]'
                }`}
              >
                {transcribeMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isRecording ? (
                  <Square className="w-4 h-4" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </motion.button>
              <p className="text-xs font-medium mt-2">
                {transcribeMutation.isPending
                  ? 'Transcribing with Saaras v4...'
                  : isRecording
                  ? 'Recording... Click to stop & transcribe'
                  : 'Click to record Telugu voice'}
              </p>

              <label className="mt-2 text-[11px] font-semibold text-[#59684B] hover:text-[#24251F] underline cursor-pointer">
                Or upload audio file (.wav, .mp3, .webm)
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) transcribeMutation.mutate({ blob: f, filename: f.name, dur: 12 });
                  }}
                />
              </label>
            </div>
          </div>

          <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
            {voiceNotes.map((vn) => {
              const checked = selectedVoiceIds.includes(vn.id);
              return (
                <button
                  key={vn.id}
                  type="button"
                  onClick={() => toggleVoice(vn.id)}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    checked ? 'bg-[#E9EFE6]/70 border-[#59684B]' : 'bg-[#F7F5EF] border-[#E5E1D7]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{vn.title}</p>
                    <p className="text-[10px] text-[#24251F]/65 truncate">{vn.transcript}</p>
                  </div>
                  {checked && <Check className="w-4 h-4 text-[#35422B] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Type Instruction */}
        <div className="paper-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#F9EAE3] text-[#C97854] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">3. Type an Instruction</h2>
                <p className="text-[11px] text-[#24251F]/60">Reasoned with Sarvam-105B</p>
              </div>
            </div>

            <textarea
              rows={7}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Write your instruction in Telugu or English..."
              className="w-full mt-2 rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] focus:border-[#59684B] p-3.5 text-sm text-[#24251F] outline-none resize-none"
            />
          </div>

          <p className="text-[11px] text-[#24251F]/60 mt-3">
            Tip: PRAVAHA verifies every quote against the source and marks missing deadlines as “Deadline not found”.
          </p>
        </div>
      </div>

      <div className="paper-card rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#24251F]">
            Ready to run real Sarvam-105B reasoning &amp; evidence verification
          </p>
          <p className="text-xs text-[#24251F]/65">
            {selectedDocIds.length} document(s) + {selectedVoiceIds.length} voice note(s) selected
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          disabled={startWorkflowMutation.isPending}
          onClick={() => startWorkflowMutation.mutate()}
          className="px-6 py-3 rounded-xl bg-[#35422B] text-[#FFFEFA] text-sm font-semibold hover:bg-[#59684B] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {startWorkflowMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Starting Workflow...
            </>
          ) : (
            <>
              Understand and organise
              <Sparkles className="w-4 h-4 text-[#C97854]" />
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}
