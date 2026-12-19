import type { Request, Response } from "express";
import axios from "axios";
import FormData from "form-data";
import IdDocument, { type IIdField } from "../models/idDocumentModel.js";

interface OcrIdResponse {
  raw_text: string;
  id_type: string;
  fields: IIdField[];
}

export const uploadAndExtractId = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: "No ID file uploaded" });
      return;
    }

    const ocrUrl = process.env.OCR_SERVICE_URL || "http://localhost:8000";
    const formData = new FormData();
    formData.append("file", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const { data } = await axios.post<OcrIdResponse>(`${ocrUrl}/extract-id`, formData, {
      headers: formData.getHeaders(),
      timeout: 60000,
    });

    const idDoc = await IdDocument.create({
      userId: req.userId,
      originalFilename: req.file.originalname,
      idType: data.id_type,
      rawText: data.raw_text,
      fields: data.fields,
    });

    res.status(201).json({ success: true, idDocument: idDoc });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const detail = error.response?.data?.detail || error.message;
      res.status(error.response?.status || 502).json({
        success: false,
        message: `OCR service error: ${detail}`,
      });
      return;
    }
    console.error("Extract ID error:", error);
    res.status(500).json({ success: false, message: "Failed to process ID document" });
  }
};

export const getIds = async (req: Request, res: Response): Promise<void> => {
  try {
    const idDocuments = await IdDocument.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ success: true, idDocuments });
  } catch (error) {
    console.error("GetIds error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch saved IDs" });
  }
};

export const updateId = async (req: Request, res: Response): Promise<void> => {
  try {
    const { idType, fields } = req.body as { idType?: string; fields?: IIdField[] };

    const idDoc = await IdDocument.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        ...(idType !== undefined && { idType }),
        ...(fields !== undefined && { fields }),
      },
      { new: true }
    );

    if (!idDoc) {
      res.status(404).json({ success: false, message: "ID document not found" });
      return;
    }

    res.json({ success: true, idDocument: idDoc });
  } catch (error) {
    console.error("UpdateId error:", error);
    res.status(500).json({ success: false, message: "Failed to update ID document" });
  }
};

export const deleteId = async (req: Request, res: Response): Promise<void> => {
  try {
    const idDoc = await IdDocument.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!idDoc) {
      res.status(404).json({ success: false, message: "ID document not found" });
      return;
    }
    res.json({ success: true, message: "ID document deleted" });
  } catch (error) {
    console.error("DeleteId error:", error);
    res.status(500).json({ success: false, message: "Failed to delete ID document" });
  }
};