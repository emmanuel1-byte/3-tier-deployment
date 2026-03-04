import { Request, Response, NextFunction } from "express";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import db from "../config/database";
import s3Client, { S3_BUCKET } from "../config/s3";
import { AppError } from "../middleware/errorHandler";
import logger from "../config/logger";

interface MulterS3File extends Express.Multer.File {
  key: string;
  location: string;
}

export const uploadFiles = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const item = await db("items").where({ id: req.params.id }).first();
    if (!item) throw new AppError("Item not found", 404);

    const files = req.files as MulterS3File[];
    if (!files || files.length === 0) {
      throw new AppError("No files uploaded", 400);
    }

    const fileRecords = files.map((file) => ({
      item_id: req.params.id,
      original_name: file.originalname,
      key: file.key,
      url: file.location,
      mime_type: file.mimetype,
      size: file.size,
    }));

    const inserted = await db("files").insert(fileRecords).returning("*");

    res.status(201).json({ success: true, data: inserted });
  } catch (error) {
    next(error);
  }
};

export const getItemFiles = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const item = await db("items").where({ id: req.params.id }).first();
    if (!item) throw new AppError("Item not found", 404);

    const files = await db("files")
      .where({ item_id: req.params.id })
      .orderBy("created_at", "desc");

    res.json({ success: true, data: files });
  } catch (error) {
    next(error);
  }
};

export const deleteFile = async (
  req: Request<{ id: string; fileId: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const file = await db("files")
      .where({ id: req.params.fileId, item_id: req.params.id })
      .first();

    if (!file) throw new AppError("File not found", 404);

    try {
      await s3Client.send(
        new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: file.key })
      );
    } catch (s3Error) {
      logger.error("Failed to delete file from S3", { key: file.key, error: s3Error });
    }

    await db("files").where({ id: req.params.fileId }).del();

    res.json({ success: true, message: "File deleted successfully" });
  } catch (error) {
    next(error);
  }
};
