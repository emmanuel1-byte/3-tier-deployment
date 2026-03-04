import { Router } from "express";
import { body } from "express-validator";
import {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getCategories,
} from "../controllers/itemsController";

const router = Router();

const itemValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 255 })
    .withMessage("Name must be 255 characters or less"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage("Description must be 5000 characters or less"),
  body("category")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Category must be 100 characters or less"),
  body("status")
    .optional()
    .isIn(["active", "inactive", "pending", "archived"])
    .withMessage("Status must be one of: active, inactive, pending, archived"),
  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),
];

const updateValidation = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty")
    .isLength({ max: 255 })
    .withMessage("Name must be 255 characters or less"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage("Description must be 5000 characters or less"),
  body("category")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Category must be 100 characters or less"),
  body("status")
    .optional()
    .isIn(["active", "inactive", "pending", "archived"])
    .withMessage("Status must be one of: active, inactive, pending, archived"),
  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),
];

router.get("/categories", getCategories);
router.get("/", getItems);
router.get("/:id", getItemById);
router.post("/", itemValidation, createItem);
router.put("/:id", updateValidation, updateItem);
router.patch("/:id", updateValidation, updateItem);
router.delete("/:id", deleteItem);

export default router;
