import express from "express";
import {
  crearResena,
  getResenas,
  getResenasDeProducto,
  getPromedioPorProducto
} from "../controllers/resena.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Públicas
router.get("/", getResenas);
router.get("/product/:productId", getResenasDeProducto);
router.get("/top", getPromedioPorProducto);

// Solo usuarios logueados 
router.post("/", verifyToken, crearResena);

export default router;
