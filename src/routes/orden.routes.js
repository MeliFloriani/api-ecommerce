import express from "express";
import {
  crearOrden,
  getOrdenes,
  getOrdenesPorUsuario,
  getStats,
  updateStatus
} from "../controllers/orden.controller.js";
import { verifyToken, verifyAdmin, verifyOwnerOrAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", verifyToken, crearOrden);
router.get("/", verifyToken, verifyAdmin, getOrdenes);
router.get("/user/:userId", verifyToken, verifyOwnerOrAdmin, getOrdenesPorUsuario);
router.get("/stats", verifyToken, verifyAdmin, getStats);
router.patch("/:id/status", verifyToken, verifyAdmin, updateStatus);

export default router;
