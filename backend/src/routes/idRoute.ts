import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/multer.js";
import {
  uploadAndExtractId,
  getIds,
  updateId,
  deleteId,
} from "../controllers/idController.js";

const idRouter = Router();

idRouter.use(authMiddleware);

idRouter.post("/extract", upload.single("file"), uploadAndExtractId);
idRouter.get("/", getIds);
idRouter.put("/:id", updateId);
idRouter.delete("/:id", deleteId);

export default idRouter;