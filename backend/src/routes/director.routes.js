const express = require("express");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const prisma = require("../prisma");
const {
  verificarToken,
  autorizarRoles,
} = require("../middleware/auth.middleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| CONFIGURACIÓN DEL CORREO
|--------------------------------------------------------------------------
*/

const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.APP_PASSWORD_GMAIL,
  },
});

/*
|--------------------------------------------------------------------------
| CONFIGURACIÓN PARA SUBIR IMÁGENES
|--------------------------------------------------------------------------
*/

const carpetaUploads = path.join(__dirname, "../../uploads");

if (!fs.existsSync(carpetaUploads)) {
  fs.mkdirSync(carpetaUploads, {
    recursive: true,
  });
}

const almacenamientoImagen = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, carpetaUploads);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);

    const nombreArchivo = `${Date.now()}-${Math.round(
      Math.random() * 1e9,
    )}${extension}`;

    cb(null, nombreArchivo);
  },
});

const filtroImagen = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Solo se permiten archivos de imagen"));
  }
};

const subirImagen = multer({
  storage: almacenamientoImagen,
  fileFilter: filtroImagen,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

/*
|--------------------------------------------------------------------------
| CREAR USUARIO
|--------------------------------------------------------------------------
| Solo el DIRECTOR puede crear usuarios ARBITRO o MESA.
*/
router.post(
  "/usuarios",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      let { nombre, correo, telefono, contrasena, rol } = req.body;

      nombre = nombre?.trim();
      correo = correo?.trim().toLowerCase();
      telefono = telefono?.trim();
      rol = rol?.trim().toUpperCase();

      if (!nombre || !correo || !telefono || !contrasena || !rol) {
        return res.status(400).json({
          mensaje: "Todos los campos son obligatorios",
        });
      }

      const rolesPermitidos = ["ARBITRO", "MESA"];

      if (!rolesPermitidos.includes(rol)) {
        return res.status(400).json({
          mensaje: "El director solo puede crear usuarios ARBITRO o MESA",
        });
      }

      if (contrasena.length < 8) {
        return res.status(400).json({
          mensaje: "La contraseña debe tener al menos 8 caracteres",
        });
      }

      const usuarioExistente = await prisma.usuario.findUnique({
        where: {
          correo,
        },
      });

      if (usuarioExistente) {
        return res.status(409).json({
          mensaje: "Ya existe un usuario registrado con ese correo",
        });
      }

      const contrasenaHash = await bcrypt.hash(contrasena, 10);

      const usuario = await prisma.usuario.create({
        data: {
          nombre,
          correo,
          telefono,
          contrasenaHash,
          rol,
        },
        select: {
          id: true,
          nombre: true,
          correo: true,
          telefono: true,
          rol: true,
          activo: true,
          correoVerificadoEn: true,
          creadoEn: true,
        },
      });

      /*
|--------------------------------------------------------------------------
| GENERAR TOKEN DE VERIFICACIÓN
|--------------------------------------------------------------------------
*/

      const token = crypto.randomBytes(32).toString("hex");

      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

      /*
|--------------------------------------------------------------------------
| EL ENLACE DE VERIFICACIÓN DURARÁ 24 HORAS
|--------------------------------------------------------------------------
*/

      const expiraEn = new Date(Date.now() + 24 * 60 * 60 * 1000);

      /*
|--------------------------------------------------------------------------
| GUARDAR TOKEN EN LA BASE DE DATOS
|--------------------------------------------------------------------------
*/

      const verificacion = await prisma.verificacionCorreo.create({
        data: {
          tokenHash,
          expiraEn,
          usuarioId: usuario.id,
        },
      });

      /*
|--------------------------------------------------------------------------
| CREAR ENLACE DE VERIFICACIÓN
|--------------------------------------------------------------------------
*/

      const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

      const enlaceVerificacion = `${frontendUrl}/verificar-correo?token=${encodeURIComponent(token)}`;

      /*
|--------------------------------------------------------------------------
| ENVIAR CORREO DE VERIFICACIÓN
|--------------------------------------------------------------------------
*/

      try {
        await transporter.sendMail({
          from: `"Sistema de Árbitros" <${process.env.GMAIL_USER}>`,

          to: usuario.correo,

          subject: "Verifica tu correo electrónico",

          html: `
      <div
        style="
          max-width: 600px;
          margin: 30px auto;
          font-family: Arial, Helvetica, sans-serif;
          color: #26354d;
          line-height: 1.6;
        "
      >
        <div
          style="
            border: 1px solid #d9e1e8;
            border-radius: 12px;
            padding: 30px;
          "
        >
          <h2
            style="
              color: #0b3c5d;
              margin-top: 0;
            "
          >
            Verifica tu correo electrónico
          </h2>

          <p>
            Hola <strong>${usuario.nombre}</strong>:
          </p>

          <p>
            Se ha creado una cuenta para ti en el
            Sistema de Árbitros.
          </p>

          <p>
            Para confirmar que este correo te pertenece,
            presiona el siguiente botón:
          </p>

          <div
            style="
              margin: 30px 0;
              text-align: center;
            "
          >
            <a
              href="${enlaceVerificacion}"
              style="
                display: inline-block;
                background: #e07a00;
                color: white;
                padding: 14px 24px;
                border-radius: 8px;
                text-decoration: none;
                font-weight: bold;
                font-size: 16px;
              "
            >
              VERIFICAR CORREO
            </a>
          </div>

          <p>
            Este enlace estará disponible durante
            <strong>24 horas</strong>.
          </p>

          <p
            style="
              color: #667386;
              font-size: 14px;
            "
          >
            Si no reconoces esta cuenta, puedes ignorar
            este correo.
          </p>
        </div>
      </div>
    `,
        });
      } catch (errorCorreo) {
        /*
  |--------------------------------------------------------------------------
  | SI FALLA EL ENVÍO, ELIMINAMOS EL USUARIO Y EL TOKEN
  |--------------------------------------------------------------------------
  */

        await prisma.verificacionCorreo.delete({
          where: {
            id: verificacion.id,
          },
        });

        await prisma.usuario.delete({
          where: {
            id: usuario.id,
          },
        });

        console.error("Error al enviar correo de verificación:", errorCorreo);

        return res.status(500).json({
          mensaje:
            "No se pudo enviar el correo de verificación. El usuario no fue creado.",
        });
      }

      return res.status(201).json({
        mensaje: `Usuario ${rol} creado correctamente. Se envió un correo de verificación.`,
        usuario,
      });
    } catch (error) {
      console.error("Error al crear usuario:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| LISTAR USUARIOS
|--------------------------------------------------------------------------
| Lista árbitros y personal de mesa.
*/
router.get(
  "/usuarios",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const usuarios = await prisma.usuario.findMany({
        where: {
          rol: {
            in: ["ARBITRO", "MESA"],
          },
        },
        select: {
          id: true,
          nombre: true,
          correo: true,
          telefono: true,
          rol: true,
          activo: true,
          correoVerificadoEn: true,
          creadoEn: true,
        },
        orderBy: {
          nombre: "asc",
        },
      });

      return res.json({
        cantidad: usuarios.length,
        usuarios,
      });
    } catch (error) {
      console.error("Error al listar usuarios:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| LISTAR ÁRBITROS PARA SELECTOR
|--------------------------------------------------------------------------
*/
router.get(
  "/arbitros",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const arbitros = await prisma.usuario.findMany({
        where: {
          rol: "ARBITRO",
          activo: true,
          correoVerificadoEn: {
            not: null,
          },
        },
        select: {
          id: true,
          nombre: true,
          telefono: true,
        },
        orderBy: {
          nombre: "asc",
        },
      });

      return res.json(arbitros);
    } catch (error) {
      console.error("Error al listar árbitros:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| LISTAR PERSONAL DE MESA PARA SELECTOR
|--------------------------------------------------------------------------
*/
router.get(
  "/mesas",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const mesas = await prisma.usuario.findMany({
        where: {
          rol: "MESA",
          activo: true,
          correoVerificadoEn: {
            not: null,
          },
        },
        select: {
          id: true,
          nombre: true,
          telefono: true,
        },
        orderBy: {
          nombre: "asc",
        },
      });

      return res.json(mesas);
    } catch (error) {
      console.error("Error al listar personal de mesa:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| CREAR CAMPEONATO
|--------------------------------------------------------------------------
*/
router.post(
  "/campeonatos",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      let { nombre, descripcion, montoArbitro, montoMesa } = req.body;

      nombre = nombre?.trim();
      descripcion = descripcion?.trim();

      if (!nombre || montoArbitro === undefined || montoMesa === undefined) {
        return res.status(400).json({
          mensaje:
            "El nombre, monto del árbitro y monto de mesa son obligatorios",
        });
      }

      montoArbitro = Number(montoArbitro);
      montoMesa = Number(montoMesa);

      if (
        !Number.isInteger(montoArbitro) ||
        !Number.isInteger(montoMesa) ||
        montoArbitro < 0 ||
        montoMesa < 0
      ) {
        return res.status(400).json({
          mensaje: "Los montos deben ser números enteros mayores o iguales a 0",
        });
      }

      const campeonatoExistente = await prisma.campeonato.findFirst({
        where: {
          nombre,
        },
      });

      if (campeonatoExistente) {
        return res.status(409).json({
          mensaje: "Ya existe un campeonato con ese nombre",
        });
      }

      const campeonato = await prisma.campeonato.create({
        data: {
          nombre,
          descripcion: descripcion || null,
          montoArbitro,
          montoMesa,
        },
      });

      return res.status(201).json({
        mensaje: "Campeonato creado correctamente",
        campeonato,
      });
    } catch (error) {
      console.error("Error al crear campeonato:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| LISTAR CAMPEONATOS
|--------------------------------------------------------------------------
*/
router.get(
  "/campeonatos",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const campeonatos = await prisma.campeonato.findMany({
        orderBy: {
          nombre: "asc",
        },
      });

      return res.json({
        cantidad: campeonatos.length,
        campeonatos,
      });
    } catch (error) {
      console.error("Error al listar campeonatos:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| CREAR PARTIDO
|--------------------------------------------------------------------------
| Solo el DIRECTOR puede crear partidos.
*/
router.post(
  "/partidos",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      let {
        equipoLocal,
        equipoVisita,
        categoria,
        fecha,
        hora,
        lugar,
        campeonatoId,
      } = req.body;

      equipoLocal = equipoLocal?.trim();
      equipoVisita = equipoVisita?.trim();
      categoria = categoria?.trim();
      hora = hora?.trim();
      lugar = lugar?.trim();

      if (
        !equipoLocal ||
        !equipoVisita ||
        !categoria ||
        !fecha ||
        !hora ||
        campeonatoId === undefined
      ) {
        return res.status(400).json({
          mensaje:
            "Equipo local, equipo visita, categoría, fecha, hora y campeonato son obligatorios",
        });
      }

      if (equipoLocal.toLowerCase() === equipoVisita.toLowerCase()) {
        return res.status(400).json({
          mensaje: "El equipo local y el equipo visita deben ser diferentes",
        });
      }

      campeonatoId = Number(campeonatoId);

      if (!Number.isInteger(campeonatoId) || campeonatoId <= 0) {
        return res.status(400).json({
          mensaje: "El campeonatoId debe ser un número entero válido",
        });
      }

      const fechaPartido = new Date(`${fecha}T00:00:00`);

      if (Number.isNaN(fechaPartido.getTime())) {
        return res.status(400).json({
          mensaje: "La fecha ingresada no es válida",
        });
      }

      const formatoHora = /^([01]\d|2[0-3]):([0-5]\d)$/;

      if (!formatoHora.test(hora)) {
        return res.status(400).json({
          mensaje: "La hora debe tener formato HH:mm, por ejemplo 18:30",
        });
      }

      const campeonato = await prisma.campeonato.findUnique({
        where: {
          id: campeonatoId,
        },
      });

      if (!campeonato) {
        return res.status(404).json({
          mensaje: "El campeonato seleccionado no existe",
        });
      }

      if (!campeonato.activo) {
        return res.status(400).json({
          mensaje: "El campeonato seleccionado está desactivado",
        });
      }

      const partido = await prisma.partido.create({
        data: {
          equipoLocal,
          equipoVisita,
          categoria,
          fecha: fechaPartido,
          hora,
          lugar: lugar || null,
          campeonatoId,
        },
        include: {
          campeonato: {
            select: {
              id: true,
              nombre: true,
              montoArbitro: true,
              montoMesa: true,
            },
          },
        },
      });

      return res.status(201).json({
        mensaje: "Partido creado correctamente",
        partido,
      });
    } catch (error) {
      console.error("Error al crear partido:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| LISTAR PARTIDOS
|--------------------------------------------------------------------------
| Filtros opcionales:
| ?campeonatoId=1
| ?estado=PENDIENTE
*/
router.get(
  "/partidos",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const { campeonatoId, estado } = req.query;

      const estadosPermitidos = [
        "PENDIENTE",
        "DESIGNADO",
        "FINALIZADO",
        "CANCELADO",
      ];

      const filtros = {};

      if (campeonatoId !== undefined) {
        const idCampeonato = Number(campeonatoId);

        if (!Number.isInteger(idCampeonato) || idCampeonato <= 0) {
          return res.status(400).json({
            mensaje: "El campeonatoId no es válido",
          });
        }

        filtros.campeonatoId = idCampeonato;
      }

      if (estado !== undefined) {
        const estadoNormalizado = estado.trim().toUpperCase();

        if (!estadosPermitidos.includes(estadoNormalizado)) {
          return res.status(400).json({
            mensaje: "El estado ingresado no es válido",
          });
        }

        filtros.estado = estadoNormalizado;
      }

      const partidos = await prisma.partido.findMany({
        where: filtros,
        include: {
          campeonato: {
            select: {
              id: true,
              nombre: true,
              montoArbitro: true,
              montoMesa: true,
            },
          },
          designaciones: {
            include: {
              usuario: {
                select: {
                  id: true,
                  nombre: true,
                  correo: true,
                  telefono: true,
                  rol: true,
                },
              },
            },
          },
        },
        orderBy: [
          {
            fecha: "asc",
          },
          {
            hora: "asc",
          },
        ],
      });

      return res.json({
        cantidad: partidos.length,
        partidos,
      });
    } catch (error) {
      console.error("Error al listar partidos:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| CAMBIAR ESTADO DEL PARTIDO
|--------------------------------------------------------------------------
*/
router.patch(
  "/partidos/:id/estado",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const partidoId = Number(req.params.id);
      const { estado } = req.body;

      if (!Number.isInteger(partidoId) || partidoId <= 0) {
        return res.status(400).json({
          mensaje: "El ID del partido no es válido",
        });
      }

      const estadosPermitidos = ["PENDIENTE", "FINALIZADO", "CANCELADO"];

      if (!estadosPermitidos.includes(estado)) {
        return res.status(400).json({
          mensaje: "El estado debe ser PENDIENTE, FINALIZADO o CANCELADO",
        });
      }

      const partidoExistente = await prisma.partido.findUnique({
        where: {
          id: partidoId,
        },
        include: {
          designaciones: true,
        },
      });

      if (!partidoExistente) {
        return res.status(404).json({
          mensaje: "El partido no existe",
        });
      }

      if (
        estado === "FINALIZADO" &&
        partidoExistente.designaciones.length === 0
      ) {
        return res.status(400).json({
          mensaje: "No puedes finalizar un partido sin designaciones",
        });
      }

      const partido = await prisma.partido.update({
        where: {
          id: partidoId,
        },
        data: {
          estado,
        },
        include: {
          campeonato: {
            select: {
              id: true,
              nombre: true,
            },
          },
          designaciones: {
            include: {
              usuario: {
                select: {
                  id: true,
                  nombre: true,
                  rol: true,
                },
              },
            },
          },
        },
      });

      return res.json({
        mensaje:
          estado === "FINALIZADO"
            ? "Partido finalizado correctamente"
            : estado === "CANCELADO"
              ? "Partido cancelado correctamente"
              : "Partido cambiado a pendiente",
        partido,
      });
    } catch (error) {
      console.error("Error al cambiar estado del partido:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);
/*
|--------------------------------------------------------------------------
| CREAR DESIGNACIÓN
|--------------------------------------------------------------------------
| Cada partido permite:
| - Máximo 2 árbitros
| - Máximo 2 personas de mesa
|--------------------------------------------------------------------------
*/
router.post(
  "/designaciones",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      let { partidoId, usuarioId, tipo, observacion } = req.body;

      partidoId = Number(partidoId);
      usuarioId = Number(usuarioId);
      tipo = tipo?.trim().toUpperCase();
      observacion = observacion?.trim();

      if (
        !Number.isInteger(partidoId) ||
        partidoId <= 0 ||
        !Number.isInteger(usuarioId) ||
        usuarioId <= 0 ||
        !tipo
      ) {
        return res.status(400).json({
          mensaje: "Partido, usuario y tipo de designación son obligatorios",
        });
      }

      const tiposPermitidos = ["ARBITRO", "MESA"];

      if (!tiposPermitidos.includes(tipo)) {
        return res.status(400).json({
          mensaje: "El tipo debe ser ARBITRO o MESA",
        });
      }

      const partido = await prisma.partido.findUnique({
        where: {
          id: partidoId,
        },
        include: {
          campeonato: true,
        },
      });

      if (!partido) {
        return res.status(404).json({
          mensaje: "El partido seleccionado no existe",
        });
      }

      if (partido.estado === "CANCELADO") {
        return res.status(400).json({
          mensaje: "No se puede designar personal a un partido cancelado",
        });
      }

      if (partido.estado === "FINALIZADO") {
        return res.status(400).json({
          mensaje: "No se puede designar personal a un partido finalizado",
        });
      }

      const usuario = await prisma.usuario.findUnique({
        where: {
          id: usuarioId,
        },
      });

      if (!usuario) {
        return res.status(404).json({
          mensaje: "El usuario seleccionado no existe",
        });
      }

      if (!usuario.activo) {
        return res.status(400).json({
          mensaje: "El usuario seleccionado está desactivado",
        });
      }

      if (usuario.rol !== tipo) {
        return res.status(400).json({
          mensaje: `El usuario seleccionado no pertenece al rol ${tipo}`,
        });
      }

      const designacionExistente = await prisma.designacion.findUnique({
        where: {
          partidoId_usuarioId_tipo: {
            partidoId,
            usuarioId,
            tipo,
          },
        },
      });

      if (designacionExistente) {
        return res.status(409).json({
          mensaje: "Este usuario ya está designado en el partido",
        });
      }

      const cantidadDesignados = await prisma.designacion.count({
        where: {
          partidoId,
          tipo,
        },
      });

      if (cantidadDesignados >= 2) {
        return res.status(400).json({
          mensaje:
            tipo === "ARBITRO"
              ? "El partido ya tiene 2 árbitros designados"
              : "El partido ya tiene 2 personas de mesa designadas",
        });
      }

      const valorAplicado =
        tipo === "ARBITRO"
          ? partido.campeonato.montoArbitro
          : partido.campeonato.montoMesa;

      const designacion = await prisma.designacion.create({
        data: {
          partidoId,
          usuarioId,
          tipo,
          valorAplicado,
          observacion: observacion || null,
        },
        include: {
          usuario: {
            select: {
              id: true,
              nombre: true,
              correo: true,
              telefono: true,
              rol: true,
            },
          },
          partido: {
            include: {
              campeonato: {
                select: {
                  id: true,
                  nombre: true,
                },
              },
            },
          },
        },
      });

      const arbitrosDesignados = await prisma.designacion.count({
        where: {
          partidoId,
          tipo: "ARBITRO",
        },
      });

      const mesasDesignadas = await prisma.designacion.count({
        where: {
          partidoId,
          tipo: "MESA",
        },
      });

      const designacionCompleta =
        arbitrosDesignados === 2 && mesasDesignadas === 2;

      const partidoActualizado = await prisma.partido.update({
        where: {
          id: partidoId,
        },
        data: {
          estado: designacionCompleta ? "DESIGNADO" : "PENDIENTE",
        },
      });

      return res.status(201).json({
        mensaje: "Designación creada correctamente",
        designacion,
        progreso: {
          arbitrosDesignados,
          arbitrosRequeridos: 2,
          mesasDesignadas,
          mesasRequeridas: 2,
          designacionCompleta,
        },
        estadoPartido: partidoActualizado.estado,
      });
    } catch (error) {
      console.error("Error al crear designación:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| ELIMINAR DESIGNACIÓN
|--------------------------------------------------------------------------
*/
router.delete(
  "/designaciones/:id",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const designacionId = Number(req.params.id);

      if (!Number.isInteger(designacionId) || designacionId <= 0) {
        return res.status(400).json({
          mensaje: "El ID de la designación no es válido",
        });
      }

      const designacionExistente = await prisma.designacion.findUnique({
        where: {
          id: designacionId,
        },
        include: {
          partido: true,
          usuario: {
            select: {
              id: true,
              nombre: true,
              rol: true,
            },
          },
        },
      });

      if (!designacionExistente) {
        return res.status(404).json({
          mensaje: "La designación no existe",
        });
      }

      if (designacionExistente.partido.estado === "FINALIZADO") {
        return res.status(400).json({
          mensaje:
            "No se puede eliminar una designación de un partido finalizado",
        });
      }

      await prisma.designacion.delete({
        where: {
          id: designacionId,
        },
      });

      const arbitrosDesignados = await prisma.designacion.count({
        where: {
          partidoId: designacionExistente.partidoId,
          tipo: "ARBITRO",
        },
      });

      const mesasDesignadas = await prisma.designacion.count({
        where: {
          partidoId: designacionExistente.partidoId,
          tipo: "MESA",
        },
      });

      const designacionCompleta =
        arbitrosDesignados === 2 && mesasDesignadas === 2;

      await prisma.partido.update({
        where: {
          id: designacionExistente.partidoId,
        },
        data: {
          estado: designacionCompleta ? "DESIGNADO" : "PENDIENTE",
        },
      });

      return res.json({
        mensaje: `Designación de ${designacionExistente.usuario.nombre} eliminada correctamente`,
        progreso: {
          arbitrosDesignados,
          arbitrosRequeridos: 2,
          mesasDesignadas,
          mesasRequeridas: 2,
          designacionCompleta,
        },
      });
    } catch (error) {
      console.error("Error al eliminar designación:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| PROGRAMACIÓN ARBITRAL
|--------------------------------------------------------------------------
| Permite a DIRECTOR, ARBITRO y MESA visualizar la programación completa.
*/
router.get(
  "/programacion-arbitral",
  verificarToken,
  autorizarRoles("DIRECTOR", "ARBITRO", "MESA"),
  async (req, res) => {
    try {
      const partidos = await prisma.partido.findMany({
        where: {
          estado: {
            not: "CANCELADO",
          },
        },

        include: {
          campeonato: {
            select: {
              id: true,
              nombre: true,
            },
          },

          designaciones: {
            include: {
              usuario: {
                select: {
                  id: true,
                  nombre: true,
                  rol: true,
                },
              },
            },
          },
        },

        orderBy: [
          {
            fecha: "asc",
          },
          {
            hora: "asc",
          },
        ],
      });

      const programacion = partidos.map((partido) => {
        const arbitros = partido.designaciones
          .filter((designacion) => designacion.tipo === "ARBITRO")
          .map((designacion) => ({
            id: designacion.usuario.id,
            nombre: designacion.usuario.nombre,
          }));

        const mesas = partido.designaciones
          .filter((designacion) => designacion.tipo === "MESA")
          .map((designacion) => ({
            id: designacion.usuario.id,
            nombre: designacion.usuario.nombre,
          }));

        return {
          id: partido.id,
          fecha: partido.fecha,
          hora: partido.hora,
          categoria: partido.categoria,
          equipoLocal: partido.equipoLocal,
          equipoVisita: partido.equipoVisita,
          lugar: partido.lugar,
          estado: partido.estado,

          campeonato: partido.campeonato,

          arbitros,
          mesas,
        };
      });

      return res.json({
        cantidad: programacion.length,
        programacion,
      });
    } catch (error) {
      console.error("Error al obtener programación arbitral:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| LISTAR DESIGNACIONES
|--------------------------------------------------------------------------
*/
router.get(
  "/designaciones",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const designaciones = await prisma.designacion.findMany({
        include: {
          usuario: {
            select: {
              id: true,
              nombre: true,
              correo: true,
              telefono: true,
              rol: true,
            },
          },
          partido: {
            include: {
              campeonato: {
                select: {
                  id: true,
                  nombre: true,
                },
              },
            },
          },
        },
        orderBy: {
          designadoEn: "desc",
        },
      });

      return res.json({
        cantidad: designaciones.length,
        designaciones,
      });
    } catch (error) {
      console.error("Error al listar designaciones:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| RESUMEN MENSUAL POR PERSONA
|--------------------------------------------------------------------------
| Solo considera partidos FINALIZADOS.
|
| Ejemplo:
| GET /api/director/resumen-mensual?usuarioId=1&mes=8&anio=2026
|--------------------------------------------------------------------------
*/
router.get(
  "/resumen-mensual",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const usuarioId = Number(req.query.usuarioId);
      const mes = Number(req.query.mes);
      const anio = Number(req.query.anio);

      if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        return res.status(400).json({
          mensaje: "El usuarioId no es válido",
        });
      }

      if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
        return res.status(400).json({
          mensaje: "El mes debe estar entre 1 y 12",
        });
      }

      if (!Number.isInteger(anio) || anio < 2000) {
        return res.status(400).json({
          mensaje: "El año no es válido",
        });
      }

      const usuario = await prisma.usuario.findUnique({
        where: {
          id: usuarioId,
        },
        select: {
          id: true,
          nombre: true,
          correo: true,
          rol: true,
          activo: true,
        },
      });

      if (!usuario) {
        return res.status(404).json({
          mensaje: "El usuario seleccionado no existe",
        });
      }

      if (!["ARBITRO", "MESA"].includes(usuario.rol)) {
        return res.status(400).json({
          mensaje: "El resumen mensual solo aplica a árbitros y mesa",
        });
      }

      if (!usuario.activo) {
        return res.status(403).json({
          mensaje: "El usuario seleccionado está desactivado",
        });
      }

      const fechaInicio = new Date(Date.UTC(anio, mes - 1, 1));
      const fechaFin = new Date(Date.UTC(anio, mes, 1));

      const designaciones = await prisma.designacion.findMany({
        where: {
          usuarioId,
          partido: {
            estado: "FINALIZADO",
            fecha: {
              gte: fechaInicio,
              lt: fechaFin,
            },
          },
        },
        include: {
          partido: {
            include: {
              campeonato: {
                select: {
                  id: true,
                  nombre: true,
                },
              },
            },
          },
        },
        orderBy: {
          partido: {
            fecha: "asc",
          },
        },
      });

      const resumenPorCampeonato = {};

      for (const designacion of designaciones) {
        const campeonato = designacion.partido.campeonato;

        const clave = `${campeonato.id}-${designacion.valorAplicado}`;

        if (!resumenPorCampeonato[clave]) {
          resumenPorCampeonato[clave] = {
            campeonatoId: campeonato.id,
            campeonato: campeonato.nombre,
            partidos: 0,
            valorUnitario: designacion.valorAplicado,
            subtotal: 0,
          };
        }

        resumenPorCampeonato[clave].partidos += 1;
        resumenPorCampeonato[clave].subtotal += designacion.valorAplicado;
      }

      const detalle = Object.values(resumenPorCampeonato);

      const totalDesignaciones = detalle.reduce(
        (acumulado, item) => acumulado + item.partidos,
        0,
      );

      const totalMensual = detalle.reduce(
        (acumulado, item) => acumulado + item.subtotal,
        0,
      );

      const nombresMeses = [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre",
      ];

      return res.json({
        persona: {
          id: usuario.id,
          nombre: usuario.nombre,
          correo: usuario.correo,
          rol: usuario.rol,
        },
        periodo: {
          mes,
          nombreMes: nombresMeses[mes - 1],
          anio,
        },
        detalle,
        totalDesignaciones,
        totalMensual,
      });
    } catch (error) {
      console.error("Error al generar resumen mensual:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);
/*
|--------------------------------------------------------------------------
| EDITAR USUARIO
|--------------------------------------------------------------------------
| Permite modificar nombre, teléfono y rol de un ARBITRO o MESA.
*/
router.patch(
  "/usuarios/:id",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const usuarioId = Number(req.params.id);

      let { nombre, telefono, rol } = req.body;

      if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        return res.status(400).json({
          mensaje: "El ID del usuario no es válido",
        });
      }

      nombre = nombre?.trim();
      telefono = telefono?.trim();
      rol = rol?.trim().toUpperCase();

      if (!nombre || !telefono || !rol) {
        return res.status(400).json({
          mensaje: "Nombre, teléfono y rol son obligatorios",
        });
      }

      const rolesPermitidos = ["ARBITRO", "MESA"];

      if (!rolesPermitidos.includes(rol)) {
        return res.status(400).json({
          mensaje: "El rol debe ser ARBITRO o MESA",
        });
      }

      const usuarioExistente = await prisma.usuario.findUnique({
        where: {
          id: usuarioId,
        },
      });

      if (!usuarioExistente) {
        return res.status(404).json({
          mensaje: "El usuario no existe",
        });
      }

      if (!["ARBITRO", "MESA"].includes(usuarioExistente.rol)) {
        return res.status(400).json({
          mensaje: "Solo se pueden editar usuarios ARBITRO o MESA",
        });
      }

      const usuario = await prisma.usuario.update({
        where: {
          id: usuarioId,
        },
        data: {
          nombre,
          telefono,
          rol,
        },
        select: {
          id: true,
          nombre: true,
          correo: true,
          telefono: true,
          rol: true,
          activo: true,
          correoVerificadoEn: true,
          creadoEn: true,
        },
      });

      return res.json({
        mensaje: "Usuario actualizado correctamente",
        usuario,
      });
    } catch (error) {
      console.error("Error al editar usuario:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| ACTIVAR O DESACTIVAR USUARIO
|--------------------------------------------------------------------------
| Solo el DIRECTOR puede cambiar el estado de usuarios ARBITRO o MESA.
*/
router.patch(
  "/usuarios/:id/estado",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const usuarioId = Number(req.params.id);
      const { activo } = req.body;

      if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        return res.status(400).json({
          mensaje: "El ID del usuario no es válido",
        });
      }

      if (typeof activo !== "boolean") {
        return res.status(400).json({
          mensaje: "El campo activo debe ser true o false",
        });
      }

      const usuarioExistente = await prisma.usuario.findUnique({
        where: {
          id: usuarioId,
        },
      });

      if (!usuarioExistente) {
        return res.status(404).json({
          mensaje: "El usuario no existe",
        });
      }

      if (!["ARBITRO", "MESA"].includes(usuarioExistente.rol)) {
        return res.status(400).json({
          mensaje: "Solo se pueden modificar usuarios ARBITRO o MESA",
        });
      }

      const usuarioActualizado = await prisma.usuario.update({
        where: {
          id: usuarioId,
        },
        data: {
          activo,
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

      return res.json({
        mensaje: activo
          ? "Usuario activado correctamente"
          : "Usuario desactivado correctamente",
        usuario: usuarioActualizado,
      });
    } catch (error) {
      console.error("Error al cambiar estado del usuario:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| EDITAR CAMPEONATO
|--------------------------------------------------------------------------
*/
router.patch(
  "/campeonatos/:id",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const campeonatoId = Number(req.params.id);
      let { nombre, descripcion, montoArbitro, montoMesa } = req.body;

      if (!Number.isInteger(campeonatoId) || campeonatoId <= 0) {
        return res.status(400).json({
          mensaje: "El ID del campeonato no es válido",
        });
      }

      nombre = nombre?.trim();
      descripcion = descripcion?.trim();
      montoArbitro = Number(montoArbitro);
      montoMesa = Number(montoMesa);

      if (!nombre) {
        return res.status(400).json({
          mensaje: "El nombre del campeonato es obligatorio",
        });
      }

      if (
        !Number.isInteger(montoArbitro) ||
        !Number.isInteger(montoMesa) ||
        montoArbitro < 0 ||
        montoMesa < 0
      ) {
        return res.status(400).json({
          mensaje: "Los montos deben ser números enteros mayores o iguales a 0",
        });
      }

      const campeonatoExistente = await prisma.campeonato.findUnique({
        where: {
          id: campeonatoId,
        },
      });

      if (!campeonatoExistente) {
        return res.status(404).json({
          mensaje: "El campeonato no existe",
        });
      }

      const nombreRepetido = await prisma.campeonato.findFirst({
        where: {
          nombre,
          NOT: {
            id: campeonatoId,
          },
        },
      });

      if (nombreRepetido) {
        return res.status(409).json({
          mensaje: "Ya existe otro campeonato con ese nombre",
        });
      }

      const campeonato = await prisma.campeonato.update({
        where: {
          id: campeonatoId,
        },
        data: {
          nombre,
          descripcion: descripcion || null,
          montoArbitro,
          montoMesa,
        },
      });

      return res.json({
        mensaje: "Campeonato actualizado correctamente",
        campeonato,
      });
    } catch (error) {
      console.error("Error al actualizar campeonato:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| ACTIVAR O DESACTIVAR CAMPEONATO
|--------------------------------------------------------------------------
*/
router.patch(
  "/campeonatos/:id/estado",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const campeonatoId = Number(req.params.id);
      const { activo } = req.body;

      if (!Number.isInteger(campeonatoId) || campeonatoId <= 0) {
        return res.status(400).json({
          mensaje: "El ID del campeonato no es válido",
        });
      }

      if (typeof activo !== "boolean") {
        return res.status(400).json({
          mensaje: "El campo activo debe ser true o false",
        });
      }

      const campeonatoExistente = await prisma.campeonato.findUnique({
        where: {
          id: campeonatoId,
        },
      });

      if (!campeonatoExistente) {
        return res.status(404).json({
          mensaje: "El campeonato no existe",
        });
      }

      const campeonato = await prisma.campeonato.update({
        where: {
          id: campeonatoId,
        },
        data: {
          activo,
        },
      });

      return res.json({
        mensaje: activo
          ? "Campeonato activado correctamente"
          : "Campeonato desactivado correctamente",
        campeonato,
      });
    } catch (error) {
      console.error("Error al cambiar estado del campeonato:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| PAGOS MENSUALES DE TODO EL PERSONAL
|--------------------------------------------------------------------------
| Solo considera partidos FINALIZADOS.
|
| Ejemplo:
| GET /api/director/pagos-mensuales?mes=8&anio=2026
|--------------------------------------------------------------------------
*/
router.get(
  "/pagos-mensuales",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const mes = Number(req.query.mes);
      const anio = Number(req.query.anio);

      if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
        return res.status(400).json({
          mensaje: "El mes debe estar entre 1 y 12",
        });
      }

      if (!Number.isInteger(anio) || anio < 2000) {
        return res.status(400).json({
          mensaje: "El año no es válido",
        });
      }

      const fechaInicio = new Date(Date.UTC(anio, mes - 1, 1));
      const fechaFin = new Date(Date.UTC(anio, mes, 1));

      const designaciones = await prisma.designacion.findMany({
        where: {
          partido: {
            estado: "FINALIZADO",
            fecha: {
              gte: fechaInicio,
              lt: fechaFin,
            },
          },
        },
        include: {
          usuario: {
            select: {
              id: true,
              nombre: true,
              rol: true,
            },
          },
          partido: {
            include: {
              campeonato: {
                select: {
                  id: true,
                  nombre: true,
                },
              },
            },
          },
        },
        orderBy: [
          {
            usuario: {
              nombre: "asc",
            },
          },
          {
            partido: {
              fecha: "asc",
            },
          },
        ],
      });

      const resumen = {};

      for (const designacion of designaciones) {
        const usuario = designacion.usuario;
        const campeonato = designacion.partido.campeonato;

        const clave = `${usuario.id}-${campeonato.id}-${designacion.valorAplicado}`;

        if (!resumen[clave]) {
          resumen[clave] = {
            usuarioId: usuario.id,
            persona: usuario.nombre,
            rol: usuario.rol,
            campeonatoId: campeonato.id,
            campeonato: campeonato.nombre,
            partidos: 0,
            valorUnitario: designacion.valorAplicado,
            subtotal: 0,
          };
        }

        resumen[clave].partidos += 1;
        resumen[clave].subtotal += designacion.valorAplicado;
      }

      const detalle = Object.values(resumen);

      const totalDesignaciones = detalle.reduce(
        (acumulado, item) => acumulado + item.partidos,
        0,
      );

      const totalMensual = detalle.reduce(
        (acumulado, item) => acumulado + item.subtotal,
        0,
      );

      const nombresMeses = [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre",
      ];

      return res.json({
        periodo: {
          mes,
          nombreMes: nombresMeses[mes - 1],
          anio,
        },
        detalle,
        totalDesignaciones,
        totalMensual,
      });
    } catch (error) {
      console.error("Error al obtener pagos mensuales:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| ESTADÍSTICAS MENSUALES DE DESIGNACIONES
|--------------------------------------------------------------------------
| Permite consultar cuántas designaciones tiene cada árbitro o mesa
| durante un mes.
|
| Filtros:
| ?mes=8&anio=2026
| ?mes=8&anio=2026&campeonatoId=1
|--------------------------------------------------------------------------
*/
router.get(
  "/estadisticas-designaciones",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const mes = Number(req.query.mes);
      const anio = Number(req.query.anio);

      const campeonatoId =
        req.query.campeonatoId !== undefined && req.query.campeonatoId !== ""
          ? Number(req.query.campeonatoId)
          : null;

      /*
      |--------------------------------------------------------------------------
      | VALIDAR MES
      |--------------------------------------------------------------------------
      */

      if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
        return res.status(400).json({
          mensaje: "El mes debe estar entre 1 y 12",
        });
      }

      /*
      |--------------------------------------------------------------------------
      | VALIDAR AÑO
      |--------------------------------------------------------------------------
      */

      if (!Number.isInteger(anio) || anio < 2000) {
        return res.status(400).json({
          mensaje: "El año no es válido",
        });
      }

      /*
      |--------------------------------------------------------------------------
      | VALIDAR CAMPEONATO SI VIENE EN EL FILTRO
      |--------------------------------------------------------------------------
      */

      let campeonatoSeleccionado = null;

      if (campeonatoId !== null) {
        if (!Number.isInteger(campeonatoId) || campeonatoId <= 0) {
          return res.status(400).json({
            mensaje: "El campeonato seleccionado no es válido",
          });
        }

        campeonatoSeleccionado = await prisma.campeonato.findUnique({
          where: {
            id: campeonatoId,
          },
          select: {
            id: true,
            nombre: true,
          },
        });

        if (!campeonatoSeleccionado) {
          return res.status(404).json({
            mensaje: "El campeonato seleccionado no existe",
          });
        }
      }

      /*
      |--------------------------------------------------------------------------
      | RANGO DEL MES
      |--------------------------------------------------------------------------
      | La estadística se basa en la FECHA DEL PARTIDO.
      |--------------------------------------------------------------------------
      */

      const fechaInicio = new Date(Date.UTC(anio, mes - 1, 1));
      const fechaFin = new Date(Date.UTC(anio, mes, 1));

      /*
      |--------------------------------------------------------------------------
      | OBTENER TODO EL PERSONAL ACTIVO
      |--------------------------------------------------------------------------
      | Se incluyen personas con 0 designaciones para que el Director pueda
      | identificar fácilmente a quién le corresponde rotar.
      |--------------------------------------------------------------------------
      */

      const usuarios = await prisma.usuario.findMany({
        where: {
          rol: {
            in: ["ARBITRO", "MESA"],
          },
          activo: true,
        },
        select: {
          id: true,
          nombre: true,
          rol: true,
        },
        orderBy: {
          nombre: "asc",
        },
      });

      /*
      |--------------------------------------------------------------------------
      | OBTENER DESIGNACIONES DEL MES
      |--------------------------------------------------------------------------
      | No es necesario que el partido esté FINALIZADO.
      | Se excluyen partidos CANCELADOS.
      |--------------------------------------------------------------------------
      */

      const designaciones = await prisma.designacion.findMany({
        where: {
          partido: {
            fecha: {
              gte: fechaInicio,
              lt: fechaFin,
            },

            estado: {
              not: "CANCELADO",
            },

            ...(campeonatoId !== null
              ? {
                  campeonatoId,
                }
              : {}),
          },
        },

        select: {
          id: true,
          usuarioId: true,
        },
      });

      /*
      |--------------------------------------------------------------------------
      | CONTAR DESIGNACIONES POR PERSONA
      |--------------------------------------------------------------------------
      */

      const contadorPorUsuario = {};

      for (const designacion of designaciones) {
        contadorPorUsuario[designacion.usuarioId] =
          (contadorPorUsuario[designacion.usuarioId] || 0) + 1;
      }

      /*
      |--------------------------------------------------------------------------
      | ARMAR RESULTADO
      |--------------------------------------------------------------------------
      */

      const estadisticas = usuarios
        .map((usuario) => ({
          usuarioId: usuario.id,
          nombre: usuario.nombre,
          rol: usuario.rol,
          cantidad: contadorPorUsuario[usuario.id] || 0,
        }))
        .sort((usuarioA, usuarioB) => {
          if (usuarioA.cantidad !== usuarioB.cantidad) {
            return usuarioA.cantidad - usuarioB.cantidad;
          }

          return usuarioA.nombre.localeCompare(usuarioB.nombre, "es");
        });

      const nombresMeses = [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre",
      ];

      return res.json({
        periodo: {
          mes,
          nombreMes: nombresMeses[mes - 1],
          anio,
        },

        campeonato: campeonatoSeleccionado,

        totalDesignaciones: designaciones.length,

        estadisticas,
      });
    } catch (error) {
      console.error("Error al obtener estadísticas de designaciones:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| CREAR PUBLICACIÓN
|--------------------------------------------------------------------------
| Solo el DIRECTOR puede crear noticias o publicaciones.
*/
router.post(
  "/publicaciones",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      let { titulo, contenido, imagenUrl, tipo, publicada } = req.body;

      titulo = titulo?.trim();
      contenido = contenido?.trim();
      imagenUrl = imagenUrl?.trim();
      tipo = tipo?.trim().toUpperCase();

      if (!titulo || !contenido || !tipo) {
        return res.status(400).json({
          mensaje: "Título, contenido y tipo son obligatorios",
        });
      }

      const tiposPermitidos = ["NOTICIA", "PUBLICACION"];

      if (!tiposPermitidos.includes(tipo)) {
        return res.status(400).json({
          mensaje: "El tipo debe ser NOTICIA o PUBLICACION",
        });
      }

      if (publicada !== undefined && typeof publicada !== "boolean") {
        return res.status(400).json({
          mensaje: "El campo publicada debe ser true o false",
        });
      }

      const autor = await prisma.usuario.findUnique({
        where: {
          id: req.usuario.id,
        },
        select: {
          id: true,
          nombre: true,
          correo: true,
          rol: true,
          activo: true,
        },
      });

      if (!autor) {
        return res.status(404).json({
          mensaje: "El usuario director no existe",
        });
      }

      if (!autor.activo) {
        return res.status(403).json({
          mensaje: "El usuario director está desactivado",
        });
      }

      if (autor.rol !== "DIRECTOR") {
        return res.status(403).json({
          mensaje: "Solo un director puede crear publicaciones",
        });
      }

      const publicacion = await prisma.publicacion.create({
        data: {
          titulo,
          contenido,
          imagenUrl: imagenUrl || null,
          tipo,
          publicada: publicada ?? false,
          autorId: req.usuario.id,
        },
        include: {
          autor: {
            select: {
              id: true,
              nombre: true,
              correo: true,
            },
          },
        },
      });

      return res.status(201).json({
        mensaje: publicacion.publicada
          ? "Publicación creada y publicada correctamente"
          : "Publicación guardada como borrador correctamente",
        publicacion,
      });
    } catch (error) {
      console.error("Error al crear publicación:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| LISTAR PUBLICACIONES
|--------------------------------------------------------------------------
| El DIRECTOR puede ver publicaciones publicadas y borradores.
|
| Filtros opcionales:
| ?tipo=NOTICIA
| ?publicada=true
|--------------------------------------------------------------------------
*/
router.get(
  "/publicaciones",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const { tipo, publicada } = req.query;

      const filtros = {};

      if (tipo !== undefined && tipo !== "") {
        const tipoNormalizado = tipo.trim().toUpperCase();

        const tiposPermitidos = ["NOTICIA", "PUBLICACION"];

        if (!tiposPermitidos.includes(tipoNormalizado)) {
          return res.status(400).json({
            mensaje: "El tipo debe ser NOTICIA o PUBLICACION",
          });
        }

        filtros.tipo = tipoNormalizado;
      }

      if (publicada !== undefined && publicada !== "") {
        if (!["true", "false"].includes(publicada)) {
          return res.status(400).json({
            mensaje: "El filtro publicada debe ser true o false",
          });
        }

        filtros.publicada = publicada === "true";
      }

      const publicaciones = await prisma.publicacion.findMany({
        where: filtros,
        include: {
          autor: {
            select: {
              id: true,
              nombre: true,
              correo: true,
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
      console.error("Error al listar publicaciones:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| EDITAR PUBLICACIÓN
|--------------------------------------------------------------------------
*/
router.patch(
  "/publicaciones/:id",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const publicacionId = Number(req.params.id);

      let { titulo, contenido, imagenUrl, tipo } = req.body;

      if (!Number.isInteger(publicacionId) || publicacionId <= 0) {
        return res.status(400).json({
          mensaje: "El ID de la publicación no es válido",
        });
      }

      titulo = titulo?.trim();
      contenido = contenido?.trim();
      imagenUrl = imagenUrl?.trim();
      tipo = tipo?.trim().toUpperCase();

      if (!titulo || !contenido || !tipo) {
        return res.status(400).json({
          mensaje: "Título, contenido y tipo son obligatorios",
        });
      }

      const tiposPermitidos = ["NOTICIA", "PUBLICACION"];

      if (!tiposPermitidos.includes(tipo)) {
        return res.status(400).json({
          mensaje: "El tipo debe ser NOTICIA o PUBLICACION",
        });
      }

      const publicacionExistente = await prisma.publicacion.findUnique({
        where: {
          id: publicacionId,
        },
      });

      if (!publicacionExistente) {
        return res.status(404).json({
          mensaje: "La publicación no existe",
        });
      }

      const publicacion = await prisma.publicacion.update({
        where: {
          id: publicacionId,
        },
        data: {
          titulo,
          contenido,
          imagenUrl: imagenUrl || null,
          tipo,
        },
        include: {
          autor: {
            select: {
              id: true,
              nombre: true,
              correo: true,
            },
          },
        },
      });

      return res.json({
        mensaje: "Publicación actualizada correctamente",
        publicacion,
      });
    } catch (error) {
      console.error("Error al editar publicación:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| PUBLICAR O DESPUBLICAR
|--------------------------------------------------------------------------
*/
router.patch(
  "/publicaciones/:id/estado",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const publicacionId = Number(req.params.id);
      const { publicada } = req.body;

      if (!Number.isInteger(publicacionId) || publicacionId <= 0) {
        return res.status(400).json({
          mensaje: "El ID de la publicación no es válido",
        });
      }

      if (typeof publicada !== "boolean") {
        return res.status(400).json({
          mensaje: "El campo publicada debe ser true o false",
        });
      }

      const publicacionExistente = await prisma.publicacion.findUnique({
        where: {
          id: publicacionId,
        },
      });

      if (!publicacionExistente) {
        return res.status(404).json({
          mensaje: "La publicación no existe",
        });
      }

      const publicacion = await prisma.publicacion.update({
        where: {
          id: publicacionId,
        },
        data: {
          publicada,
        },
        include: {
          autor: {
            select: {
              id: true,
              nombre: true,
              correo: true,
            },
          },
        },
      });

      return res.json({
        mensaje: publicada
          ? "Publicación publicada correctamente"
          : "Publicación cambiada a borrador correctamente",
        publicacion,
      });
    } catch (error) {
      console.error("Error al cambiar estado de publicación:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| ELIMINAR PUBLICACIÓN
|--------------------------------------------------------------------------
*/
router.delete(
  "/publicaciones/:id",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  async (req, res) => {
    try {
      const publicacionId = Number(req.params.id);

      if (!Number.isInteger(publicacionId) || publicacionId <= 0) {
        return res.status(400).json({
          mensaje: "El ID de la publicación no es válido",
        });
      }

      const publicacionExistente = await prisma.publicacion.findUnique({
        where: {
          id: publicacionId,
        },
      });

      if (!publicacionExistente) {
        return res.status(404).json({
          mensaje: "La publicación no existe",
        });
      }

      await prisma.publicacion.delete({
        where: {
          id: publicacionId,
        },
      });

      return res.json({
        mensaje: "Publicación eliminada correctamente",
      });
    } catch (error) {
      console.error("Error al eliminar publicación:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);
/*
|--------------------------------------------------------------------------
| SUBIR IMAGEN PARA PUBLICACIÓN
|--------------------------------------------------------------------------
*/

router.post(
  "/publicaciones/imagen",
  verificarToken,
  autorizarRoles("DIRECTOR"),
  subirImagen.single("imagen"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        mensaje: "Debes seleccionar una imagen",
      });
    }

    const imagenUrl = `${req.protocol}://${req.get("host")}/uploads/${
      req.file.filename
    }`;

    return res.status(201).json({
      mensaje: "Imagen subida correctamente",
      imagenUrl,
    });
  },
);

module.exports = router;
