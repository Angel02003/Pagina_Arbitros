import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [formulario, setFormulario] = useState({
    correo: "",
    contrasena: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mostrarContrasena, setMostrarContrasena] = useState(false);

  const manejarCambio = (event) => {
    const { name, value } = event.target;

    setFormulario((datosAnteriores) => ({
      ...datosAnteriores,
      [name]: value,
    }));
  };

  const iniciarSesion = async (event) => {
    event.preventDefault();

    setMensaje("");
    setCargando(true);

    try {
      const respuesta = await api.post("/auth/login", formulario);

      const { token, usuario } = respuesta.data;

      localStorage.setItem("token", token);
      localStorage.setItem("usuario", JSON.stringify(usuario));

      if (usuario.rol === "DIRECTOR") {
        navigate("/director");
        return;
      }

      if (usuario.rol === "ARBITRO") {
        navigate("/arbitro");
        return;
      }

      if (usuario.rol === "MESA") {
        navigate("/mesa");
        return;
      }

      setMensaje("El usuario no tiene un rol válido");
    } catch (error) {
      setMensaje(
        error.response?.data?.mensaje || "No se pudo conectar con el servidor",
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-contenedor">
      <Link className="volver-login-superior" to="/">
        ← Volver al inicio
      </Link>

      <form className="login-formulario" onSubmit={iniciarSesion}>
        <h1>Iniciar sesión</h1>

        <p>Ingresa con la cuenta creada por el director.</p>

        {mensaje && <div className="mensaje-error">{mensaje}</div>}

        <label htmlFor="correo">Correo electrónico</label>

        <input
          id="correo"
          name="correo"
          type="email"
          value={formulario.correo}
          onChange={manejarCambio}
          placeholder="correo@ejemplo.cl"
          autoComplete="email"
          required
        />

        <label htmlFor="contrasena">Contraseña</label>

        <div className="campo-contrasena">
          <input
            id="contrasena"
            name="contrasena"
            type={mostrarContrasena ? "text" : "password"}
            value={formulario.contrasena}
            onChange={manejarCambio}
            placeholder="Ingresa tu contraseña"
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            className="boton-ver-contrasena"
            onClick={() => setMostrarContrasena(!mostrarContrasena)}
            aria-label={
              mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            title={
              mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"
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

        <button className="boton" type="submit" disabled={cargando}>
          {cargando ? "Ingresando..." : "Ingresar"}
        </button>

        <div className="recuperar-contrasena-texto">
          <Link to="/recuperar-contrasena">Cambiar contraseña</Link>
        </div>
      </form>
    </div>
  );
}

export default Login;
