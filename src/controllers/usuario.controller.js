import Usuario from "../models/usuario.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Carrito from "../models/carrito.model.js";

// Listar todos los usuarios
export const getUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.find().select("-password");
    res.json({ success: true, data: usuarios });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Ver usuario por ID
export const getUsuarioById = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id).select("-password");
    if (!usuario) return res.status(404).json({ success:false, message:"Usuario no encontrado" });
    res.json({ success:true, data: usuario });
  } catch (err) {
    res.status(500).json({ success:false, error: err.message });
  }
};

// Registrar nuevo usuario 
export const createUsuario = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const nuevoUsuario = await Usuario.create({ nombre, email, password: hashed });
    res.status(201).json({ success: true, data: nuevoUsuario });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Eliminar usuario
export const deleteUsuario = async (req, res) => {
  try {
    const eliminado = await Usuario.findByIdAndDelete(req.params.id);
    if (!eliminado) return res.status(404).json({ success: false, message: "Usuario no encontrado" });
    res.json({ success: true, message: "Usuario eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

//Registrar usuario 
export const register = async (req, res) => {
  try {
    const { nombre, email, password, rol, direccion, telefono, perfil, direcciones } = req.body;

    const existe = await Usuario.findOne({ email });
    if (existe) return res.status(400).json({ success:false, message:"El email ya está registrado" });

    const hashed = await bcrypt.hash(password, 10);

    const nuevoUsuario = await Usuario.create({
      nombre, email, password: hashed,
      rol: rol || "cliente",
      direccion, telefono,
      perfil,                
      direcciones: Array.isArray(direcciones) ? direcciones : [] 
    });

    res.status(201).json({ success:true, message:"Usuario registrado correctamente", data: nuevoUsuario });
  } catch (err) {
    res.status(500).json({ success:false, error: err.message });
  }
};

//Login usuario
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const usuario = await Usuario.findOne({ email });
    if (!usuario) return res.status(404).json({ success:false, message:"Usuario no encontrado" });

    const ok = await bcrypt.compare(password, usuario.password);
    if (!ok) return res.status(401).json({ success:false, message:"Contraseña incorrecta" });

    const token = jwt.sign({ id: usuario._id, rol: usuario.rol, nombre: usuario.nombre },
      process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "2h" });

    res.json({ success:true, message:"Login exitoso", token,
      user: { id: usuario._id, nombre: usuario.nombre, rol: usuario.rol } });
  } catch (err) {
    res.status(500).json({ success:false, error: err.message });
  }
};