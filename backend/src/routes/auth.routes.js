const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const prisma = require("../prisma");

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
| INICIO DE SESIÓN
|--------------------------------------------------------------------------
*/

router.post("/login", async (req, res) => {
  try {
    let { correo, contrasena } = req.body;

    correo = correo?.trim().toLowerCase();

    if (!correo || !contrasena) {
      return res.status(400).json({
        mensaje: "El correo y la contraseña son obligatorios",
      });
    }

    const usuario = await prisma.usuario.findUnique({
      where: {
        correo,
      },
    });

    if (!usuario) {
      return res.status(401).json({
        mensaje: "Correo o contraseña incorrectos",
      });
    }

    if (!usuario.activo) {
      return res.status(403).json({
        mensaje: "La cuenta se encuentra desactivada",
      });
    }

    if (!usuario.correoVerificadoEn) {
      return res.status(403).json({
        mensaje:
          "Debes verificar tu correo electrónico antes de iniciar sesión.",
      });
    }

    const contrasenaCorrecta = await bcrypt.compare(
      contrasena,
      usuario.contrasenaHash,
    );

    if (!contrasenaCorrecta) {
      return res.status(401).json({
        mensaje: "Correo o contraseña incorrectos",
      });
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        correo: usuario.correo,
        rol: usuario.rol,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "8h",
      },
    );

    return res.status(200).json({
      mensaje: "Inicio de sesión correcto",

      token,

      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);

    return res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
});

/*
|--------------------------------------------------------------------------
| SOLICITAR CAMBIO DE CONTRASEÑA
|--------------------------------------------------------------------------
*/

router.post("/recuperar-contrasena", async (req, res) => {
  try {
    let { correo } = req.body;

    correo = correo?.trim().toLowerCase();

    if (!correo) {
      return res.status(400).json({
        mensaje: "Debes ingresar tu correo electrónico.",
      });
    }

    const usuario = await prisma.usuario.findUnique({
      where: {
        correo,
      },
    });

    const respuestaGenerica = {
      mensaje:
        "Si el correo está registrado, recibirás un mensaje para crear una nueva contraseña.",
    };

    /*
    No informamos si la cuenta existe.
    */

    if (!usuario || !usuario.activo) {
      return res.status(200).json(respuestaGenerica);
    }

    /*
    Generar token aleatorio.
    */

    const token = crypto.randomBytes(32).toString("hex");

    /*
    Guardamos únicamente el hash del token.
    */

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    /*
    El enlace dura 30 minutos.
    */

    const expiraEn = new Date(Date.now() + 30 * 60 * 1000);

    /*
    Invalidar enlaces anteriores.
    */

    await prisma.recuperacionContrasena.updateMany({
      where: {
        usuarioId: usuario.id,
        usado: false,
      },

      data: {
        usado: true,
      },
    });

    /*
    Crear nuevo enlace.
    */

    const recuperacion = await prisma.recuperacionContrasena.create({
      data: {
        tokenHash,
        expiraEn,
        usuarioId: usuario.id,
      },
    });

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    const enlace = `${frontendUrl}/restablecer-contrasena?token=${encodeURIComponent(
      token,
    )}`;

    /*
    Enviar correo.
    */

    try {
      await transporter.sendMail({
        from: `"Sistema de Árbitros" <${process.env.GMAIL_USER}>`,

        to: usuario.correo,

        subject: "Cambiar contraseña",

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
                Cambiar contraseña
              </h2>

              <p>
                Hola <strong>${usuario.nombre}</strong>:
              </p>

              <p>
                Solicitaste cambiar tu contraseña.
              </p>

              <p>
                Presiona el siguiente botón para crear
                una nueva contraseña.
              </p>

              <div
                style="
                  margin: 30px 0;
                  text-align: center;
                "
              >

                <a
                  href="${enlace}"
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
                  CREAR NUEVA CONTRASEÑA
                </a>

              </div>

              <p>
                Este enlace estará disponible durante
                <strong>30 minutos</strong>.
              </p>

              <p
                style="
                  color: #667386;
                  font-size: 14px;
                "
              >
                Si no solicitaste este cambio,
                puedes ignorar este correo.
              </p>

            </div>

          </div>
        `,
      });
    } catch (errorCorreo) {
      /*
      Si el correo falla, invalidamos el enlace.
      */

      await prisma.recuperacionContrasena.update({
        where: {
          id: recuperacion.id,
        },

        data: {
          usado: true,
        },
      });

      console.error("Error al enviar correo de recuperación:", errorCorreo);

      return res.status(500).json({
        mensaje: "No se pudo enviar el correo. Inténtalo nuevamente.",
      });
    }

    return res.status(200).json(respuestaGenerica);
  } catch (error) {
    console.error("Error al solicitar cambio de contraseña:", error);

    return res.status(500).json({
      mensaje: "No se pudo procesar la solicitud.",
    });
  }
});

/*
|--------------------------------------------------------------------------
| VALIDAR ENLACE
|--------------------------------------------------------------------------
*/

router.get("/validar-token-recuperacion/:token", async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({
        mensaje: "Este enlace no es válido.",
      });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const recuperacion = await prisma.recuperacionContrasena.findUnique({
      where: {
        tokenHash,
      },
    });

    if (!recuperacion) {
      return res.status(400).json({
        mensaje: "Este enlace no es válido.",
      });
    }

    if (recuperacion.usado) {
      return res.status(400).json({
        mensaje: "Este enlace ya fue utilizado. Solicita uno nuevo.",
      });
    }

    if (recuperacion.expiraEn < new Date()) {
      return res.status(400).json({
        mensaje: "Este enlace ha expirado. Solicita uno nuevo.",
      });
    }

    return res.status(200).json({
      mensaje: "Enlace válido.",
    });
  } catch (error) {
    console.error("Error al validar enlace:", error);

    return res.status(500).json({
      mensaje: "Error interno del servidor.",
    });
  }
});

/*
|--------------------------------------------------------------------------
| GUARDAR NUEVA CONTRASEÑA
|--------------------------------------------------------------------------
*/

router.post("/restablecer-contrasena", async (req, res) => {
  try {
    const { token, contrasena } = req.body;

    if (!token || !contrasena) {
      return res.status(400).json({
        mensaje: "Debes ingresar una nueva contraseña.",
      });
    }

    if (contrasena.length < 8) {
      return res.status(400).json({
        mensaje: "La contraseña debe tener al menos 8 caracteres.",
      });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const recuperacion = await prisma.recuperacionContrasena.findUnique({
      where: {
        tokenHash,
      },

      include: {
        usuario: true,
      },
    });

    if (!recuperacion) {
      return res.status(400).json({
        mensaje: "Este enlace no es válido.",
      });
    }

    if (recuperacion.usado) {
      return res.status(400).json({
        mensaje: "Este enlace ya fue utilizado.",
      });
    }

    if (recuperacion.expiraEn < new Date()) {
      return res.status(400).json({
        mensaje: "Este enlace ha expirado.",
      });
    }

    if (!recuperacion.usuario.activo) {
      return res.status(403).json({
        mensaje: "La cuenta se encuentra desactivada.",
      });
    }

    /*
      Crear hash de la nueva contraseña.
      */

    const contrasenaHash = await bcrypt.hash(contrasena, 10);

    /*
      Actualizamos la contraseña y desactivamos
      todos los enlaces pendientes.
      */

    await prisma.$transaction([
      prisma.usuario.update({
        where: {
          id: recuperacion.usuarioId,
        },

        data: {
          contrasenaHash,
        },
      }),

      prisma.recuperacionContrasena.updateMany({
        where: {
          usuarioId: recuperacion.usuarioId,
          usado: false,
        },

        data: {
          usado: true,
        },
      }),
    ]);

    return res.status(200).json({
      mensaje: "Contraseña actualizada correctamente.",
    });
  } catch (error) {
    console.error("Error al guardar nueva contraseña:", error);

    return res.status(500).json({
      mensaje: "No se pudo cambiar la contraseña.",
    });
  }
});

/*
|--------------------------------------------------------------------------
| VERIFICAR CORREO ELECTRÓNICO
|--------------------------------------------------------------------------
*/

router.post("/verificar-correo", async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        mensaje: "El token de verificación es obligatorio.",
      });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const verificacion = await prisma.verificacionCorreo.findUnique({
      where: {
        tokenHash,
      },

      include: {
        usuario: true,
      },
    });

    if (!verificacion) {
      return res.status(400).json({
        mensaje: "El enlace de verificación no es válido.",
      });
    }

    if (verificacion.usado) {
      return res.status(400).json({
        mensaje: "Este enlace ya fue utilizado.",
      });
    }

    if (verificacion.expiraEn < new Date()) {
      return res.status(400).json({
        mensaje: "Este enlace de verificación ha expirado.",
      });
    }

    if (!verificacion.usuario.activo) {
      return res.status(403).json({
        mensaje: "La cuenta se encuentra desactivada.",
      });
    }

    await prisma.$transaction([
      prisma.usuario.update({
        where: {
          id: verificacion.usuarioId,
        },

        data: {
          correoVerificadoEn: new Date(),
        },
      }),

      prisma.verificacionCorreo.updateMany({
        where: {
          usuarioId: verificacion.usuarioId,
          usado: false,
        },

        data: {
          usado: true,
        },
      }),
    ]);

    return res.status(200).json({
      mensaje: "Correo verificado correctamente.",
    });
  } catch (error) {
    console.error("Error al verificar correo:", error);

    return res.status(500).json({
      mensaje: "No se pudo verificar el correo.",
    });
  }
});

module.exports = router;
