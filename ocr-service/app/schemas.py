from pydantic import BaseModel, Field
from typing import List


class IdField(BaseModel):
    key: str = Field(description="Machine-friendly snake_case key, e.g., full_name, dob, id_number, address")
    label: str = Field(description="Human-readable label, e.g., Full Name, Date of Birth")
    value: str = Field(description="Extracted value from the ID document")


class IdExtractionResult(BaseModel):
    id_type: str = Field(description="Type of ID document, e.g., Aadhaar Card, PAN Card, Passport, Driver's License, Student ID")
    fields: List[IdField] = Field(description="Personal identity fields extracted from the ID")


class IdExtractResponse(BaseModel):
    raw_text: str
    id_type: str
    fields: List[IdField]


class AutoFilledField(BaseModel):
    key: str = Field(description="Machine-friendly snake_case field name, e.g., applicant_name")
    label: str = Field(description="Human-readable label as it appears on the form")
    value: str = Field(description="Auto-filled value from the user's ID profile, or empty string if not available in profile")
    field_type: str = Field(description="HTML input type: text, email, date, number, tel, or textarea")
    filled_from_id: bool = Field(description="True if value was populated from the user's saved ID profile, False if left blank")


class FormAutoFillResult(BaseModel):
    form_title: str = Field(description="Title or type of the uploaded form, e.g., Bank Account Opening Form, Hostel Application")
    summary: str = Field(description="Brief 1-2 sentence summary of what this form is for")
    fields: List[AutoFilledField] = Field(description="All fields required by the form, pre-filled using the user's ID data wherever possible")


class FormAutoFillResponse(BaseModel):
    raw_text: str
    form_title: str
    summary: str
    fields: List[AutoFilledField]