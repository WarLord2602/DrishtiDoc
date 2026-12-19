import type { Request, Response } from "express";
import axios from "axios";
import FormData from "form-data";
import DocumentRecord, { type IFormField } from "../models/documentModel.js";
import IdDocument from "../models/idDocumentModel.js";

interface OcrAutofillResponse {
  raw_text: string;
  form_title: string;
  summary: string;
  fields: IFormField[];
}

export const uploadAndAutofillForm = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: "No form file uploaded" });
      return;
    }

    // Gather all saved IDs for this user to build their profile payload
    const savedIds = await IdDocument.find({ userId: req.userId }).lean();
    const profilePayload = savedIds.map((idDoc) => ({
      id_type: idDoc.idType,
      fields: idDoc.fields.reduce<Record<string, string>>((acc, field) => {
        acc[field.label] = field.value;
        return acc;
      }, {}),
    }));

    const ocrUrl = process.env.OCR_SERVICE_URL || "http://localhost:8000";
    const formData = new FormData();
    formData.append("file", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });
    formData.append("profile_data", JSON.stringify(profilePayload));

    const { data } = await axios.post<OcrAutofillResponse>(`${ocrUrl}/autofill-form`, formData, {
      headers: formData.getHeaders(),
      timeout: 60000,
    });

    const doc = await DocumentRecord.create({
      userId: req.userId,
      originalFilename: req.file.originalname,
      formTitle: data.form_title,
      summary: data.summary,
      rawText: data.raw_text,
      fields: data.fields,
      status: "draft",
    });

    res.status(201).json({ success: true, document: doc });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const detail = error.response?.data?.detail || error.message;
      res.status(error.response?.status || 502).json({
        success: false,
        message: `OCR service error: ${detail}`,
      });
      return;
    }
    console.error("Autofill form error:", error);
    res.status(500).json({ success: false, message: "Failed to auto-fill form" });
  }
};

export const getDocuments = async (req: Request, res: Response): Promise<void> => {
  try {
    const documents = await DocumentRecord.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ success: true, documents });
  } catch (error) {
    console.error("GetDocuments error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch forms" });
  }
};

export const getDocumentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const doc = await DocumentRecord.findOne({ _id: req.params.id, userId: req.userId });
    if (!doc) {
      res.status(404).json({ success: false, message: "Form not found" });
      return;
    }
    res.json({ success: true, document: doc });
  } catch (error) {
    console.error("GetDocumentById error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch form" });
  }
};

export const updateDocument = async (req: Request, res: Response): Promise<void> => {
  try {
    const { formTitle, summary, fields, status } = req.body as {
      formTitle?: string;
      summary?: string;
      fields?: IFormField[];
      status?: "draft" | "confirmed";
    };

    const doc = await DocumentRecord.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        ...(formTitle !== undefined && { formTitle }),
        ...(summary !== undefined && { summary }),
        ...(fields !== undefined && { fields }),
        ...(status !== undefined && { status }),
      },
      { new: true }
    );

    if (!doc) {
      res.status(404).json({ success: false, message: "Form not found" });
      return;
    }

    res.json({ success: true, document: doc });
  } catch (error) {
    console.error("UpdateDocument error:", error);
    res.status(500).json({ success: false, message: "Failed to update form" });
  }
};

export const deleteDocument = async (req: Request, res: Response): Promise<void> => {
  try {
    const doc = await DocumentRecord.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!doc) {
      res.status(404).json({ success: false, message: "Form not found" });
      return;
    }
    res.json({ success: true, message: "Form deleted" });
  } catch (error) {
    console.error("DeleteDocument error:", error);
    res.status(500).json({ success: false, message: "Failed to delete form" });
  }
};