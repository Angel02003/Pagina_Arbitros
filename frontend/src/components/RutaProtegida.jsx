import { Navigate } from "react-router-dom";

function RutaProtegida({ children, rolesPermitidos }) {
  const token = localStorage.getItem("token");
  const usuarioGuardado = localStorage.getItem("usuario");

  if (!token || !usuarioGuardado) {
    return <Navigate to="/login" replace />;
  }

  let usuario;

  try {
    usuario = JSON.parse(usuarioGuardado);
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    return <Navigate to="/login" replace />;
  }

  if (
    Array.isArray(rolesPermitidos) &&
    !rolesPermitidos.includes(usuario.rol)
  ) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default RutaProtegida;
