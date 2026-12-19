import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/multer.js";
import {
  uploadAndAutofillForm,
  getDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
} from "../controllers/documentController.js";

const documentRouter = Router();

documentRouter.use(authMiddleware);

documentRouter.post("/autofill", upload.single("file"), uploadAndAutofillForm);
documentRouter.get("/", getDocuments);
documentRouter.get("/:id", getDocumentById);
documentRouter.put("/:id", updateDocument);
documentRouter.delete("/:id", deleteDocument);

export default documentRouter;