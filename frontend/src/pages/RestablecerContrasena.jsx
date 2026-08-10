import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";

function RestablecerContrasena() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [contrasena, setContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");

  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState("");
  const [validando, setValidando] = useState(true);
  const [tokenValido, setTokenValido] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [actualizada, setActualizada] = useState(false);

  useEffect(() => {
    const validarToken = async () => {
      if (!token) {
        setTipoMensaje("error");
        setMensaje("Este enlace no es válido.");
        setValidando(false);
        return;
      }

      try {
        await api.get(
          `/auth/validar-token-recuperacion/${encodeURIComponent(token)}`,
        );
        setTokenValido(true);
      } catch (error) {
        setTipoMensaje("error");
        setMensaje(
          error.response?.data?.mensaje ||
            "Este enlace no es válido o ya expiró.",
        );
      } finally {
        setValidando(false);
      }
    };

    validarToken();
  }, [token]);

  const guardarNuevaContrasena = async (event) => {
    event.preventDefault();

    setMensaje("");

    if (contrasena.length < 8) {
      setTipoMensaje("error");
      setMensaje("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (contrasena !== confirmarContrasena) {
      setTipoMensaje("error");
      setMensaje("Las contraseñas no coinciden.");
      return;
    }

    try {
      setGuardando(true);

      const respuesta = await api.post("/auth/restablecer-contrasena", {
        token,
        contrasena,
      });

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);
      setActualizada(true);
      setTokenValido(false);
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje || "No se pudo cambiar la contraseña.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="login-contenedor">
      <Link className="volver-login-superior" to="/login">
        ← Volver
      </Link>

      <form className="login-formulario" onSubmit={guardarNuevaContrasena}>
        <h1>Crear nueva contraseña</h1>

        {validando && <p>Comprobando enlace...</p>}

        {mensaje && (
          <div
            className={
              tipoMensaje === "exito" ? "mensaje-exito" : "mensaje-error"
            }
          >
            {mensaje}
          </div>
        )}

        {!validando && tokenValido && (
          <>
            <p>Escribe tu nueva contraseña.</p>

            <label htmlFor="nuevaContrasena">Nueva contraseña</label>

            <div className="campo-contrasena">
              <input
                id="nuevaContrasena"
                type={mostrarContrasena ? "text" : "password"}
                value={contrasena}
                onChange={(event) => setContrasena(event.target.value)}
                placeholder="Mínimo 8 caracteres"
                minLength="8"
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="boton-ver-contrasena"
                onClick={() => setMostrarContrasena(!mostrarContrasena)}
                aria-label={
                  mostrarContrasena
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
                title={
                  mostrarContrasena
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
              >
                {mostrarContrasena ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="icono-ojo"
                  >
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.11 1 12c.92-2.17 2.36-4.09 4.18-5.56" />
                    <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.89 11 8a11.8 11.8 0 0 1-2.16 3.19" />
                    <path d="M14.12 14.12A3 3 0 1 1 9.88 9.88" />
                    <path d="M1 1l22 22" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="icono-ojo"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            <label htmlFor="confirmarNuevaContrasena">
              Repetir nueva contraseña
            </label>

            <div className="campo-contrasena">
              <input
                id="confirmarNuevaContrasena"
                type={mostrarConfirmacion ? "text" : "password"}
                value={confirmarContrasena}
                onChange={(event) => setConfirmarContrasena(event.target.value)}
                placeholder="Escribe nuevamente la contraseña"
                minLength="8"
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="boton-ver-contrasena"
                onClick={() => setMostrarConfirmacion(!mostrarConfirmacion)}
                aria-label={
                  mostrarConfirmacion
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
                title={
                  mostrarConfirmacion
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
              >
                {mostrarConfirmacion ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="icono-ojo"
                  >
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.11 1 12c.92-2.17 2.36-4.09 4.18-5.56" />
                    <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.89 11 8a11.8 11.8 0 0 1-2.16 3.19" />
                    <path d="M14.12 14.12A3 3 0 1 1 9.88 9.88" />
                    <path d="M1 1l22 22" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="icono-ojo"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            <button className="boton" type="submit" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar nueva contraseña"}
            </button>
          </>
        )}

        {actualizada && (
          <Link className="boton" to="/login">
            Iniciar sesión
          </Link>
        )}
      </form>
    </div>
  );
}

export default RestablecerContrasena;
