import json
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from app.core.config import settings
from app.schemas.pravaha import (
    ActionEvidenceOut,
    ActionOut,
    ActivityOut,
    DashboardOut,
    DocumentOut,
    DocumentPageOut,
    SettingsOut,
    VoiceNoteOut,
    WorkflowOut,
    WorkflowStageOut,
)

DB_PATH = settings.data_dir / "pravaha_db.json"
_LOCK = threading.Lock()


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _seed_data() -> Dict[str, Any]:
    now = _now_iso()
    docs = [
        DocumentOut(
            id="doc-school-circular-01",
            fileName="School_Circular_Term2.pdf",
            mimeType="application/pdf",
            fileSizeLabel="428 KB",
            uploadedAt="Today, 10:14 AM",
            status="parsed",
            pageCount=2,
            summary="Term 2 Parent-Teacher Meeting notice, science exhibition consent form, and uniform guidelines.",
            pages=[
                DocumentPageOut(
                    pageNumber=1,
                    content=(
                        "OAKRIDGE VALLEY HIGH SCHOOL — TERM 2 CIRCULAR\n\n"
                        "Dear Parents,\n"
                        "The Term-2 Parent-Teacher Meeting (PTM) will be held today from 4:00 PM to 6:00 PM in Room 204. "
                        "Attendance of at least one parent is mandatory to review mid-term progress reports.\n\n"
                        "Please bring the student ID card at the reception desk."
                    ),
                    highlightedQuotes=[
                        "Parent-Teacher Meeting (PTM) will be held today from 4:00 PM to 6:00 PM in Room 204"
                    ],
                ),
                DocumentPageOut(
                    pageNumber=2,
                    content=(
                        "SCIENCE EXHIBITION CONSENT & UNIFORM NOTE\n\n"
                        "Students participating in the District Science Fair must submit the signed permission form "
                        "to the class teacher by tomorrow morning.\n\n"
                        "Note: Dates for the annual sports day uniform distribution have not been finalized yet and "
                        "will be communicated in a separate circular."
                    ),
                    highlightedQuotes=[
                        "submit the signed permission form to the class teacher by tomorrow morning"
                    ],
                ),
            ],
        ).model_dump()
    ]

    voices = [
        VoiceNoteOut(
            id="voice-telugu-01",
            title="School Circular Telugu Voice Note",
            durationSeconds=18,
            durationLabel="0:18",
            language="te-IN",
            recordedAt="Today, 10:16 AM",
            status="transcribed",
            transcript="ఈ సర్క్యులర్‌లో ముఖ్యమైన తేదీలు ఏమిటి? అలాగే క్లాస్ టీచర్‌కు డిసెంబర్ 31లోపు మెసేజ్ పంపాలని గుర్తుపెట్టుకోండి.",
            waveform=[22, 48, 74, 58, 90, 62, 35, 82, 95, 68, 44, 78, 86, 52, 38, 70, 88, 60, 40, 64],
        ).model_dump()
    ]

    actions = [
        ActionOut(
            id="act-seed-01",
            title="పేరెంట్స్ మీటింగ్‌కు హాజరు కావాలి",
            englishSubtitle="Attend Parent-Teacher Meeting (Room 204)",
            description="Term-2 PTM scheduled between 4:00 PM and 6:00 PM. Carry student ID card.",
            priority="high",
            status="pending_approval",
            deadline="Today, 4:00 PM",
            deadlineLabel="Today",
            deadlineSource="School_Circular_Term2.pdf • Page 1",
            confidence=0.97,
            evidence=[
                ActionEvidenceOut(
                    id="ev-seed-01",
                    sourceType="document",
                    sourceId="doc-school-circular-01",
                    sourceName="School Circular",
                    pageNumber=1,
                    quotedText="Parent-Teacher Meeting (PTM) will be held today from 4:00 PM to 6:00 PM in Room 204.",
                )
            ],
            createdAt=now,
        ).model_dump(),
        ActionOut(
            id="act-seed-02",
            title="అనుమతి పత్రంపై సంతకం చేయాలి",
            englishSubtitle="Sign & submit Science Exhibition permission form",
            description="Submit the signed District Science Fair permission form to the class teacher.",
            priority="high",
            status="pending_approval",
            deadline="Tomorrow morning",
            deadlineLabel="Tomorrow",
            deadlineSource="School_Circular_Term2.pdf • Page 2",
            confidence=0.95,
            evidence=[
                ActionEvidenceOut(
                    id="ev-seed-02",
                    sourceType="document",
                    sourceId="doc-school-circular-01",
                    sourceName="School Circular",
                    pageNumber=2,
                    quotedText="submit the signed permission form to the class teacher by tomorrow morning.",
                )
            ],
            createdAt=now,
        ).model_dump(),
        ActionOut(
            id="act-seed-03",
            title="క్లాస్ టీచర్‌కు మెసేజ్ పంపాలి",
            englishSubtitle="Send message to Class Teacher",
            description="Follow up with the class teacher regarding the circular as requested in your Telugu voice note.",
            priority="medium",
            status="pending_approval",
            deadline="Dec 31",
            deadlineLabel="Dec 31",
            deadlineSource="Voice Note • 0:08–0:16",
            confidence=0.92,
            evidence=[
                ActionEvidenceOut(
                    id="ev-seed-03",
                    sourceType="voice",
                    sourceId="voice-telugu-01",
                    sourceName="Your Instruction",
                    startTimeSeconds=8,
                    endTimeSeconds=16,
                    quotedText="క్లాస్ టీచర్‌కు డిసెంబర్ 31లోపు మెసేజ్ పంపాలని గుర్తుపెట్టుకోండి.",
                )
            ],
            createdAt=now,
        ).model_dump(),
        ActionOut(
            id="act-seed-04",
            title="వార్షిక క్రీడా దినోత్సవ యూనిఫాం వివరాలు తనిఖీ చేయండి",
            englishSubtitle="Check Annual Sports Day uniform distribution update",
            description="Circular states dates are not finalized yet. Follow up once the next circular arrives.",
            priority="low",
            status="completed",
            deadline=None,
            deadlineLabel="Deadline not found",
            deadlineSource=None,
            confidence=0.88,
            isSuggestion=True,
            evidence=[
                ActionEvidenceOut(
                    id="ev-seed-04",
                    sourceType="document",
                    sourceId="doc-school-circular-01",
                    sourceName="School Circular",
                    pageNumber=2,
                    quotedText="Dates for the annual sports day uniform distribution have not been finalized yet",
                )
            ],
            createdAt=now,
        ).model_dump(),
    ]

    activities = [
        ActivityOut(
            id="actv-1",
            type="action_completed",
            title="Action completed",
            subtitle="Sports Day Uniform Follow-up",
            timeAgo="2m ago",
        ).model_dump(),
        ActivityOut(
            id="actv-2",
            type="document_processed",
            title="Document processed",
            subtitle="School_Circular_Term2.pdf",
            timeAgo="5m ago",
        ).model_dump(),
        ActivityOut(
            id="actv-3",
            type="voice_transcribed",
            title="Voice note transcribed",
            subtitle="School Circular Telugu Voice Note",
            timeAgo="8m ago",
        ).model_dump(),
    ]

    return {
        "documents": docs,
        "voice_notes": voices,
        "actions": actions,
        "workflows": [],
        "activities": activities,
        "settings": SettingsOut().model_dump(),
    }


