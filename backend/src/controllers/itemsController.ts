import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import db from "../config/database";
import { AppError } from "../middleware/errorHandler";

interface QueryParams {
  page?: string;
  limit?: string;
  search?: string;
  status?: string;
  category?: string;
  sortBy?: string;
  sortOrder?: string;
}

export const getItems = async (
  req: Request<{}, {}, {}, QueryParams>,
  res: Response,
  next: NextFunction
) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || "10")));
    const offset = (page - 1) * limit;
    const { search, status, category, sortBy = "created_at", sortOrder = "desc" } = req.query;

    const allowedSortFields = ["name", "price", "created_at", "updated_at", "category", "status"];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : "created_at";
    const safeSortOrder = sortOrder === "asc" ? "asc" : "desc";

    let query = db("items").select(
      "items.*",
      db.raw("COUNT(files.id) as file_count")
    ).leftJoin("files", "items.id", "files.item_id").groupBy("items.id");

    if (search) {
      query = query.where((builder) => {
        builder
          .whereILike("items.name", `%${search}%`)
          .orWhereILike("items.description", `%${search}%`);
      });
    }

    if (status) query = query.where("items.status", status);
    if (category) query = query.where("items.category", category);

    const countQuery = query.clone().clearSelect().clearGroup().count("items.id as total");

    const [{ total }] = await countQuery as { total: string }[];
    const items = await query.orderBy(safeSortBy, safeSortOrder).limit(limit).offset(offset);

    res.json({
      success: true,
      data: items,
      pagination: {
        total: parseInt(total),
        page,
        limit,
        totalPages: Math.ceil(parseInt(total) / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getItemById = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const item = await db("items").where({ id: req.params.id }).first();

    if (!item) throw new AppError("Item not found", 404);

    const files = await db("files").where({ item_id: req.params.id }).orderBy("created_at", "desc");

    res.json({ success: true, data: { ...item, files } });
  } catch (error) {
    next(error);
  }
};

export const createItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError(errors.array()[0].msg, 422);
    }

    const { name, description, category, status, price, metadata } = req.body;

    const [item] = await db("items")
      .insert({
        name,
        description: description || null,
        category: category || null,
        status: status || "active",
        price: price ? parseFloat(price) : null,
        metadata: metadata ? JSON.stringify(metadata) : null,
      })
      .returning("*");

    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const updateItem = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError(errors.array()[0].msg, 422);
    }

    const existing = await db("items").where({ id: req.params.id }).first();
    if (!existing) throw new AppError("Item not found", 404);

    const { name, description, category, status, price, metadata } = req.body;

    const updateData: Record<string, unknown> = { updated_at: db.fn.now() };
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (status !== undefined) updateData.status = status;
    if (price !== undefined) updateData.price = price ? parseFloat(price) : null;
    if (metadata !== undefined) updateData.metadata = metadata ? JSON.stringify(metadata) : null;

    const [item] = await db("items")
      .where({ id: req.params.id })
      .update(updateData)
      .returning("*");

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const deleteItem = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const existing = await db("items").where({ id: req.params.id }).first();
    if (!existing) throw new AppError("Item not found", 404);

    await db("items").where({ id: req.params.id }).del();

    res.json({ success: true, message: "Item deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categories = await db("items")
      .whereNotNull("category")
      .distinct("category")
      .orderBy("category");

    res.json({ success: true, data: categories.map((c) => c.category) });
  } catch (error) {
    next(error);
  }
};
