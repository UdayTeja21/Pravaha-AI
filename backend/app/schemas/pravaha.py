from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator

PriorityType = Literal["high", "medium", "low"]
ActionStatusType = Literal["pending_approval", "approved", "in_progress", "completed", "dismissed"]
LanguageCodeType = Literal["te-IN", "en-IN", "hi-IN"]


class ActionEvidenceOut(BaseModel):
    id: str
    sourceType: Literal["document", "voice", "instruction"]
    sourceId: str
    sourceName: str
    pageNumber: Optional[int] = None
    startTimeSeconds: Optional[float] = None
    endTimeSeconds: Optional[float] = None
    quotedText: str


class ActionOut(BaseModel):
    id: str
    title: str
    englishSubtitle: Optional[str] = None
    description: str
    priority: PriorityType = "medium"
    status: ActionStatusType = "pending_approval"
    deadline: Optional[str] = None
    deadlineLabel: str = "Deadline not found"
    deadlineSource: Optional[str] = None
    confidence: float = Field(default=0.9, ge=0.0, le=1.0)
    isSuggestion: bool = False
    evidence: List[ActionEvidenceOut] = Field(default_factory=list)
    createdAt: str


class ActionUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[PriorityType] = None
    deadlineLabel: Optional[str] = None


class DocumentPageOut(BaseModel):
    pageNumber: int
    content: str
    highlightedQuotes: List[str] = Field(default_factory=list)


class DocumentOut(BaseModel):
    id: str
    fileName: str
    mimeType: str
    fileSizeLabel: str
    uploadedAt: str
    status: Literal["uploaded", "parsing", "parsed", "failed"] = "parsed"
    pageCount: int
    summary: str
    pages: List[DocumentPageOut] = Field(default_factory=list)


class VoiceNoteOut(BaseModel):
    id: str
    title: str
    durationSeconds: int
    durationLabel: str
    language: LanguageCodeType = "te-IN"
    recordedAt: str
    status: Literal["uploaded", "transcribing", "transcribed", "failed"] = "transcribed"
    transcript: str
    waveform: List[int] = Field(default_factory=list)


class VoiceTranscriptUpdate(BaseModel):
    transcript: str


class ActivityOut(BaseModel):
    id: str
    type: Literal["action_completed", "document_processed", "voice_transcribed", "action_approved", "workflow_completed"]
    title: str
    subtitle: str
    timeAgo: str


class WorkflowStageOut(BaseModel):
    id: int
    label: str
    detail: str
    status: Literal["queued", "running", "done", "failed"]


class WorkflowOut(BaseModel):
    id: str
    status: Literal["queued", "running", "completed", "failed"]
    progress: int
    currentStage: int
    stages: List[WorkflowStageOut]
    summary: Optional[str] = None
    actionsCreated: int = 0
    errorMessage: Optional[str] = None
    createdAt: str


class WorkflowCreateRequest(BaseModel):
    documentIds: List[str] = Field(default_factory=list)
    voiceNoteIds: List[str] = Field(default_factory=list)
    instruction: str = ""
    outputLanguage: LanguageCodeType = "te-IN"


class SynthesizeRequest(BaseModel):
    text: str
    languageCode: LanguageCodeType = "te-IN"
    speaker: str = "tarun_te_narration"


class SettingsOut(BaseModel):
    preferredLanguage: LanguageCodeType = "te-IN"
    autoSpeakSummary: bool = True
    userName: str = "Uday Teja"


class SettingsUpdate(BaseModel):
    preferredLanguage: Optional[LanguageCodeType] = None
    autoSpeakSummary: Optional[bool] = None
    userName: Optional[str] = None


class DashboardOut(BaseModel):
    attentionActions: List[ActionOut]
    pendingCount: int
    completedCount: int
    upcomingCount: int
    completionRate: int
    recentActivities: List[ActivityOut]
    weeklyBars: List[dict]


# Strict Sarvam-105B JSON output schema
class SarvamEvidenceItem(BaseModel):
    source_type: Literal["document", "voice", "instruction"] = "document"
    source_id: str = ""
    page_number: Optional[int] = None
    quoted_text: str = ""

    @field_validator("source_type", mode="before")
    @classmethod
    def normalize_source_type(cls, v: str) -> str:
        s = str(v).lower().strip()
        if "voice" in s or "audio" in s:
            return "voice"
        if "instruct" in s or "user" in s:
            return "instruction"
        return "document"


class SarvamActionItem(BaseModel):
    title: str
    english_subtitle: Optional[str] = None
    description: str = ""
    priority: PriorityType = "medium"
    deadline: Optional[str] = None
    deadline_source: Optional[str] = None
    confidence: float = Field(default=0.9, ge=0.0, le=1.0)
    is_suggestion: bool = False
    evidence: List[SarvamEvidenceItem] = Field(default_factory=list)

    @field_validator("priority", mode="before")
    @classmethod
    def normalize_priority(cls, v: str) -> str:
        s = str(v).lower().strip()
        return s if s in ("high", "medium", "low") else "medium"


class SarvamReasoningOutput(BaseModel):
    summary: str
    language: str = "te-IN"
    actions: List[SarvamActionItem] = Field(default_factory=list)
    uncertainties: List[str] = Field(default_factory=list)
