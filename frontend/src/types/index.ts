export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
}

export interface IdField {
  key: string;
  label: string;
  value: string;
}

export interface IdDocument {
  _id: string;
  userId: string;
  originalFilename: string;
  idType: string;
  rawText: string;
  fields: IdField[];
  createdAt: string;
  updatedAt: string;
}

export interface FormField {
  key: string;
  label: string;
  value: string;
  field_type: string;
  filled_from_id: boolean;
}

export interface DocumentRecord {
  _id: string;
  userId: string;
  originalFilename: string;
  formTitle: string;
  summary: string;
  rawText: string;
  fields: FormField[];
  status: "draft" | "confirmed";
  createdAt: string;
  updatedAt: string;
}