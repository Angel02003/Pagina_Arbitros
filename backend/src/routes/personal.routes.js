const express = require("express");
const prisma = require("../prisma");

const {
  verificarToken,
  autorizarRoles,
} = require("../middleware/auth.middleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| MIS DESIGNACIONES
|--------------------------------------------------------------------------
| Acceso para ARBITRO y MESA.
| El usuario se obtiene directamente desde el token.
|
| Filtros opcionales:
| ?mes=8&anio=2026
|--------------------------------------------------------------------------
*/
router.get(
  "/designaciones",
  verificarToken,
  autorizarRoles("ARBITRO", "MESA"),
  async (req, res) => {
    try {
      const usuarioId = req.usuario.id;
      const { mes, anio } = req.query;

      const filtros = {
        usuarioId,
      };

      if (mes !== undefined || anio !== undefined) {
        const mesNumero = Number(mes);
        const anioNumero = Number(anio);

        if (!Number.isInteger(mesNumero) || mesNumero < 1 || mesNumero > 12) {
          return res.status(400).json({
            mensaje: "El mes debe estar entre 1 y 12",
          });
        }

        if (!Number.isInteger(anioNumero) || anioNumero < 2000) {
          return res.status(400).json({
            mensaje: "El año no es válido",
          });
        }

        const fechaInicio = new Date(Date.UTC(anioNumero, mesNumero - 1, 1));

        const fechaFin = new Date(Date.UTC(anioNumero, mesNumero, 1));

        filtros.partido = {
          fecha: {
            gte: fechaInicio,
            lt: fechaFin,
          },
        };
      }

      const designaciones = await prisma.designacion.findMany({
        where: filtros,
        include: {
          partido: {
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
          },
        },
        orderBy: {
          partido: {
            fecha: "asc",
          },
        },
      });

      return res.json({
        cantidad: designaciones.length,
        designaciones,
      });
    } catch (error) {
      console.error("Error al obtener designaciones personales:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

/*
|--------------------------------------------------------------------------
| MI RESUMEN MENSUAL
|--------------------------------------------------------------------------
| Acceso para ARBITRO y MESA.
|
| Ejemplo:
| GET /api/personal/resumen-mensual?mes=8&anio=2026
|--------------------------------------------------------------------------
*/
router.get(
  "/resumen-mensual",
  verificarToken,
  autorizarRoles("ARBITRO", "MESA"),
  async (req, res) => {
    try {
      const usuarioId = req.usuario.id;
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
          mensaje: "Usuario no encontrado",
        });
      }

      if (!usuario.activo) {
        return res.status(403).json({
          mensaje: "La cuenta se encuentra desactivada",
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

      const totalPartidos = detalle.reduce(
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
        totalPartidos,
        totalMensual,
      });
    } catch (error) {
      console.error("Error al generar resumen personal:", error);

      return res.status(500).json({
        mensaje: "Error interno del servidor",
      });
    }
  },
);

module.exports = router;
