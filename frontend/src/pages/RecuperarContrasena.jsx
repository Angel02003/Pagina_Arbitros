import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function RecuperarContrasena() {
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  const solicitarCambio = async (event) => {
    event.preventDefault();

    setMensaje("");
    setCargando(true);

    try {
      const respuesta = await api.post("/auth/recuperar-contrasena", {
        correo,
      });

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);
    } catch (error) {
      setTipoMensaje("error");

      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudo enviar el correo. Inténtalo nuevamente.",
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-contenedor">
      <Link className="volver-login-superior" to="/login">
        ← Volver
      </Link>

      <form className="login-formulario" onSubmit={solicitarCambio}>
        <h1>Cambiar contraseña</h1>

        <p>
          Escribe tu correo y te enviaremos un enlace para crear una nueva
          contraseña.
        </p>

        {mensaje && (
          <div
            className={
              tipoMensaje === "exito" ? "mensaje-exito" : "mensaje-error"
            }
          >
            {mensaje}
          </div>
        )}

        <label htmlFor="correoRecuperacion">Correo electrónico</label>

        <input
          id="correoRecuperacion"
          type="email"
          value={correo}
          onChange={(event) => setCorreo(event.target.value)}
          placeholder="correo@ejemplo.cl"
          autoComplete="email"
          required
        />

        <button className="boton" type="submit" disabled={cargando}>
          {cargando ? "Enviando..." : "Enviar correo"}
        </button>
      </form>
    </div>
  );
}

export default RecuperarContrasena;
