import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function PanelArbitro() {
  const navigate = useNavigate();

  const usuarioGuardado = localStorage.getItem("usuario");
  const usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

  const fechaActual = new Date();

  const [seccion, setSeccion] = useState("designaciones");

  const [mes, setMes] = useState(fechaActual.getMonth() + 1);
  const [anio, setAnio] = useState(fechaActual.getFullYear());
  const [fechaProgramacion, setFechaProgramacion] = useState("");

  const [designaciones, setDesignaciones] = useState([]);
  const [resumen, setResumen] = useState(null);

  const [programacion, setProgramacion] = useState([]);

  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(true);
  const [cargandoProgramacion, setCargandoProgramacion] = useState(false);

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

  /*
  |--------------------------------------------------------------------------
  | MIS DESIGNACIONES Y RESUMEN
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const cargarInformacion = async () => {
      try {
        setCargando(true);
        setMensaje("");

        const [respuestaDesignaciones, respuestaResumen] = await Promise.all([
          api.get(`/personal/designaciones?mes=${mes}&anio=${anio}`),
          api.get(`/personal/resumen-mensual?mes=${mes}&anio=${anio}`),
        ]);

        setDesignaciones(respuestaDesignaciones.data.designaciones || []);
        setResumen(respuestaResumen.data);
      } catch (error) {
        setMensaje(
          error.response?.data?.mensaje || "No se pudo cargar la información",
        );

        setDesignaciones([]);
        setResumen(null);
      } finally {
        setCargando(false);
      }
    };

    cargarInformacion();
  }, [mes, anio]);

  /*
  |--------------------------------------------------------------------------
  | PROGRAMACIÓN ARBITRAL
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (seccion !== "programacion") {
      return;
    }

    const cargarProgramacion = async () => {
      try {
        setCargandoProgramacion(true);
        setMensaje("");

        const respuesta = await api.get("/director/programacion-arbitral");

        setProgramacion(respuesta.data.programacion || []);
      } catch (error) {
        setMensaje(
          error.response?.data?.mensaje ||
            "No se pudo cargar la programación arbitral",
        );

        setProgramacion([]);
      } finally {
        setCargandoProgramacion(false);
      }
    };

    cargarProgramacion();
  }, [seccion]);

  /*
  |--------------------------------------------------------------------------
  | FILTRAR PROGRAMACIÓN POR MES, AÑO Y FECHA EXACTA
  |--------------------------------------------------------------------------
  */

  const manejarFechaProgramacion = (event) => {
    const valor = event.target.value;

    setFechaProgramacion(valor);

    if (valor) {
      const [anioSeleccionado, mesSeleccionado] = valor.split("-");

      setAnio(Number(anioSeleccionado));
      setMes(Number(mesSeleccionado));
    }
  };

  const programacionFiltrada = programacion.filter((partido) => {
    const fechaPartido = new Date(partido.fecha);

    const coincideMes =
      fechaPartido.getUTCMonth() + 1 === Number(mes) &&
      fechaPartido.getUTCFullYear() === Number(anio);

    if (!coincideMes) {
      return false;
    }

    if (!fechaProgramacion) {
      return true;
    }

    const fechaPartidoISO = fechaPartido.toISOString().slice(0, 10);

    return fechaPartidoISO === fechaProgramacion;
  });

  /*
  |--------------------------------------------------------------------------
  | AGRUPAR PROGRAMACIÓN POR FECHA
  |--------------------------------------------------------------------------
  */

  const programacionPorFecha = programacionFiltrada.reduce(
    (resultado, partido) => {
      const fecha = new Date(partido.fecha).toLocaleDateString("es-CL", {
        timeZone: "UTC",
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

      if (!resultado[fecha]) {
        resultado[fecha] = [];
      }

      resultado[fecha].push(partido);

      return resultado;
    },
    {},
  );

  /*
  |--------------------------------------------------------------------------
  | CERRAR SESIÓN
  |--------------------------------------------------------------------------
  */

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    navigate("/login");
  };

  return (
    <div className="panel">
      <header className="panel-encabezado">
        <div>
          <h1>Panel del Árbitro</h1>
          <p>Bienvenido, {usuario?.nombre}</p>
        </div>

        <button
          className="boton boton-rojo"
          type="button"
          onClick={cerrarSesion}
        >
          Cerrar sesión
        </button>
      </header>

      <main className="panel-contenido">
        {/* MENÚ */}

        <section className="menu-personal">
          <button
            type="button"
            className={
              seccion === "designaciones"
                ? "boton boton-personal-activo"
                : "boton boton-secundario"
            }
            onClick={() => setSeccion("designaciones")}
          >
            Mis designaciones
          </button>

          <button
            type="button"
            className={
              seccion === "programacion"
                ? "boton boton-personal-activo"
                : "boton boton-secundario"
            }
            onClick={() => setSeccion("programacion")}
          >
            Programación arbitral
          </button>
        </section>

        {/* FILTROS */}

        <section className="barra-filtros">
          <div>
            <h2>
              {seccion === "designaciones"
                ? "Mis designaciones"
                : "Programación arbitral"}
            </h2>

            <p>
              {seccion === "designaciones"
                ? "Consulta tus partidos y pagos correspondientes al mes seleccionado."
                : "Consulta la programación completa de árbitros y personal de mesa."}
            </p>
          </div>

          <div className="filtros-fecha">
            <div>
              <label htmlFor="mes">Mes</label>

              <select
                id="mes"
                value={mes}
                onChange={(event) => setMes(Number(event.target.value))}
              >
                {nombresMeses.map((nombreMes, indice) => (
                  <option key={nombreMes} value={indice + 1}>
                    {nombreMes}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="anio">Año</label>

              <input
                id="anio"
                type="number"
                min="2020"
                max="2040"
                value={anio}
                onChange={(event) => setAnio(Number(event.target.value))}
              />
            </div>

            {seccion === "programacion" && (
              <div>
                <label htmlFor="fechaProgramacion">Fecha exacta</label>

                <input
                  id="fechaProgramacion"
                  type="date"
                  value={fechaProgramacion}
                  onChange={manejarFechaProgramacion}
                />

                {fechaProgramacion && (
                  <button
                    className="boton-limpiar-fecha"
                    type="button"
                    onClick={() => setFechaProgramacion("")}
                  >
                    Limpiar
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {mensaje && <div className="mensaje-error">{mensaje}</div>}

        {/* MIS DESIGNACIONES */}

        {seccion === "designaciones" && (
          <>
            {cargando && <p>Cargando información...</p>}

            {!cargando && (
              <>
                <section className="contenedor-tabla">
                  <table className="tabla-datos">
                    <thead>
                      <tr>
                        <th>Campeonato</th>
                        <th>Equipo local</th>
                        <th>Equipo visita</th>
                        <th>Categoría</th>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Lugar</th>
                        <th>Estado</th>
                        <th>Valor</th>
                        <th>Observación</th>
                      </tr>
                    </thead>

                    <tbody>
                      {designaciones.length === 0 ? (
                        <tr>
                          <td colSpan="10" className="tabla-vacia">
                            No tienes designaciones en {nombresMeses[mes - 1]}{" "}
                            de {anio}.
                          </td>
                        </tr>
                      ) : (
                        designaciones.map((designacion) => {
                          const partido = designacion.partido;

                          return (
                            <tr key={designacion.id}>
                              <td>{partido.campeonato.nombre}</td>

                              <td>{partido.equipoLocal}</td>

                              <td>{partido.equipoVisita}</td>

                              <td>{partido.categoria || "Sin categoría"}</td>

                              <td>
                                {new Date(partido.fecha).toLocaleDateString(
                                  "es-CL",
                                  {
                                    timeZone: "UTC",
                                  },
                                )}
                              </td>

                              <td>{partido.hora}</td>

                              <td>{partido.lugar || "No informado"}</td>

                              <td>
                                <span
                                  className={`estado estado-${partido.estado.toLowerCase()}`}
                                >
                                  {partido.estado}
                                </span>
                              </td>

                              <td>
                                $
                                {designacion.valorAplicado.toLocaleString(
                                  "es-CL",
                                )}
                              </td>

                              <td>
                                {designacion.observacion || "Sin observaciones"}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </section>

                <section className="resumen-mensual">
                  <h2>
                    Resumen de {nombresMeses[mes - 1]} de {anio}
                  </h2>

                  <div className="contenedor-tabla">
                    <table className="tabla-datos tabla-resumen">
                      <thead>
                        <tr>
                          <th>Persona</th>
                          <th>Rol</th>
                          <th>Campeonato</th>
                          <th>Partidos</th>
                          <th>Valor unitario</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>

                      <tbody>
                        {resumen?.detalle?.length > 0 ? (
                          <>
                            {resumen.detalle.map((item) => (
                              <tr
                                key={`${item.campeonatoId}-${item.valorUnitario}`}
                              >
                                <td>{resumen.persona.nombre}</td>

                                <td>{resumen.persona.rol}</td>

                                <td>{item.campeonato}</td>

                                <td>{item.partidos}</td>

                                <td>
                                  ${item.valorUnitario.toLocaleString("es-CL")}
                                </td>

                                <td>
                                  ${item.subtotal.toLocaleString("es-CL")}
                                </td>
                              </tr>
                            ))}

                            <tr className="fila-total">
                              <td>Total {nombresMeses[mes - 1]}</td>

                              <td></td>

                              <td>Todos</td>

                              <td>{resumen.totalPartidos}</td>

                              <td></td>

                              <td>
                                ${resumen.totalMensual.toLocaleString("es-CL")}
                              </td>
                            </tr>
                          </>
                        ) : (
                          <tr>
                            <td colSpan="6" className="tabla-vacia">
                              No existen pagos registrados para este mes.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </>
        )}

        {/* PROGRAMACIÓN ARBITRAL */}

        {seccion === "programacion" && (
          <>
            {cargandoProgramacion ? (
              <p>Cargando programación arbitral...</p>
            ) : Object.keys(programacionPorFecha).length === 0 ? (
              <div className="tabla-vacia programacion-vacia">
                {fechaProgramacion
                  ? "No existen partidos programados para la fecha seleccionada."
                  : `No existen partidos programados para ${
                      nombresMeses[mes - 1]
                    } de ${anio}.`}
              </div>
            ) : (
              Object.entries(programacionPorFecha).map(
                ([fecha, partidosFecha]) => (
                  <section className="programacion-dia" key={fecha}>
                    <div className="programacion-fecha">
                      <h2>{fecha}</h2>
                    </div>

                    <div className="contenedor-tabla">
                      <table className="tabla-datos tabla-programacion">
                        <thead>
                          <tr>
                            <th>Horario</th>
                            <th>Categoría</th>
                            <th>Competencia</th>
                            <th>Equipo local</th>
                            <th>Equipo visita</th>
                            <th>Árbitro 1</th>
                            <th>Árbitro 2</th>
                            <th>Mesa 1</th>
                            <th>Mesa 2</th>
                          </tr>
                        </thead>

                        <tbody>
                          {partidosFecha.map((partido) => (
                            <tr key={partido.id}>
                              <td>
                                <strong>{partido.hora || "-"}</strong>
                              </td>

                              <td>{partido.categoria || "Sin categoría"}</td>

                              <td>
                                {partido.campeonato?.nombre || "Sin campeonato"}
                              </td>

                              <td>{partido.equipoLocal}</td>

                              <td>{partido.equipoVisita}</td>

                              <td>
                                {partido.arbitros?.[0]?.nombre ||
                                  "Sin designar"}
                              </td>

                              <td>
                                {partido.arbitros?.[1]?.nombre ||
                                  "Sin designar"}
                              </td>

                              <td>
                                {partido.mesas?.[0]?.nombre || "Sin designar"}
                              </td>

                              <td>
                                {partido.mesas?.[1]?.nombre || "Sin designar"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ),
              )
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default PanelArbitro;
