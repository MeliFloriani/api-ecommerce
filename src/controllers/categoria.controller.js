import Categoria from "../models/categoria.model.js";
import Producto from "../models/producto.model.js";
import mongoose from "mongoose";

// Listar todas las categorías
export const getCategorias = async (_req, res) => {
  try {
    const categorias = await Categoria.find();
    res.json({ success: true, data: categorias });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Crear categoría
export const createCategoria = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;

    if (!nombre) {
      return res.status(400).json({
        success: false,
        message: "El nombre de la categoría es obligatorio"
      });
    }

    const nueva = await Categoria.create({ nombre, descripcion });

    res.status(201).json({
      success: true,
      message: "Categoría creada correctamente",
      data: nueva
    });

  } catch (error) {
    if (error.code === 11000) {
      const valorDuplicado = error.keyValue?.nombre || "desconocido";
      return res.status(400).json({
        success: false,
        message: `La categoría '${valorDuplicado}' ya existe`
      });
    }
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Eliminar categoría
export const deleteCategoria = async (req, res) => {
  try {
    const eliminado = await Categoria.findByIdAndDelete(req.params.id);
    if (!eliminado) return res.status(404).json({ success: false, message: "Categoría no encontrada" });
    res.json({ success: true, message: "Categoría eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
// Obtener estadísticas de categorías
export const getStats = async (req, res) => {
  try {
    const stats = await Producto.aggregate([
      {
        $group: {
          _id: "$categoria",
          totalProductos: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "categorias",
          localField: "_id",
          foreignField: "_id",
          as: "categoria"
        }
      },
      { $unwind: "$categoria" },
      {
        $project: {
          "categoria.nombre": 1,
          totalProductos: 1
        }
      }
    ]);

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
// Obtener categoría por ID
export const getCategoriaById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID de categoría inválido"
      });
    }

    const categoria = await Categoria.findById(id);
    if (!categoria) {
      return res.status(404).json({
        success: false,
        message: "Categoría no encontrada"
      });
    }

    res.json({ success: true, data: categoria });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

