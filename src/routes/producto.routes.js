import express from "express";
import { body } from "express-validator";
import {
  getProductos,
  createProducto,
  deleteProducto,
  filterProductos,
  topProductos,
  updateStock
} from "../controllers/producto.controller.js";

const router = express.Router();

router.get("/", getProductos);
router.post(
  "/",
  [
    body("nombre").notEmpty().withMessage("El nombre es obligatorio"),
    body("precio").isNumeric().withMessage("El precio debe ser numérico"),
    body("categoria").notEmpty().withMessage("Debe indicar una categoría"),
  ],
  createProducto
);
router.delete("/:id", deleteProducto);
router.get("/filtro", filterProductos);
router.get("/top", topProductos);
router.patch("/:id/stock", updateStock);

export default router;
