import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Inicio() {
  const [publicaciones, setPublicaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarPublicaciones = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await api.get("/publicaciones");

        setPublicaciones(respuesta.data.publicaciones || []);
      } catch (errorPeticion) {
        console.error("Error al cargar publicaciones:", errorPeticion);

        setError("No se pudieron cargar las publicaciones.");
      } finally {
        setCargando(false);
      }
    };

    cargarPublicaciones();
  }, []);

  return (
    <div>
      <header className="encabezado">
        <div>
          <h1>Sistema de Árbitros</h1>
          <p>Gestión de campeonatos, partidos y designaciones</p>
        </div>

        <Link className="boton boton-claro" to="/login">
          Iniciar sesión
        </Link>
      </header>

      <main className="contenido">
        <section className="portada">
          <span className="etiqueta">Información oficial</span>

          <h2>Noticias y publicaciones arbitrales</h2>

          <p>
            En esta página se publicarán noticias, comunicados, capacitaciones y
            avisos relacionados con árbitros y campeonatos.
          </p>
        </section>

        <section>
          <h2>Últimas publicaciones</h2>

          {cargando ? (
            <p>Cargando publicaciones...</p>
          ) : error ? (
            <p className="mensaje-error">{error}</p>
          ) : publicaciones.length === 0 ? (
            <p>No hay publicaciones disponibles por el momento.</p>
          ) : (
            <div className="tarjetas">
              {publicaciones.map((publicacion) => (
                <article className="tarjeta" key={publicacion.id}>
                  {publicacion.imagenUrl && (
                    <img
                      src={publicacion.imagenUrl}
                      alt={publicacion.titulo}
                      className="imagen-publicacion"
                    />
                  )}

                  <div className="contenido-publicacion">
                    <span className="tipo">
                      {publicacion.tipo === "NOTICIA"
                        ? "NOTICIA"
                        : "PUBLICACIÓN"}
                    </span>

                    <h3>{publicacion.titulo}</h3>

                    <p>{publicacion.contenido}</p>

                    <small>
                      Publicado por {publicacion.autor?.nombre || "Director"}
                    </small>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Inicio;
