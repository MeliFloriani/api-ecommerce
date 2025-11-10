import Resena from "../models/resena.model.js";
import Orden from "../models/orden.model.js";
import mongoose from "mongoose";

//  Crear reseña 
export const crearResena = async (req, res) => {
  try {
    const { producto, calificacion, comentario } = req.body;
    const userId = req.user.id;

    //  Verifica que el usuario haya comprado el producto
    const compro = await Orden.findOne({
      usuario: new mongoose.Types.ObjectId(userId),
      "items.producto": new mongoose.Types.ObjectId(producto)
    });

    if (!compro) {
      return res.status(403).json({
        success: false,
        message: "Solo puedes reseñar productos que hayas comprado"
      });
    }

    // Evita reseñas duplicadas del mismo usuario sobre el mismo producto
    const existe = await Resena.findOne({ usuario: userId, producto });
    if (existe) {
      return res.status(400).json({
        success: false,
        message: "Ya has reseñado este producto"
      });
    }

    // Crea la reseña
    const nuevaResena = await Resena.create({
      usuario: userId,
      producto,
      calificacion,
      comentario
    });

    res.status(201).json({ success: true, data: nuevaResena });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

//  Listar todas las reseñas
export const getResenas = async (req, res) => {
  try {
    const resenas = await Resena.find()
      .populate("usuario", "nombre email")
      .populate("producto", "nombre precio");
    res.json({ success: true, data: resenas });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

//  Listar reseñas de un producto específico
export const getResenasDeProducto = async (req, res) => {
  try {
    const { productId } = req.params;
    const resenas = await Resena.find({ producto: productId })
      .populate("usuario", "nombre email");
    res.json({ success: true, data: resenas });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

//  Promedio de calificaciones por producto
export const getPromedioPorProducto = async (req, res) => {
  try {
    const promedio = await Resena.aggregate([
      {
        $group: {
          _id: "$producto",
          promedio: { $avg: "$calificacion" },
          totalResenas: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "productos",
          localField: "_id",
          foreignField: "_id",
          as: "producto"
        }
      },
      { $unwind: "$producto" },
      {
        $project: {
          _id: 0,
          producto: "$producto.nombre",
          promedio: { $round: ["$promedio", 1] },
          totalResenas: 1
        }
      },
      { $sort: { promedio: -1 } }
    ]);

    res.json({ success: true, data: promedio });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
