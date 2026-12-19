import io
import os
import fitz  # PyMuPDF
import pytesseract
from PIL import Image, ImageOps

# Set Tesseract binary path on Windows if provided in .env
tesseract_cmd = os.getenv("TESSERACT_CMD")
if tesseract_cmd:
    pytesseract.pytesseract.tesseract_cmd = tesseract_cmd


def _preprocess_image(image: Image.Image) -> Image.Image:
    """Upscale small images, convert to grayscale, and auto-contrast for sharper OCR."""
    if image.width < 1500:
        scale = 1500 / image.width
        new_size = (int(image.width * scale), int(image.height * scale))
        image = image.resize(new_size, Image.Resampling.LANCZOS)

    gray = ImageOps.grayscale(image)
    return ImageOps.autocontrast(gray)

def extract_text_from_bytes(file_bytes: bytes, content_type: str, filename: str) -> str:
    is_pdf = content_type == "application/pdf" or filename.lower().endswith(".pdf")

    if is_pdf:
        extracted_pages = []
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        for page in doc:
            # Render page at 2x zoom (~144 DPI) for sharper OCR
            pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))
            img = Image.open(io.BytesIO(pix.tobytes("png")))
            text = pytesseract.image_to_string(_preprocess_image(img))
            if text.strip():
                extracted_pages.append(text.strip())
        doc.close()
        return "\n\n".join(extracted_pages)

    # Standard image file
    img = Image.open(io.BytesIO(file_bytes))
    return pytesseract.image_to_string(_preprocess_image(img)).strip()