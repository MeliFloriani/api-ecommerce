import { validationResult } from "express-validator";
import Producto from "../models/producto.model.js";
import Categoria from "../models/categoria.model.js";
import Resena from "../models/resena.model.js";


// Listar productos con su categoría
export const getProductos = async (_req, res) => {
  try {
    const productos = await Producto.find().populate("categoria", "nombre descripcion");
    res.json({ success: true, data: productos });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Crear producto con validaciones
export const createProducto = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, errors: errors.array() });

    const { nombre, precio, stock, categoria } = req.body;
    const existeCategoria = await Categoria.findById(categoria);
    if (!existeCategoria)
      return res.status(400).json({ success: false, message: "Categoría inválida" });

    const nuevo = await Producto.create(req.body);
    res.status(201).json({ success: true, data: nuevo });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Eliminar producto
export const deleteProducto = async (req, res) => {
  try {
    const eliminado = await Producto.findByIdAndDelete(req.params.id);
    if (!eliminado) return res.status(404).json({ success: false, message: "Producto no encontrado" });
    res.json({ success: true, message: "Producto eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
// Filtrar productos por rango de precio y marca
export const filterProductos = async (req, res) => {
  try {
    const { min, max, marca } = req.query;

    const filtros = {};
    if (marca) filtros.marca = marca;
    if (min || max) filtros.precio = { ...(min && { $gte: min }), ...(max && { $lte: max }) };

    const productos = await Producto.find(filtros).populate("categoria", "nombre");
    res.json({ success: true, data: productos });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Productos más reseñados
export const topProductos = async (req, res) => {
  try {
    const top = await Resena.aggregate([
      { $group: { _id: "$producto", cantidadResenas: { $sum: 1 }, promedio: { $avg: "$calificacion" } } },
      { $sort: { cantidadResenas: -1 } },
      { $lookup: { from: "productos", localField: "_id", foreignField: "_id", as: "producto" } },
      { $unwind: "$producto" },
      { $project: { "producto.nombre": 1, cantidadResenas: 1, promedio: { $round: ["$promedio", 1] } } },
    ]);
    res.json({ success: true, data: top });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Actualizar stock de un producto
export const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    // Validar que se envíe stock
    if (stock === undefined) {
      return res.status(400).json({
        success: false,
        message: "Debe enviar el nuevo valor de stock"
      });
    }

    // Buscar y actualizar el producto
    const productoActualizado = await Producto.findByIdAndUpdate(
      id,
      { $set: { stock } },
      { new: true }
    );

    // Si no existe, devuelve error
    if (!productoActualizado) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado"
      });
    }
    res.json({
      success: true,
      message: "Stock actualizado correctamente",
      data: productoActualizado
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
