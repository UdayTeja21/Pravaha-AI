import io
from typing import List
from pypdf import PdfReader
from app.schemas.pravaha import DocumentPageOut


def parse_document_bytes(file_bytes: bytes, filename: str, mime_type: str) -> tuple[List[DocumentPageOut], str]:
    """Extract page-level text from PDF or text files."""
    lower = filename.lower()
    if lower.endswith(".pdf") or mime_type == "application/pdf":
        reader = PdfReader(io.BytesIO(file_bytes))
        pages: List[DocumentPageOut] = []
        for idx, page in enumerate(reader.pages, start=1):
            text = (page.extract_text() or "").strip()
            if not text:
                text = f"[Page {idx}: No selectable text found in PDF. Upload a text-based PDF or add a voice/text note.]"
            pages.append(DocumentPageOut(pageNumber=idx, content=text, highlightedQuotes=[]))
        if not pages:
            pages.append(DocumentPageOut(pageNumber=1, content="[Empty PDF]", highlightedQuotes=[]))
        first_line = pages[0].content.splitlines()[0][:140] if pages[0].content else filename
        summary = f"Parsed {len(pages)} page(s) from {filename}. Preview: {first_line}"
        return pages, summary

    if mime_type.startswith("text/") or lower.endswith((".txt", ".md", ".csv")):
        text = file_bytes.decode("utf-8", errors="replace").strip()
        pages = [DocumentPageOut(pageNumber=1, content=text or "[Empty text file]", highlightedQuotes=[])]
        summary = f"Parsed text document {filename} ({len(text)} chars)."
        return pages, summary

    # Image upload fallback metadata (no hallucinated OCR text)
    pages = [
        DocumentPageOut(
            pageNumber=1,
            content=f"[Image uploaded: {filename} ({mime_type}). Add a voice note or text instruction describing key details if needed.]",
            highlightedQuotes=[],
        )
    ]
    summary = f"Image document {filename} uploaded and ready for workflow context."
    return pages, summary
