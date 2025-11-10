import jwt from "jsonwebtoken";
import Usuario from "../models/usuario.model.js";

// Verificar token general
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Token no proporcionado" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; 
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: "Token inválido o expirado" });
  }
};

// Verificar rol administrador
export const verifyAdmin = (req, res, next) => {
  if (req.user.rol !== "admin") {
    return res.status(403).json({ success: false, message: "Acceso denegado: requiere rol admin" });
  }
  next();
};

//Verificar si es el mismo usuario o admin
export const verifyOwnerOrAdmin = (req, res, next) => {
  if (req.user.id !== req.params.userId && req.user.rol !== "admin") {
    return res.status(403).json({ success: false, message: "Acceso denegado" });
  }
  next();
};
