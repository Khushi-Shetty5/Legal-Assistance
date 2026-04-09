from __future__ import annotations

import io
import mimetypes
import re
from dataclasses import dataclass


@dataclass
class ExtractedDoc:
    text: str
    pages: list[str]
    doc_type_guess: str


def _clean_text(text: str) -> str:
    """Normalize noisy OCR/extracted text while preserving paragraph structure."""
    if not text:
        return ""

    # Remove invisible/control noise often introduced by OCR and copy pipelines.
    text = text.replace("\ufeff", "").replace("\u200b", "").replace("\xa0", " ")
    text = text.replace("\r\n", "\n").replace("\r", "\n")

    # Join line-break hyphenation: "micro-\norganism" -> "microorganism"
    text = re.sub(r"([A-Za-z])-\n([A-Za-z])", r"\1\2", text)

    # Normalize whitespace while preserving line structure.
    text = re.sub(r"[ \t]+", " ", text)
    text = "\n".join(line.strip() for line in text.split("\n"))
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _split_pages(text: str, max_chars: int = 1800) -> list[str]:
    # Very simple pager for non-PDF sources; keeps viewer/risky-pages functional.
    if not text:
        return []
    pages: list[str] = []
    buf: list[str] = []
    n = 0
    for para in text.splitlines():
        if not para.strip():
            continue
        if n + len(para) + 1 > max_chars and buf:
            pages.append("\n".join(buf))
            buf = []
            n = 0
        buf.append(para)
        n += len(para) + 1
    if buf:
        pages.append("\n".join(buf))
    return pages


async def extract_text(filename: str, content: bytes) -> ExtractedDoc:
    ext = (filename.rsplit(".", 1)[-1].lower() if "." in filename else "")
    mime = mimetypes.guess_type(filename)[0] or ""

    if ext in {"pdf"} or mime == "application/pdf":
        try:
            from pypdf import PdfReader  # type: ignore

            pages: list[str] = []
            reader = PdfReader(io.BytesIO(content))
            for p in reader.pages:
                pages.append(_clean_text((p.extract_text() or "").strip()))
            text = _clean_text("\n\n".join(pages).strip())
            if not text:
                # Text-based extraction can fail for scanned/image PDFs.
                return ExtractedDoc(
                    text="",
                    pages=[],
                    doc_type_guess="PDF Document (no extractable text)",
                )
            return ExtractedDoc(text=text, pages=pages, doc_type_guess="PDF Document")
        except Exception:
            # Do not decode PDF bytes as plain text; keep response clean.
            return ExtractedDoc(
                text="",
                pages=[],
                doc_type_guess="PDF Document (parse failed)",
            )

    if ext in {"docx"} or mime in {
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    }:
        try:
            import docx  # type: ignore

            doc = docx.Document(io.BytesIO(content))
            text = _clean_text("\n".join([p.text for p in doc.paragraphs]).strip())
            return ExtractedDoc(text=text, pages=_split_pages(text), doc_type_guess="DOCX Document")
        except Exception:
            pass

    if ext in {"png", "jpg", "jpeg", "webp"} or mime.startswith("image/"):
        try:
            from PIL import Image  # type: ignore
            import pytesseract  # type: ignore

            img = Image.open(io.BytesIO(content))
            text = _clean_text((pytesseract.image_to_string(img) or "").strip())
            return ExtractedDoc(text=text, pages=_split_pages(text), doc_type_guess="Image (OCR)")
        except Exception:
            # OCR deps missing; keep usable response.
            return ExtractedDoc(
                text="",
                pages=[],
                doc_type_guess="Image (OCR unavailable)",
            )

    # Plaintext fallback
    try:
        text = _clean_text(content.decode("utf-8", errors="ignore").strip())
    except Exception:
        text = ""
    return ExtractedDoc(text=text, pages=_split_pages(text), doc_type_guess="Document")

