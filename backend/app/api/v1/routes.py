import asyncio
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, BackgroundTasks, File, Form, HTTPException, Response, UploadFile

from app.schemas.pravaha import (
    ActionOut,
    ActionUpdate,
    DashboardOut,
    DocumentOut,
    SettingsOut,
    SettingsUpdate,
    SynthesizeRequest,
    VoiceNoteOut,
    VoiceTranscriptUpdate,
    WorkflowCreateRequest,
    WorkflowOut,
)
from app.services import document_parser, sarvam_client, store

router = APIRouter(prefix="/api/v1", tags=["pravaha"])


def _now_label() -> str:
    return datetime.now().strftime("Today, %I:%M %p")


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


@router.get("/dashboard", response_model=DashboardOut)
def read_dashboard() -> DashboardOut:
    return store.get_dashboard()


@router.get("/documents", response_model=List[DocumentOut])
def list_documents() -> List[DocumentOut]:
    return store.list_documents()


@router.get("/documents/{doc_id}", response_model=DocumentOut)
def get_document(doc_id: str) -> DocumentOut:
    doc = store.get_document(doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


@router.post("/documents", response_model=DocumentOut)
async def upload_document(file: UploadFile = File(...)) -> DocumentOut:
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")
    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File exceeds 15 MB limit")

    filename = file.filename or "document.pdf"
    mime_type = file.content_type or "application/pdf"
    pages, summary = document_parser.parse_document_bytes(content, filename, mime_type)

    doc_id = f"doc-{int(datetime.now().timestamp() * 1000)}"
    size_kb = max(1, round(len(content) / 1024))
    doc = DocumentOut(
        id=doc_id,
        fileName=filename,
        mimeType=mime_type,
        fileSizeLabel=f"{size_kb} KB",
        uploadedAt=_now_label(),
        status="parsed",
        pageCount=len(pages),
        summary=summary,
        pages=pages,
    )
    return store.save_document(doc)


@router.delete("/documents/{doc_id}")
def delete_document(doc_id: str) -> dict[str, bool]:
    deleted = store.delete_document(doc_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"deleted": True}


@router.get("/voice", response_model=List[VoiceNoteOut])
def list_voice_notes() -> List[VoiceNoteOut]:
    return store.list_voice_notes()


@router.post("/voice/transcribe", response_model=VoiceNoteOut)
async def transcribe_voice(
    file: UploadFile = File(...),
    language_code: str = Form("te-IN"),
    title: Optional[str] = Form(None),
    duration_seconds: int = Form(10),
) -> VoiceNoteOut:
    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Audio file is empty")

    filename = file.filename or "recording.webm"
    try:
        transcript = await asyncio.to_thread(
            sarvam_client.transcribe_audio_bytes, audio_bytes, filename, language_code
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Sarvam Saaras v4 transcription failed: {exc}") from exc

    vn_id = f"voice-{int(datetime.now().timestamp() * 1000)}"
    mins, secs = divmod(max(1, duration_seconds), 60)
    vn = VoiceNoteOut(
        id=vn_id,
        title=title or f"Voice Note ({language_code})",
        durationSeconds=max(1, duration_seconds),
        durationLabel=f"{mins}:{secs:02d}",
        language=language_code,  # type: ignore[arg-type]
        recordedAt=_now_label(),
        status="transcribed",
        transcript=transcript,
        waveform=[28, 52, 76, 44, 88, 64, 38, 82, 92, 58, 42, 74, 84, 50, 36, 68, 78, 54, 40, 62],
    )
    return store.save_voice_note(vn)


@router.patch("/voice/{vn_id}", response_model=VoiceNoteOut)
def update_voice_transcript(vn_id: str, body: VoiceTranscriptUpdate) -> VoiceNoteOut:
    updated = store.update_voice_transcript(vn_id, body.transcript)
    if not updated:
        raise HTTPException(status_code=404, detail="Voice note not found")
    return updated


@router.post("/voice/synthesize")
async def synthesize_voice(body: SynthesizeRequest) -> Response:
    try:
        audio_bytes = await asyncio.to_thread(
            sarvam_client.synthesize_telugu_speech,
            body.text,
            body.languageCode,
            body.speaker,
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Sarvam Bulbul v4 Flash synthesis failed: {exc}") from exc

    return Response(content=audio_bytes, media_type="audio/mpeg")


async def _run_workflow_pipeline(wf_id: str, req: WorkflowCreateRequest) -> None:
    wf = store.get_workflow(wf_id)
    if not wf:
        return

    def set_stage(stage_idx: int, progress: int, status: str = "running") -> None:
        wf.currentStage = stage_idx
        wf.progress = progress
        wf.status = status  # type: ignore[assignment]
        for s in wf.stages:
            if s.id < stage_idx:
                s.status = "done"
            elif s.id == stage_idx:
                s.status = "running" if status == "running" else "done"
            else:
                s.status = "queued"
        store.save_workflow(wf)

    try:
        all_docs = {d.id: d for d in store.list_documents()}
        all_voices = {v.id: v for v in store.list_voice_notes()}
        docs = [all_docs[did] for did in req.documentIds if did in all_docs]
        voices = [all_voices[vid] for vid in req.voiceNoteIds if vid in all_voices]

        set_stage(1, 15)
        await asyncio.sleep(0.25)

        set_stage(2, 30)
        await asyncio.sleep(0.25)

        set_stage(3, 45)
        await asyncio.sleep(0.2)

        set_stage(4, 65)
        summary, extracted_actions = await asyncio.to_thread(
            sarvam_client.extract_and_verify_actions,
            docs,
            voices,
            req.instruction,
            req.outputLanguage,
            _now_iso(),
        )

        set_stage(5, 85)
        await asyncio.sleep(0.2)

        set_stage(6, 95)
        store.append_actions(extracted_actions)
        store.add_activity(
            "workflow_completed",
            "Action plan generated",
            f"{len(extracted_actions)} verified action(s) extracted",
        )

        wf.summary = summary
        wf.actionsCreated = len(extracted_actions)
        wf.progress = 100
        wf.status = "completed"
        wf.currentStage = 6
        for s in wf.stages:
            s.status = "done"
        store.save_workflow(wf)
    except Exception as exc:
        wf.status = "failed"
        wf.errorMessage = str(exc)
        for s in wf.stages:
            if s.id == wf.currentStage:
                s.status = "failed"
        store.save_workflow(wf)


@router.post("/workflows", response_model=WorkflowOut)
async def start_workflow(req: WorkflowCreateRequest, background_tasks: BackgroundTasks) -> WorkflowOut:
    if not req.documentIds and not req.voiceNoteIds and not req.instruction.strip():
        raise HTTPException(status_code=400, detail="Provide at least one document, voice note, or instruction.")

    wf_id = f"wf-{int(datetime.now().timestamp() * 1000)}"
    wf = WorkflowOut(
        id=wf_id,
        status="queued",
        progress=5,
        currentStage=1,
        stages=store.default_workflow_stages(),
        createdAt=_now_iso(),
    )
    store.save_workflow(wf)
    background_tasks.add_task(_run_workflow_pipeline, wf_id, req)
    return wf


@router.get("/workflows/{wf_id}", response_model=WorkflowOut)
def get_workflow_status(wf_id: str) -> WorkflowOut:
    wf = store.get_workflow(wf_id)
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return wf


@router.get("/actions", response_model=List[ActionOut])
def list_actions() -> List[ActionOut]:
    return store.list_actions()


@router.get("/actions/{action_id}", response_model=ActionOut)
def get_action(action_id: str) -> ActionOut:
    act = store.get_action(action_id)
    if not act:
        raise HTTPException(status_code=404, detail="Action not found")
    return act


@router.patch("/actions/{action_id}", response_model=ActionOut)
def edit_action(action_id: str, body: ActionUpdate) -> ActionOut:
    updated = store.update_action(action_id, body.model_dump(exclude_none=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Action not found")
    return updated


@router.post("/actions/{action_id}/approve", response_model=ActionOut)
def approve_action(action_id: str) -> ActionOut:
    updated = store.update_action(action_id, {"status": "approved"})
    if not updated:
        raise HTTPException(status_code=404, detail="Action not found")
    store.add_activity("action_approved", "Action approved", updated.englishSubtitle or updated.title)
    return updated


@router.post("/actions/{action_id}/complete", response_model=ActionOut)
def complete_action(action_id: str) -> ActionOut:
    updated = store.update_action(action_id, {"status": "completed"})
    if not updated:
        raise HTTPException(status_code=404, detail="Action not found")
    store.add_activity("action_completed", "Action completed", updated.englishSubtitle or updated.title)
    return updated


@router.post("/actions/{action_id}/dismiss", response_model=ActionOut)
def dismiss_action(action_id: str) -> ActionOut:
    updated = store.update_action(action_id, {"status": "dismissed"})
    if not updated:
        raise HTTPException(status_code=404, detail="Action not found")
    return updated


@router.get("/schedule", response_model=List[ActionOut])
def list_schedule() -> List[ActionOut]:
    return [a for a in store.list_actions() if a.deadline is not None and a.status != "dismissed"]


@router.get("/settings", response_model=SettingsOut)
def read_settings() -> SettingsOut:
    return store.get_settings()


@router.patch("/settings", response_model=SettingsOut)
def patch_settings(body: SettingsUpdate) -> SettingsOut:
    return store.update_settings(body.model_dump(exclude_none=True))
