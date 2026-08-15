import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";

function VerificarCorreo() {
  const [searchParams] = useSearchParams();

  const [estado, setEstado] = useState("verificando");
  const [mensaje, setMensaje] = useState("Verificando tu correo...");

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setEstado("error");
      setMensaje("El enlace de verificación no es válido.");
      return;
    }

    const verificarCorreo = async () => {
      try {
        const respuesta = await fetch(
          "http://localhost:3000/api/auth/verificar-correo",
          {
            method: "POST",

            headers: {
              "Content-Type": "application/json",
            },

            body: JSON.stringify({
              token,
            }),
          },
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          setEstado("error");
          setMensaje(datos.mensaje || "No se pudo verificar el correo.");
          return;
        }

        setEstado("correcto");
        setMensaje("Tu correo fue verificado correctamente.");
      } catch (error) {
        console.error("Error al verificar correo:", error);

        setEstado("error");
        setMensaje(
          "No se pudo conectar con el servidor. Inténtalo nuevamente.",
        );
      }
    };

    verificarCorreo();
  }, [searchParams]);

  return (
    <main className="pagina-verificar-correo">
      <section className="tarjeta-verificar-correo">
        <h1>Verificación de correo</h1>

        <p>{mensaje}</p>

        {estado === "correcto" && (
          <Link to="/login" className="boton-verificar-correo">
            Ir a iniciar sesión
          </Link>
        )}

        {estado === "error" && (
          <Link to="/login" className="boton-verificar-correo">
            Volver al inicio de sesión
          </Link>
        )}
      </section>
    </main>
  );
}

export default VerificarCorreo;
