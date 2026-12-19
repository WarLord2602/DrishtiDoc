import mongoose, { Schema, Types, type Document } from "mongoose";

export interface IFormField {
  key: string;
  label: string;
  value: string;
  field_type: string;
  filled_from_id: boolean;
}

export interface IDocumentRecord extends Document {
  userId: Types.ObjectId;
  originalFilename: string;
  formTitle: string;
  summary: string;
  rawText: string;
  fields: IFormField[];
  status: "draft" | "confirmed";
  createdAt: Date;
  updatedAt: Date;
}

const formFieldSchema = new Schema<IFormField>(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    value: { type: String, default: "" },
    field_type: { type: String, default: "text" },
    filled_from_id: { type: Boolean, default: false },
  },
  { _id: false }
);

const documentSchema = new Schema<IDocumentRecord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalFilename: { type: String, required: true },
    formTitle: { type: String, required: true },
    summary: { type: String, required: true },
    rawText: { type: String, required: true },
    fields: { type: [formFieldSchema], default: [] },
    status: { type: String, enum: ["draft", "confirmed"], default: "draft" },
  },
  { timestamps: true }
);

const DocumentRecord = mongoose.model<IDocumentRecord>("DocumentRecord", documentSchema);
export default DocumentRecord;