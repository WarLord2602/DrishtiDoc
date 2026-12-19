import mongoose, { Schema, Types, type Document } from "mongoose";

export interface IIdField {
  key: string;
  label: string;
  value: string;
}

export interface IIdDocument extends Document {
  userId: Types.ObjectId;
  originalFilename: string;
  idType: string;
  rawText: string;
  fields: IIdField[];
  createdAt: Date;
  updatedAt: Date;
}

const idFieldSchema = new Schema<IIdField>(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    value: { type: String, default: "" },
  },
  { _id: false }
);

const idDocumentSchema = new Schema<IIdDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalFilename: { type: String, required: true },
    idType: { type: String, required: true },
    rawText: { type: String, required: true },
    fields: { type: [idFieldSchema], default: [] },
  },
  { timestamps: true }
);

const IdDocument = mongoose.model<IIdDocument>("IdDocument", idDocumentSchema);
export default IdDocument;