import mongoose from "mongoose";

const ordenItemSchema = new mongoose.Schema({
  producto: { type: mongoose.Schema.Types.ObjectId, ref: "Producto", required: true },
  cantidad: { type: Number, required: true },
  subtotal: { type: Number, required: true }
}, { _id: false });

const ordenSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  items: [ordenItemSchema],
  total: { type: Number, required: true },
  fecha: { type: Date, default: Date.now },
  estado: {
    type: String,
    enum: ["pendiente", "pagado", "enviado", "entregado", "cancelado"],
    default: "pendiente"
  },
  metodoPago: { type: String }
}, { timestamps: true });

export default mongoose.model("Orden", ordenSchema);
