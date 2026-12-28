export type Priority = 'high' | 'medium' | 'low';
export type ActionStatus = 'pending_approval' | 'approved' | 'in_progress' | 'completed' | 'dismissed';
export type LanguageCode = 'te-IN' | 'en-IN' | 'hi-IN';

export interface ActionEvidence {
  id: string;
  sourceType: 'document' | 'voice' | 'instruction';
  sourceId: string;
  sourceName: string;
  pageNumber?: number;
  startTimeSeconds?: number;
  endTimeSeconds?: number;
  quotedText: string;
}

export interface ActionItem {
  id: string;
  title: string;
  englishSubtitle?: string;
  description: string;
  priority: Priority;
  status: ActionStatus;
  deadline: string | null;
  deadlineLabel: string;
  deadlineSource: string | null;
  confidence: number;
  isSuggestion?: boolean;
  evidence: ActionEvidence[];
  createdAt: string;
}

export interface DocumentPage {
  pageNumber: number;
  content: string;
  highlightedQuotes?: string[];
}

export interface DocumentRecord {
  id: string;
  fileName: string;
  mimeType: string;
  fileSizeLabel: string;
  uploadedAt: string;
  status: 'uploaded' | 'parsing' | 'parsed' | 'failed';
  pageCount: number;
  summary: string;
  pages: DocumentPage[];
}

export interface VoiceNoteRecord {
  id: string;
  title: string;
  durationSeconds: number;
  durationLabel: string;
  language: LanguageCode;
  recordedAt: string;
  status: 'uploaded' | 'transcribing' | 'transcribed' | 'failed';
  transcript: string;
  waveform: number[];
}

export interface ActivityItem {
  id: string;
  type: 'action_completed' | 'document_processed' | 'voice_transcribed' | 'action_approved' | 'workflow_completed';
  title: string;
  subtitle: string;
  timeAgo: string;
}

export interface WorkflowStage {
  id: number;
  label: string;
  detail: string;
  status: 'queued' | 'running' | 'done' | 'failed';
}

export interface WorkflowRecord {
  id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  progress: number;
  currentStage: number;
  stages: WorkflowStage[];
  summary?: string | null;
  actionsCreated: number;
  errorMessage?: string | null;
  createdAt: string;
}

export interface DashboardData {
  attentionActions: ActionItem[];
  pendingCount: number;
  completedCount: number;
  upcomingCount: number;
  completionRate: number;
  recentActivities: ActivityItem[];
  weeklyBars: { day: string; value: number }[];
}

export interface SettingsData {
  preferredLanguage: LanguageCode;
  autoSpeakSummary: boolean;
  userName: string;
}
