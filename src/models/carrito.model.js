import mongoose from "mongoose";

const carritoItemSchema = new mongoose.Schema({
  producto: { type: mongoose.Schema.Types.ObjectId, ref: "Producto", required: true },
  cantidad: { type: Number, required: true, min: 1 }
}, { _id: false });

const carritoSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  items: [carritoItemSchema],
  activo: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Carrito", carritoSchema);
