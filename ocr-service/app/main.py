from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from app.ocr_pipeline import extract_text_from_bytes
from app.gemini_service import extract_id_details, autofill_form_from_profile
from app.schemas import IdExtractResponse, FormAutoFillResponse

app = FastAPI(title="DrishtiDoc OCR & Auto-Fill Service")

ALLOWED_TYPES = {
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "application/pdf",
}


async def _run_ocr(file: UploadFile) -> str:
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}. Upload PNG, JPG, WEBP, or PDF.",
        )

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    try:
        raw_text = extract_text_from_bytes(
            file_bytes=file_bytes,
            content_type=file.content_type or "",
            filename=file.filename or "",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OCR failed: {str(e)}")

    if not raw_text:
        raise HTTPException(status_code=422, detail="No readable text found in document.")

    return raw_text


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "ocr-service"}


@app.post("/extract-id", response_model=IdExtractResponse)
async def extract_id(file: UploadFile = File(...)):
    raw_text = await _run_ocr(file)
    try:
        result = extract_id_details(raw_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini ID extraction failed: {str(e)}")

    return IdExtractResponse(
        raw_text=raw_text,
        id_type=result.id_type,
        fields=result.fields,
    )


@app.post("/autofill-form", response_model=FormAutoFillResponse)
async def autofill_form(
    file: UploadFile = File(...),
    profile_data: str = Form(default="{}"),
):
    raw_text = await _run_ocr(file)
    try:
        result = autofill_form_from_profile(raw_text, profile_data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini form auto-fill failed: {str(e)}")

    return FormAutoFillResponse(
        raw_text=raw_text,
        form_title=result.form_title,
        summary=result.summary,
        fields=result.fields,
    )