import os
import time
from typing import Type, TypeVar
from pydantic import BaseModel
from google import genai
from google.genai import types
from google.genai.errors import ServerError
from app.schemas import IdExtractionResult, FormAutoFillResult

T = TypeVar("T", bound=BaseModel)

FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-4-hydrogen",
    "gemini-3.6-flash",
]


def _generate_structured(prompt: str, response_schema: Type[T]) -> T:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in environment variables.")

    primary_model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    models_to_try = [primary_model] + [m for m in FALLBACK_MODELS if m != primary_model]

    client = genai.Client(api_key=api_key)
    last_error = None

    for model_name in models_to_try:
        for attempt in range(2):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=response_schema,
                        temperature=0.1,
                    ),
                )
                return response_schema.model_validate_json(response.text)
            except ServerError as e:
                last_error = e
                if attempt == 0:
                    time.sleep(2)

    raise RuntimeError(f"All Gemini models unavailable: {last_error}")


def extract_id_details(raw_text: str) -> IdExtractionResult:
    prompt = (
        "You are an identity document parser for DrishtiDoc. "
        "Analyze the OCR-extracted text from a user's ID card or official document. "
        "Fix obvious OCR typos, identify the ID type, and extract all useful personal details "
        "(such as full name, father's/mother's name, date of birth, gender, ID number, address, "
        "issue/expiry date, phone number, email, institution, etc.).\n\n"
        f"ID OCR TEXT:\n{raw_text}"
    )
    return _generate_structured(prompt, IdExtractionResult)


def autofill_form_from_profile(form_raw_text: str, profile_json: str) -> FormAutoFillResult:
    prompt = (
        "You are DrishtiDoc, a precision form-filling assistant. "
        "Below is the OCR text of a BLANK FORM the user needs to fill out, followed by the user's SAVED ID PROFILE DATA.\n\n"
        "STRICT RULES:\n"
        "1. EXHAUSTIVE EXTRACTION: You MUST include EVERY SINGLE input field, checkbox/radio group, and text area printed on the form "
        "(e.g., Place of Birth, Nationality, Religion, Residence Status, Marital Status, National ID No, TIN No, City, State, Zip Code, Country, "
        "Service Name, Payment Detail, Comments, etc.). Do NOT skip, merge, or summarize fields.\n"
        "2. DECOMPOSE COMPOUND VALUES: If the form has separate fields for Address, City, State, Zip/PIN Code, and Country, "
        "parse the user's combined address from their ID and fill EACH field separately "
        "(e.g., '12, Park Street, Kolkata, West Bengal - 700016' -> Address: '12, Park Street', City: 'Kolkata', State: 'West Bengal', Zip Code: '700016', Country: 'India'). "
        "Similarly, split Full Name into First/Middle/Last Name if the form asks separately.\n"
        "3. SEMANTIC ID MAPPING: Map government ID numbers logically—for example, map an Aadhaar Number or Passport Number to 'National ID No' or 'ID Number', "
        "and a PAN Number to 'TIN No' or 'Tax ID' if present in the profile.\n"
        "4. UNMATCHED FIELDS: For any form field that cannot be reliably filled from the user's saved ID data, "
        "you MUST still include the field with value set to \"\" and filled_from_id set to false. Never invent or guess missing personal data (like Marital Status or Religion) unless explicitly present in the ID profile.\n"
        "5. DATE FORMAT: Whenever field_type is \"date\" and you have a date value, convert it strictly to YYYY-MM-DD (e.g., 25-08-1990 -> 1990-08-25).\n\n"
        f"USER SAVED ID PROFILE DATA:\n{profile_json}\n\n"
        f"BLANK FORM OCR TEXT:\n{form_raw_text}"
    )
    return _generate_structured(prompt, FormAutoFillResult)