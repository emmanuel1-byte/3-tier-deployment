import { Router } from "express";
import { uploadFiles, getItemFiles, deleteFile } from "../controllers/filesController";
import { upload } from "../middleware/upload";

const router = Router({ mergeParams: true });

router.get("/", getItemFiles);
router.post("/", upload.array("files", 10), uploadFiles);
router.delete("/:fileId", deleteFile);

export default router;