def _read_db() -> Dict[str, Any]:
    if not DB_PATH.exists():
        data = _seed_data()
        DB_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        return data
    return json.loads(DB_PATH.read_text(encoding="utf-8"))


def _write_db(data: Dict[str, Any]) -> None:
    DB_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def add_activity(act_type: str, title: str, subtitle: str) -> None:
    with _LOCK:
        db = _read_db()
        item = ActivityOut(
            id=f"actv-{int(datetime.now().timestamp() * 1000)}",
            type=act_type,  # type: ignore[arg-type]
            title=title,
            subtitle=subtitle,
            timeAgo="Just now",
        ).model_dump()
        db["activities"] = [item] + db["activities"][:14]
        _write_db(db)


def list_documents() -> List[DocumentOut]:
    with _LOCK:
        return [DocumentOut.model_validate(d) for d in _read_db()["documents"]]


def get_document(doc_id: str) -> Optional[DocumentOut]:
    with _LOCK:
        for d in _read_db()["documents"]:
            if d["id"] == doc_id:
                return DocumentOut.model_validate(d)
    return None


def save_document(doc: DocumentOut) -> DocumentOut:
    with _LOCK:
        db = _read_db()
        db["documents"] = [doc.model_dump()] + [d for d in db["documents"] if d["id"] != doc.id]
        _write_db(db)
    add_activity("document_processed", "Document processed", doc.fileName)
    return doc


def delete_document(doc_id: str) -> bool:
    with _LOCK:
        db = _read_db()
        before = len(db["documents"])
        db["documents"] = [d for d in db["documents"] if d["id"] != doc_id]
        _write_db(db)
        return len(db["documents"]) < before


def list_voice_notes() -> List[VoiceNoteOut]:
    with _LOCK:
        return [VoiceNoteOut.model_validate(v) for v in _read_db()["voice_notes"]]


