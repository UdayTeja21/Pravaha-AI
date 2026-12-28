import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Globe, User, Volume2 } from 'lucide-react';
import { api } from '@/services/api';
import type { LanguageCode } from '@/types/pravaha';

export function SettingsPage() {
  const queryClient = useQueryClient();
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: api.getSettings });

  const [language, setLanguage] = useState<LanguageCode>('te-IN');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) {
      setLanguage(settings.preferredLanguage);
      setAutoSpeak(settings.autoSpeakSummary);
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: () => api.updateSettings({ preferredLanguage: language, autoSpeakSummary: autoSpeak }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <p className="font-mono-meta text-xs uppercase tracking-wider text-[#59684B]">Settings</p>
        <h1 className="font-editorial text-3xl text-[#24251F] mt-1">Language &amp; workspace preferences</h1>
      </div>

      <div className="paper-card rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-[#E5E1D7]">
          <div className="w-11 h-11 rounded-full bg-[#35422B] text-[#FFFEFA] font-semibold flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#24251F]">{settings?.userName || 'Uday Teja'}</p>
            <p className="text-xs text-[#59684B]">Open Initiative • PRAVAHA AI Workspace</p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-[#24251F]">
            <Globe className="w-4 h-4 text-[#59684B]" />
            Preferred Output Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="w-full rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] px-3.5 py-2.5 text-sm outline-none"
          >
            <option value="te-IN">Telugu (te-IN) — Primary</option>
            <option value="en-IN">English (en-IN)</option>
            <option value="hi-IN">Hindi (hi-IN)</option>
          </select>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Volume2 className="w-4 h-4 text-[#59684B]" />
            <div>
              <p className="text-sm font-semibold text-[#24251F]">Bulbul v4 Flash Telugu Voice Summary</p>
              <p className="text-xs text-[#24251F]/65">Offer spoken Telugu summary after workflow completion</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={autoSpeak}
            onChange={(e) => setAutoSpeak(e.target.checked)}
            className="w-4 h-4 accent-[#35422B] cursor-pointer"
          />
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => mutation.mutate()}
            className="px-5 py-2.5 rounded-xl bg-[#35422B] text-[#FFFEFA] text-sm font-semibold hover:bg-[#59684B] transition-colors cursor-pointer"
          >
            Save Preferences
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#59684B]">
              <CheckCircle2 className="w-4 h-4" /> Preferences saved
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
