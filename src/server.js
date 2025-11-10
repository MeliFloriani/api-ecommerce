import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import usuarioRoutes from "./routes/usuario.routes.js";
import categoriaRoutes from "./routes/categoria.routes.js";
import productoRoutes from "./routes/producto.routes.js";
import { verifyToken, verifyAdmin, verifyOwnerOrAdmin } from "./middlewares/auth.middleware.js";
import carritoRoutes from "./routes/carrito.routes.js";
import ordenRoutes from "./routes/orden.routes.js";
import resenaRoutes from "./routes/resena.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Rutas principales
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/categorias", categoriaRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/carrito", carritoRoutes);
app.use("/api/ordenes", ordenRoutes);
app.use("/api/resenas", resenaRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "API OK", timestamp: new Date().toISOString() });
});

// Conectar BD y levantar servidor
const PORT = process.env.PORT || 4000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 API escuchando en http://localhost:${PORT}`);
  });
});

