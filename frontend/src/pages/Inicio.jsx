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
        <section className="inicio-hero">
          <div className="inicio-hero-contenido">
            <span className="etiqueta">Información oficial</span>

            <h2>Gestión y comunicación arbitral</h2>

            <p>
              Información oficial, noticias, capacitaciones, campeonatos y
              avisos para árbitros y personal de mesa.
            </p>

            <a className="boton boton-hero" href="#publicaciones">
              Ver publicaciones
            </a>
          </div>

          <div className="inicio-hero-visual">
            <div className="inicio-hero-icono">🏀</div>

            <p>Organización, comunicación y gestión para el cuerpo arbitral.</p>
          </div>
        </section>

        <section className="inicio-servicios">
          <div className="inicio-servicio">
            <div className="inicio-servicio-icono">📰</div>

            <div>
              <h3>Noticias</h3>
              <p>
                Comunicados, novedades e información oficial del cuerpo
                arbitral.
              </p>
            </div>
          </div>

          <div className="inicio-servicio">
            <div className="inicio-servicio-icono">🎓</div>

            <div>
              <h3>Capacitaciones</h3>
              <p>
                Cursos, reuniones, charlas y actividades de formación arbitral.
              </p>
            </div>
          </div>

          <div className="inicio-servicio">
            <div className="inicio-servicio-icono">🏆</div>

            <div>
              <h3>Campeonatos</h3>
              <p>
                Información relacionada con competencias, partidos y
                actividades.
              </p>
            </div>
          </div>
        </section>
        <section id="publicaciones">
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

                    <div className="acciones-publicacion">
                      <button className="boton boton-publicacion" type="button">
                        Leer más
                      </button>
                    </div>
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
