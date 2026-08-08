import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function PanelArbitro() {
  const navigate = useNavigate();

  const usuarioGuardado = localStorage.getItem("usuario");
  const usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

  const fechaActual = new Date();

  const [mes, setMes] = useState(fechaActual.getMonth() + 1);
  const [anio, setAnio] = useState(fechaActual.getFullYear());

  const [designaciones, setDesignaciones] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(true);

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
        <section className="barra-filtros">
          <div>
            <h2>Mis designaciones</h2>
            <p>
              Consulta tus partidos y pagos correspondientes al mes
              seleccionado.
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

              <select
                id="anio"
                value={anio}
                onChange={(event) => setAnio(Number(event.target.value))}
              >
                {Array.from(
                  { length: 20 }, // aqui se majean los añios de la pagina
                  (_, indice) => fechaActual.getFullYear() - 2 + indice,
                ).map((anioDisponible) => (
                  <option key={anioDisponible} value={anioDisponible}>
                    {anioDisponible}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {mensaje && <div className="mensaje-error">{mensaje}</div>}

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
                      <td colSpan="9" className="tabla-vacia">
                        No tienes designaciones en {nombresMeses[mes - 1]} de{" "}
                        {anio}.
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
                          <td>
                            {new Date(partido.fecha).toLocaleDateString(
                              "es-CL",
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
                            ${designacion.valorAplicado.toLocaleString("es-CL")}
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
                            <td>${item.subtotal.toLocaleString("es-CL")}</td>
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
      </main>
    </div>
  );
}

export default PanelArbitro;
