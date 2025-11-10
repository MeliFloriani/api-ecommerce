import mongoose from "mongoose";
import Orden from "../models/orden.model.js";
import Carrito from "../models/carrito.model.js";

// Crear pedido desde el carrito
export const crearOrden = async (req, res) => {
  try {
    const userId = req.user.id;
    const { metodoPago } = req.body;

    // Buscar carrito del usuario
    const carrito = await Carrito.findOne({ usuario: userId }).populate("items.producto", "nombre precio");
    if (!carrito || carrito.items.length === 0) {
      return res.status(400).json({ success: false, message: "El carrito está vacío" });
    }

    // Calcular totales
    const items = carrito.items.map(i => ({
      producto: i.producto._id,
      cantidad: i.cantidad,
      subtotal: i.cantidad * i.producto.precio
    }));
    const total = items.reduce((acc, i) => acc + i.subtotal, 0);

    // Crear orden
    const orden = await Orden.create({
      usuario: userId,
      items,
      total,
      estado: "pendiente",
      metodoPago
    });

    // Vaciar carrito
    await Carrito.findOneAndUpdate({ usuario: userId }, { $set: { items: [] } });

    const ordenPopulada = await Orden.findById(orden._id)
      .populate("usuario", "nombre email")
      .populate("items.producto", "nombre precio marca");

    res.status(201).json({
      success: true,
      message: "Orden creada correctamente",
      data: ordenPopulada
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
//  Listar todas las órdenes
export const getOrdenes = async (req, res) => {
  try {
    const ordenes = await Orden.find()
      .populate("usuario", "nombre email")
      .populate("items.producto", "nombre precio");
    res.json({ success: true, data: ordenes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Pedidos de un usuario 
export const getOrdenesPorUsuario = async (req, res) => {
  try {
    const userId = req.params.userId;
    const ordenes = await Orden.find({ usuario: userId })
      .populate("items.producto", "nombre precio");
    res.json({ success: true, data: ordenes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Estadísticas de pedidos por estado
export const getStats = async (req, res) => {
  try {
    const stats = await Orden.aggregate([
      {
        $group: {
          _id: "$estado",
          totalPedidos: { $sum: 1 } 
        }
      },
      {
        $project: {
          _id: 0,
          estado: "$_id",
          totalPedidos: 1
        }
      },
      { $sort: { estado: 1 } }
    ]);

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

//  Cambiar estado del pedido 
export const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const estadosValidos = ["pendiente", "pagado", "enviado", "entregado", "cancelado"];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        success: false,
        message: `Estado inválido. Permitidos: ${estadosValidos.join(", ")}`
      });
    }

    const orden = await Orden.findByIdAndUpdate(
      id,
      { $set: { estado } },
      { new: true }
    );

    if (!orden) {
      return res.status(404).json({
        success: false,
        message: "Orden no encontrada"
      });
    }
    res.json({
      success: true,
      message: "Estado actualizado correctamente",
      data: {
        _id: orden._id,
        estado: orden.estado,
        total: orden.total
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

