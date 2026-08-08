const jwt = require("jsonwebtoken");

/*
|--------------------------------------------------------------------------
| VERIFICAR TOKEN
|--------------------------------------------------------------------------
| Comprueba que la petición tenga un token JWT válido.
*/
const verificarToken = (req, res, next) => {
  try {
    const encabezadoAutorizacion = req.headers.authorization;

    if (!encabezadoAutorizacion) {
      return res.status(401).json({
        mensaje: "Token no proporcionado",
      });
    }

    const partes = encabezadoAutorizacion.split(" ");

    if (partes.length !== 2 || partes[0] !== "Bearer") {
      return res.status(401).json({
        mensaje: "Formato de token inválido",
      });
    }

    const token = partes[1];

    const datosToken = jwt.verify(token, process.env.JWT_SECRET);

    req.usuario = {
      id: datosToken.id,
      correo: datosToken.correo,
      rol: datosToken.rol,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        mensaje: "El token ha expirado",
      });
    }

    return res.status(401).json({
      mensaje: "Token inválido",
    });
  }
};

/*
|--------------------------------------------------------------------------
| AUTORIZAR ROLES
|--------------------------------------------------------------------------
| Permite entrar solamente a los roles indicados.
*/
const autorizarRoles = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        mensaje: "Usuario no autenticado",
      });
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        mensaje: "No tienes permisos para acceder a esta función",
      });
    }

    next();
  };
};

module.exports = {
  verificarToken,
  autorizarRoles,
};
