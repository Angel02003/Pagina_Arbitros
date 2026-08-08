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

        <input
          id="contrasena"
          name="contrasena"
          type="password"
          value={formulario.contrasena}
          onChange={manejarCambio}
          placeholder="Ingresa tu contraseña"
          autoComplete="current-password"
          required
        />

        <button className="boton" type="submit" disabled={cargando}>
          {cargando ? "Ingresando..." : "Ingresar"}
        </button>

        <Link className="volver" to="/">
          Volver al inicio
        </Link>
      </form>
    </div>
  );
}

export default Login;
