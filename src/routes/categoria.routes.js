import express from "express";
import {
  getCategorias,
  getCategoriaById,
  createCategoria,
  deleteCategoria,
  getStats
} from "../controllers/categoria.controller.js";
import { verifyToken, verifyAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Públicas
router.get("/", getCategorias);
router.get("/stats", getStats);
router.get("/:id", getCategoriaById);  

//  Solo admin 
router.post("/", verifyToken, verifyAdmin, createCategoria);
router.delete("/:id", verifyToken, verifyAdmin, deleteCategoria);

export default router;
