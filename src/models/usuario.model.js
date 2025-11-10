import mongoose from "mongoose";
//direcciones
const direccionSchema = new mongoose.Schema({
  calle: String,
  numero: String,
  ciudad: String,
  provincia: String,
  cp: String,
  referencia: String,
  principal: { type: Boolean, default: false }
}, { _id: true });


const perfilSchema = new mongoose.Schema({
  avatarUrl: String,
  bio: String
}, { _id: false });

// Esquema principal de usuario
const usuarioSchema = new mongoose.Schema({
  nombre:   { type: String, required: [true, "El nombre es obligatorio"] },
  email:    { type: String, required: [true, "El email es obligatorio"], unique: true },
  password: { type: String, required: [true, "La contraseña es obligatoria"] },
  direccion: { type: String, required: [true, "La dirección es obligatoria"] },
  telefono:  { type: String, required: [true, "El teléfono es obligatorio"] },
  rol: { type: String, enum: ["cliente", "admin"], default: "cliente" },
  perfil: perfilSchema,
  direcciones: [direccionSchema]
}, { timestamps: true });

export default mongoose.model("Usuario", usuarioSchema);