def save_voice_note(vn: VoiceNoteOut) -> VoiceNoteOut:
    with _LOCK:
        db = _read_db()
        db["voice_notes"] = [vn.model_dump()] + [v for v in db["voice_notes"] if v["id"] != vn.id]
        _write_db(db)
    add_activity("voice_transcribed", "Voice note transcribed", vn.title)
    return vn


def update_voice_transcript(vn_id: str, transcript: str) -> Optional[VoiceNoteOut]:
    with _LOCK:
        db = _read_db()
        for v in db["voice_notes"]:
            if v["id"] == vn_id:
                v["transcript"] = transcript
                _write_db(db)
                return VoiceNoteOut.model_validate(v)
    return None


def list_actions() -> List[ActionOut]:
    with _LOCK:
        return [ActionOut.model_validate(a) for a in _read_db()["actions"]]


def get_action(action_id: str) -> Optional[ActionOut]:
    with _LOCK:
        for a in _read_db()["actions"]:
            if a["id"] == action_id:
                return ActionOut.model_validate(a)
    return None


def append_actions(new_actions: List[ActionOut]) -> None:
    with _LOCK:
        db = _read_db()
        db["actions"] = [a.model_dump() for a in new_actions] + db["actions"]
        _write_db(db)


def update_action(action_id: str, patch: Dict[str, Any]) -> Optional[ActionOut]:
    with _LOCK:
        db = _read_db()
        for a in db["actions"]:
            if a["id"] == action_id:
                for k, v in patch.items():
                    if v is not None:
                        a[k] = v
                _write_db(db)
                return ActionOut.model_validate(a)
    return None


def save_workflow(wf: WorkflowOut) -> WorkflowOut:
    with _LOCK:
        db = _read_db()
        existing = [w for w in db["workflows"] if w["id"] != wf.id]
        db["workflows"] = [wf.model_dump()] + existing[:20]
        _write_db(db)
    return wf


def get_workflow(wf_id: str) -> Optional[WorkflowOut]:
    with _LOCK:
        for w in _read_db()["workflows"]:
            if w["id"] == wf_id:
                return WorkflowOut.model_validate(w)
    return None


def default_workflow_stages() -> List[WorkflowStageOut]:
    return [
        WorkflowStageOut(id=1, label="Reading document", detail="Loading parsed document pages", status="queued"),
        WorkflowStageOut(id=2, label="Transcribing voice", detail="Checking Telugu voice transcript", status="queued"),
        WorkflowStageOut(id=3, label="Connecting context", detail="Aligning document, voice, and instruction", status="queued"),
        WorkflowStageOut(id=4, label="Extracting actions", detail="Calling Sarvam-105B structured reasoning", status="queued"),
        WorkflowStageOut(id=5, label="Validating evidence", detail="Verifying quotes, pages, and deadlines", status="queued"),
        WorkflowStageOut(id=6, label="Preparing action plan", detail="Saving verified actions for approval", status="queued"),
    ]


def get_settings() -> SettingsOut:
    with _LOCK:
        return SettingsOut.model_validate(_read_db()["settings"])


def update_settings(patch: Dict[str, Any]) -> SettingsOut:
    with _LOCK:
        db = _read_db()
        for k, v in patch.items():
            if v is not None:
                db["settings"][k] = v
        _write_db(db)
        return SettingsOut.model_validate(db["settings"])


def get_dashboard() -> DashboardOut:
    with _LOCK:
        db = _read_db()
        actions = [ActionOut.model_validate(a) for a in db["actions"]]
        activities = [ActivityOut.model_validate(act) for act in db["activities"][:4]]

    pending = [a for a in actions if a.status == "pending_approval"]
    completed = [a for a in actions if a.status == "completed"]
    upcoming = [a for a in actions if a.status in ("pending_approval", "approved") and a.deadline is not None]
    active_total = len([a for a in actions if a.status != "dismissed"])
    completion_rate = round((len(completed) / active_total) * 100) if active_total > 0 else 0

    attention = [a for a in actions if a.status in ("pending_approval", "approved")][:3]
    weekly_bars = [
        {"day": "Mon", "value": 42},
        {"day": "Tue", "value": 65},
        {"day": "Wed", "value": 52},
        {"day": "Thu", "value": 78},
        {"day": "Fri", "value": 88},
        {"day": "Sat", "value": 60},
        {"day": "Sun", "value": max(25, min(100, completion_rate + 15))},
    ]

    return DashboardOut(
        attentionActions=attention,
        pendingCount=len(pending),
        completedCount=len(completed),
        upcomingCount=len(upcoming),
        completionRate=completion_rate,
        recentActivities=activities,
        weeklyBars=weekly_bars,
    )
