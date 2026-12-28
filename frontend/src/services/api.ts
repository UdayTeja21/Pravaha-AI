import type {
  ActionItem,
  DashboardData,
  DocumentRecord,
  LanguageCode,
  Priority,
  SettingsData,
  VoiceNoteRecord,
  WorkflowRecord,
} from '@/types/pravaha';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, init);
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      msg = err.detail || err.error?.message || msg;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getDashboard: () => request<DashboardData>('/api/v1/dashboard'),

  listDocuments: () => request<DocumentRecord[]>('/api/v1/documents'),
  getDocument: (id: string) => request<DocumentRecord>(`/api/v1/documents/${id}`),
  uploadDocument: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<DocumentRecord>('/api/v1/documents', { method: 'POST', body: form });
  },
  deleteDocument: (id: string) => request<{ deleted: boolean }>(`/api/v1/documents/${id}`, { method: 'DELETE' }),

  listVoiceNotes: () => request<VoiceNoteRecord[]>('/api/v1/voice'),
  transcribeVoice: (blob: Blob, filename: string, languageCode: LanguageCode, durationSeconds: number, title?: string) => {
    const form = new FormData();
    form.append('file', blob, filename);
    form.append('language_code', languageCode);
    form.append('duration_seconds', String(Math.max(1, Math.round(durationSeconds))));
    if (title) form.append('title', title);
    return request<VoiceNoteRecord>('/api/v1/voice/transcribe', { method: 'POST', body: form });
  },
  updateVoiceTranscript: (id: string, transcript: string) =>
    request<VoiceNoteRecord>(`/api/v1/voice/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript }),
    }),

  synthesizeAndPlay: async (text: string, languageCode: LanguageCode = 'te-IN') => {
    const res = await fetch(`${API_BASE}/api/v1/voice/synthesize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, languageCode, speaker: 'tarun_te_narration' }),
    });
    if (!res.ok) {
      throw new Error('Speech synthesis failed');
    }
    const audioBlob = await res.blob();
    const url = URL.createObjectURL(audioBlob);
    const audio = new Audio(url);
    await audio.play();
    return audio;
  },

  startWorkflow: (payload: {
    documentIds: string[];
    voiceNoteIds: string[];
    instruction: string;
    outputLanguage: LanguageCode;
  }) =>
    request<WorkflowRecord>('/api/v1/workflows', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getWorkflow: (id: string) => request<WorkflowRecord>(`/api/v1/workflows/${id}`),

  listActions: () => request<ActionItem[]>('/api/v1/actions'),
  editAction: (id: string, patch: { title?: string; description?: string; priority?: Priority }) =>
    request<ActionItem>(`/api/v1/actions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),
  approveAction: (id: string) => request<ActionItem>(`/api/v1/actions/${id}/approve`, { method: 'POST' }),
  completeAction: (id: string) => request<ActionItem>(`/api/v1/actions/${id}/complete`, { method: 'POST' }),
  dismissAction: (id: string) => request<ActionItem>(`/api/v1/actions/${id}/dismiss`, { method: 'POST' }),

  getSchedule: () => request<ActionItem[]>('/api/v1/schedule'),
  getSettings: () => request<SettingsData>('/api/v1/settings'),
  updateSettings: (patch: Partial<SettingsData>) =>
    request<SettingsData>('/api/v1/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),
};
