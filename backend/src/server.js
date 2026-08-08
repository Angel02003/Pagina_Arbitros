const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const prisma = require("./prisma");

const authRoutes = require("./routes/auth.routes");
const directorRoutes = require("./routes/director.routes");
const personalRoutes = require("./routes/personal.routes");

const {
  verificarToken,
  autorizarRoles,
} = require("./middleware/auth.middleware");

const app = express();

/*
|--------------------------------------------------------------------------
| MIDDLEWARES GENERALES
|--------------------------------------------------------------------------
*/

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

/*
|--------------------------------------------------------------------------
| RUTAS PRINCIPALES
|--------------------------------------------------------------------------
*/

app.use("/api/auth", authRoutes);
app.use("/api/director", directorRoutes);
app.use("/api/personal", personalRoutes);

app.get("/api/publicaciones", async (req, res) => {
  try {
    const publicaciones = await prisma.publicacion.findMany({
      where: {
        publicada: true,
      },
      include: {
        autor: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
      orderBy: {
        creadoEn: "desc",
      },
    });

    return res.json({
      cantidad: publicaciones.length,
      publicaciones,
    });
  } catch (error) {
    console.error("Error al obtener publicaciones públicas:", error);

    return res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
});

/*
|--------------------------------------------------------------------------
| RUTA PRINCIPAL
|--------------------------------------------------------------------------
*/

app.get("/", (req, res) => {
  return res.json({
    mensaje: "API de la página de árbitros funcionando correctamente",
  });
});

/*
|--------------------------------------------------------------------------
| PERFIL DEL USUARIO AUTENTICADO
|--------------------------------------------------------------------------
| Acceso para cualquier usuario que haya iniciado sesión.
*/

app.get("/api/perfil", verificarToken, async (req, res) => {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: {
        id: req.usuario.id,
      },
      select: {
        id: true,
        nombre: true,
        correo: true,
        rol: true,
        activo: true,
        creadoEn: true,
      },
    });

    if (!usuario) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    if (!usuario.activo) {
      return res.status(403).json({
        mensaje: "La cuenta se encuentra desactivada",
      });
    }

    return res.json({
      mensaje: "Perfil obtenido correctamente",
      usuario,
    });
  } catch (error) {
    console.error("Error al obtener perfil:", error);

    return res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
});

/*
|--------------------------------------------------------------------------
| RUTA DE PRUEBA PARA ÁRBITRO
|--------------------------------------------------------------------------
*/

app.get(
  "/api/arbitro",
  verificarToken,
  autorizarRoles("ARBITRO"),
  (req, res) => {
    return res.json({
      mensaje: "Bienvenido al panel del árbitro",
      usuario: req.usuario,
    });
  },
);

/*
|--------------------------------------------------------------------------
| RUTA DE PRUEBA PARA MESA
|--------------------------------------------------------------------------
*/

app.get("/api/mesa", verificarToken, autorizarRoles("MESA"), (req, res) => {
  return res.json({
    mensaje: "Bienvenido al panel de mesa",
    usuario: req.usuario,
  });
});

/*
|--------------------------------------------------------------------------
| RUTA DE PRUEBA PARA DIRECTOR
|--------------------------------------------------------------------------
*/

app.get(
  "/api/director",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  (req, res) => {
    return res.json({
      mensaje: "Bienvenido al panel del director",
      usuario: req.usuario,
    });
  },
);

/*
|--------------------------------------------------------------------------
| RUTA NO ENCONTRADA
|--------------------------------------------------------------------------
*/

app.use((req, res) => {
  return res.status(404).json({
    mensaje: "Ruta no encontrada",
  });
});

/*
|--------------------------------------------------------------------------
| INICIAR SERVIDOR
|--------------------------------------------------------------------------
*/

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor funcionando en http://localhost:${PORT}`);
});
