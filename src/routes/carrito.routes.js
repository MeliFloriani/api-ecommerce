import express from "express";
import {
  agregarProducto,
  eliminarProducto,
  getCarritoPorUsuario,
  getTotal,
  vaciarCarrito
} from "../controllers/carrito.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();


router.use(verifyToken);
router.post("/agregar", agregarProducto);
router.delete("/eliminar/:productoId", eliminarProducto);
router.delete("/vaciar", vaciarCarrito);
router.get("/:usuarioId", getCarritoPorUsuario);
router.get("/:usuarioId/total", getTotal);

export default router;

