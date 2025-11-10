import express from "express";
import {
  getUsuarios,
  getUsuarioById,
  register,
  login,
  deleteUsuario
} from "../controllers/usuario.controller.js";
import Usuario from "../models/usuario.model.js";
import { verifyToken, verifyAdmin, verifyOwnerOrAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

//  Registro y login públicos
router.post("/", register);
router.post("/login", login);

//  Solo admin 
router.get("/", verifyToken, verifyAdmin, getUsuarios);

// Usuario o admin
router.get("/:id", verifyToken, verifyOwnerOrAdmin, getUsuarioById);

// Solo admin 
router.delete("/:id", verifyToken, verifyAdmin, deleteUsuario);

router.post("/:id/direcciones", verifyToken, verifyOwnerOrAdmin, async (req, res) => {
  try {
    const { calle, numero, ciudad, provincia, cp, referencia, principal } = req.body;
    const update = { $push: { direcciones: { calle, numero, ciudad, provincia, cp, referencia, principal: !!principal } } };
    const usr = await Usuario.findByIdAndUpdate(req.params.id, update, { new:true }).select("-password");
    res.status(201).json({ success:true, data: usr });
  } catch (e) { res.status(500).json({ success:false, error: e.message }); }
});

// Eliminar dirección
router.delete("/:id/direcciones/:dirId", verifyToken, verifyOwnerOrAdmin, async (req, res) => {
  try {
    const usr = await Usuario.findByIdAndUpdate(req.params.id,
      { $pull: { direcciones: { _id: req.params.dirId } } }, { new:true }).select("-password");
    res.json({ success:true, data: usr });
  } catch (e) { res.status(500).json({ success:false, error: e.message }); }
});

// Marcar dirección principal
router.patch("/:id/direcciones/:dirId/principal", verifyToken, verifyOwnerOrAdmin, async (req, res) => {
  try {
    await Usuario.updateOne({ _id: req.params.id }, { $set: { "direcciones.$[].principal": false } });
    const usr = await Usuario.findOneAndUpdate(
      { _id: req.params.id, "direcciones._id": req.params.dirId },
      { $set: { "direcciones.$.principal": true } },
      { new:true }
    ).select("-password");
    res.json({ success:true, data: usr });
  } catch (e) { res.status(500).json({ success:false, error: e.message }); }
});

export default router;
