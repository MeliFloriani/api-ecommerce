import Carrito from "../models/carrito.model.js";
import Producto from "../models/producto.model.js";
import mongoose from "mongoose";

//  Agregar producto al carrito
export const agregarProducto = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { productoId, cantidad } = req.body;

    const producto = await Producto.findById(productoId);
    if (!producto) {
      return res.status(404).json({ success: false, message: "Producto no encontrado" });
    }

    let carrito = await Carrito.findOne({ usuario: usuarioId });

    // Si no existe carrito, crea uno nuevo
    if (!carrito) {
      carrito = await Carrito.create({
        usuario: usuarioId,
        items: [{ producto: productoId, cantidad }]
      });
    } else {
      // Si ya existe, actualizamos cantidad o agregamos nuevo item
      const item = carrito.items.find(
        i => i.producto.toString() === productoId.toString()
      );
      if (item) {
        item.cantidad += cantidad;
      } else {
        carrito.items.push({ producto: productoId, cantidad });
      }
      await carrito.save();
    }

    const carritoPopulado = await Carrito.findById(carrito._id)
      .populate("usuario", "nombre email")
      .populate("items.producto", "nombre precio marca");

    res.status(201).json({
      success: true,
      message: "Producto agregado al carrito",
      data: carritoPopulado
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};


//  Ver carrito por usuario
export const getCarritoPorUsuario = async (req, res) => {
  try {
    const { usuarioId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
      return res.status(400).json({ success: false, message: "ID de usuario inválido" });
    }

    const carrito = await Carrito.findOne({ usuario: usuarioId })
      .populate("usuario", "nombre email")
      .populate("items.producto", "nombre precio marca");

    if (!carrito) {
      return res.status(404).json({ success: false, message: "Carrito no encontrado" });
    }

    res.json({ success: true, data: carrito });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Calcular total y subtotal
export const getTotal = async (req, res) => {
  try {
    const { usuarioId } = req.params;

    const carrito = await Carrito.findOne({ usuario: usuarioId }).populate("items.producto");
    if (!carrito) {
      return res.status(404).json({ success: false, message: "Carrito no encontrado" });
    }

    const subtotal = carrito.items.map(i => ({
      producto: i.producto.nombre,
      cantidad: i.cantidad,
      precioUnitario: i.producto.precio,
      subtotal: i.cantidad * i.producto.precio
    }));

    const total = subtotal.reduce((acc, i) => acc + i.subtotal, 0);

    res.json({
      success: true,
      data: {
        usuario: carrito.usuario,
        subtotal,
        total
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Eliminar producto
export const eliminarProducto = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { productoId } = req.params;

    const carrito = await Carrito.findOneAndUpdate(
      { usuario: usuarioId },
      { $pull: { items: { producto: productoId } } },
      { new: true }
    );

    if (!carrito) {
      return res.status(404).json({ success: false, message: "Carrito no encontrado" });
    }

    res.json({
      success: true,
      message: "Producto eliminado del carrito",
      data: carrito
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Vaciar carrito completo
export const vaciarCarrito = async (req, res) => {
  try {
    const usuarioId = req.user.id;

    await Carrito.findOneAndUpdate(
      { usuario: usuarioId },
      { $set: { items: [] } }
    );

    res.json({ success: true, message: "Carrito vaciado correctamente" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};


