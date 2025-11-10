import mongoose from "mongoose";

const productoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  descripcion: { type: String },
  categoria: { type: mongoose.Schema.Types.ObjectId, ref: "Categoria", required: true },
  precio: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  marca: { type: String },
  reseñas: [{ type: mongoose.Schema.Types.ObjectId, ref: "Resena" }]
}, { timestamps: true });

export default mongoose.model("Producto", productoSchema);
