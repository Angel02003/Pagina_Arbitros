import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const formularioUsuarioInicial = {
  nombre: "",
  correo: "",
  telefono: "",
  contrasena: "",
  rol: "ARBITRO",
};

const formularioCampeonatoInicial = {
  nombre: "",
  descripcion: "",
  montoArbitro: "",
  montoMesa: "",
};

const formularioPartidoInicial = {
  equipoLocal: "",
  equipoVisita: "",
  categoria: "",
  fecha: "",
  hora: "",
  lugar: "",
  campeonatoId: "",
};
const formularioDesignacionInicial = {
  partidoId: "",
  tipo: "ARBITRO",
  usuarioId: "",
  observacion: "",
};
const formularioPublicacionInicial = {
  titulo: "",
  contenido: "",
  imagenUrl: "",
  tipo: "NOTICIA",
  publicada: false,
};

function PanelDirector() {
  const navigate = useNavigate();

  const usuarioGuardado = localStorage.getItem("usuario");

  const usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

  const [seccion, setSeccion] = useState("usuarios");

  /*
  |--------------------------------------------------------------------------
  | ESTADOS DE USUARIOS
  |--------------------------------------------------------------------------
  */

  const [usuarios, setUsuarios] = useState([]);

  const [formularioUsuario, setFormularioUsuario] = useState(
    formularioUsuarioInicial,
  );

  const [mostrarContrasena, setMostrarContrasena] = useState(false);

  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);

  const [guardandoUsuario, setGuardandoUsuario] = useState(false);

  const [usuarioEditandoId, setUsuarioEditandoId] = useState(null);

  const [cambiandoEstadoUsuarioId, setCambiandoEstadoUsuarioId] =
    useState(null);

  /*
  |--------------------------------------------------------------------------
  | ESTADOS DE CAMPEONATOS
  |--------------------------------------------------------------------------
  */

  const [campeonatos, setCampeonatos] = useState([]);

  const [formularioCampeonato, setFormularioCampeonato] = useState(
    formularioCampeonatoInicial,
  );

  const [campeonatoEditandoId, setCampeonatoEditandoId] = useState(null);

  const [cargandoCampeonatos, setCargandoCampeonatos] = useState(false);

  const [guardandoCampeonato, setGuardandoCampeonato] = useState(false);

  const [cambiandoEstadoCampeonatoId, setCambiandoEstadoCampeonatoId] =
    useState(null);

  /*
  |--------------------------------------------------------------------------
  | ESTADOS DE PARTIDOS
  |--------------------------------------------------------------------------
  */

  const [partidos, setPartidos] = useState([]);

  const [formularioPartido, setFormularioPartido] = useState(
    formularioPartidoInicial,
  );

  const [cargandoPartidos, setCargandoPartidos] = useState(false);

  const [guardandoPartido, setGuardandoPartido] = useState(false);

  const [cambiandoEstadoPartidoId, setCambiandoEstadoPartidoId] =
    useState(null);

  const [filtroPartidos, setFiltroPartidos] = useState({
    campeonatoId: "",
    estado: "",
  });
  /*
|--------------------------------------------------------------------------
| ESTADOS DE DESIGNACIONES
|--------------------------------------------------------------------------
*/

  const [designaciones, setDesignaciones] = useState([]);
  const [arbitros, setArbitros] = useState([]);
  const [mesas, setMesas] = useState([]);

  const [formularioDesignacion, setFormularioDesignacion] = useState(
    formularioDesignacionInicial,
  );

  const [busquedaPersonaDesignacion, setBusquedaPersonaDesignacion] =
    useState("");

  const [cargandoDesignaciones, setCargandoDesignaciones] = useState(false);

  const [guardandoDesignacion, setGuardandoDesignacion] = useState(false);

  const [eliminandoDesignacionId, setEliminandoDesignacionId] = useState(null);

  const [filtroDesignacionCampeonato, setFiltroDesignacionCampeonato] =
    useState("");

  /*
  |--------------------------------------------------------------------------
  | ESTADOS DE PROGRAMACIÓN ARBITRAL
  |--------------------------------------------------------------------------
  */

  const [programacionArbitral, setProgramacionArbitral] = useState([]);
  const [cargandoProgramacion, setCargandoProgramacion] = useState(false);

  const fechaActual = new Date();

  const [mesProgramacion, setMesProgramacion] = useState(
    fechaActual.getMonth() + 1,
  );
  const [anioProgramacion, setAnioProgramacion] = useState(
    fechaActual.getFullYear(),
  );
  const [fechaProgramacion, setFechaProgramacion] = useState("");

  /*
|--------------------------------------------------------------------------
| ESTADOS DE ESTADÍSTICAS DE DESIGNACIONES
|--------------------------------------------------------------------------
*/

  const [estadisticasDesignaciones, setEstadisticasDesignaciones] = useState({
    periodo: null,
    campeonato: null,
    totalDesignaciones: 0,
    estadisticas: [],
  });

  const [filtroEstadisticas, setFiltroEstadisticas] = useState({
    mes: String(fechaActual.getMonth() + 1),
    anio: String(fechaActual.getFullYear()),
    campeonatoId: "",
    nombre: "",
    rol: "",
  });

  const [cargandoEstadisticas, setCargandoEstadisticas] = useState(false);

  /*
|--------------------------------------------------------------------------
| ESTADOS DE PAGOS MENSUALES
|--------------------------------------------------------------------------
*/

  const [pagosMensuales, setPagosMensuales] = useState({
    periodo: null,
    detalle: [],
    totalDesignaciones: 0,
    totalMensual: 0,
  });

  const [filtroPagos, setFiltroPagos] = useState({
    mes: String(fechaActual.getMonth() + 1),
    anio: String(fechaActual.getFullYear()),
  });

  const [cargandoPagos, setCargandoPagos] = useState(false);

  const [filtroRolPago, setFiltroRolPago] = useState("");

  const [filtroPersonaPago, setFiltroPersonaPago] = useState("");

  const [busquedaPersonaPago, setBusquedaPersonaPago] = useState("");
  /*
  |--------------------------------------------------------------------------
  | ESTADOS DE PUBLICACIONES
  |--------------------------------------------------------------------------
  */

  const [publicaciones, setPublicaciones] = useState([]);

  const [formularioPublicacion, setFormularioPublicacion] = useState(
    formularioPublicacionInicial,
  );

  const [publicacionEditandoId, setPublicacionEditandoId] = useState(null);

  const [cargandoPublicaciones, setCargandoPublicaciones] = useState(false);

  const [guardandoPublicacion, setGuardandoPublicacion] = useState(false);

  const [cambiandoEstadoPublicacionId, setCambiandoEstadoPublicacionId] =
    useState(null);

  const [eliminandoPublicacionId, setEliminandoPublicacionId] = useState(null);

  const [archivoImagenPublicacion, setArchivoImagenPublicacion] =
    useState(null);

  const [tipoImagenPublicacion, setTipoImagenPublicacion] = useState("url");

  /*
  |--------------------------------------------------------------------------
  | MENSAJES
  |--------------------------------------------------------------------------
  */

  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState("");

  const limpiarMensaje = () => {
    setMensaje("");
    setTipoMensaje("");
  };

  /*
  |--------------------------------------------------------------------------
  | USUARIOS
  |--------------------------------------------------------------------------
  */

  const cargarUsuarios = useCallback(async () => {
    try {
      setCargandoUsuarios(true);

      const respuesta = await api.get("/director/usuarios");

      setUsuarios(respuesta.data.usuarios || []);
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje || "No se pudieron cargar los usuarios",
      );
    } finally {
      setCargandoUsuarios(false);
    }
  }, []);

  const manejarCambioUsuario = (event) => {
    const { name, value } = event.target;

    setFormularioUsuario((datosAnteriores) => ({
      ...datosAnteriores,
      [name]: value,
    }));
  };

  const crearUsuario = async (event) => {
    event.preventDefault();

    try {
      setGuardandoUsuario(true);
      limpiarMensaje();

      let respuesta;

      if (usuarioEditandoId) {
        respuesta = await api.patch(`/director/usuarios/${usuarioEditandoId}`, {
          nombre: formularioUsuario.nombre,
          telefono: formularioUsuario.telefono,
          rol: formularioUsuario.rol,
        });
      } else {
        respuesta = await api.post("/director/usuarios", formularioUsuario);
      }

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      setFormularioUsuario(formularioUsuarioInicial);
      setUsuarioEditandoId(null);
      setMostrarContrasena(false);

      await cargarUsuarios();
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje ||
          (usuarioEditandoId
            ? "No se pudo editar el usuario"
            : "No se pudo crear el usuario"),
      );
    } finally {
      setGuardandoUsuario(false);
    }
  };

  const editarUsuario = (item) => {
    setFormularioUsuario({
      nombre: item.nombre,
      correo: item.correo,
      telefono: item.telefono || "",
      contrasena: "",
      rol: item.rol,
    });

    setUsuarioEditandoId(item.id);
    setMostrarContrasena(false);
    limpiarMensaje();

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const cancelarEdicionUsuario = () => {
    setFormularioUsuario(formularioUsuarioInicial);
    setUsuarioEditandoId(null);
    setMostrarContrasena(false);
    limpiarMensaje();
  };
  const cambiarEstadoUsuario = async (item) => {
    const accion = item.activo ? "desactivar" : "activar";

    const confirmar = window.confirm(
      `¿Deseas ${accion} al usuario ${item.nombre}?`,
    );

    if (!confirmar) {
      return;
    }

    try {
      setCambiandoEstadoUsuarioId(item.id);
      limpiarMensaje();

      const respuesta = await api.patch(
        `/director/usuarios/${item.id}/estado`,
        {
          activo: !item.activo,
        },
      );

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      await cargarUsuarios();
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudo cambiar el estado del usuario",
      );
    } finally {
      setCambiandoEstadoUsuarioId(null);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | CAMPEONATOS
  |--------------------------------------------------------------------------
  */

  const cargarCampeonatos = useCallback(async () => {
    try {
      setCargandoCampeonatos(true);

      const respuesta = await api.get("/director/campeonatos");

      setCampeonatos(respuesta.data.campeonatos || []);
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudieron cargar los campeonatos",
      );
    } finally {
      setCargandoCampeonatos(false);
    }
  }, []);

  const manejarCambioCampeonato = (event) => {
    const { name, value } = event.target;

    setFormularioCampeonato((datosAnteriores) => ({
      ...datosAnteriores,
      [name]: value,
    }));
  };

  const guardarCampeonato = async (event) => {
    event.preventDefault();

    try {
      setGuardandoCampeonato(true);
      limpiarMensaje();

      const datos = {
        nombre: formularioCampeonato.nombre,
        descripcion: formularioCampeonato.descripcion,
        montoArbitro: Number(formularioCampeonato.montoArbitro),
        montoMesa: Number(formularioCampeonato.montoMesa),
      };

      let respuesta;

      if (campeonatoEditandoId) {
        respuesta = await api.patch(
          `/director/campeonatos/${campeonatoEditandoId}`,
          datos,
        );
      } else {
        respuesta = await api.post("/director/campeonatos", datos);
      }

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      setFormularioCampeonato(formularioCampeonatoInicial);

      setCampeonatoEditandoId(null);

      await cargarCampeonatos();
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje || "No se pudo guardar el campeonato",
      );
    } finally {
      setGuardandoCampeonato(false);
    }
  };

  const editarCampeonato = (campeonato) => {
    setFormularioCampeonato({
      nombre: campeonato.nombre,
      descripcion: campeonato.descripcion || "",
      montoArbitro: campeonato.montoArbitro,
      montoMesa: campeonato.montoMesa,
    });

    setCampeonatoEditandoId(campeonato.id);
    limpiarMensaje();

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const cancelarEdicionCampeonato = () => {
    setFormularioCampeonato(formularioCampeonatoInicial);

    setCampeonatoEditandoId(null);
    limpiarMensaje();
  };

  const cambiarEstadoCampeonato = async (campeonato) => {
    const accion = campeonato.activo ? "desactivar" : "activar";

    const confirmar = window.confirm(
      `¿Deseas ${accion} el campeonato ${campeonato.nombre}?`,
    );

    if (!confirmar) {
      return;
    }

    try {
      setCambiandoEstadoCampeonatoId(campeonato.id);
      limpiarMensaje();

      const respuesta = await api.patch(
        `/director/campeonatos/${campeonato.id}/estado`,
        {
          activo: !campeonato.activo,
        },
      );

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      await cargarCampeonatos();
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudo cambiar el estado del campeonato",
      );
    } finally {
      setCambiandoEstadoCampeonatoId(null);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | PARTIDOS
  |--------------------------------------------------------------------------
  */

  const cargarPartidos = useCallback(async () => {
    try {
      setCargandoPartidos(true);

      const parametros = {};

      if (filtroPartidos.campeonatoId) {
        parametros.campeonatoId = filtroPartidos.campeonatoId;
      }

      if (filtroPartidos.estado) {
        parametros.estado = filtroPartidos.estado;
      }

      const respuesta = await api.get("/director/partidos", {
        params: parametros,
      });

      setPartidos(respuesta.data.partidos || []);
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje || "No se pudieron cargar los partidos",
      );
    } finally {
      setCargandoPartidos(false);
    }
  }, [filtroPartidos.campeonatoId, filtroPartidos.estado]);

  const manejarCambioPartido = (event) => {
    const { name, value } = event.target;

    setFormularioPartido((datosAnteriores) => ({
      ...datosAnteriores,
      [name]: value,
    }));
  };

  const manejarFiltroPartido = (event) => {
    const { name, value } = event.target;

    setFiltroPartidos((datosAnteriores) => ({
      ...datosAnteriores,
      [name]: value,
    }));
  };

  const crearPartido = async (event) => {
    event.preventDefault();

    try {
      setGuardandoPartido(true);
      limpiarMensaje();

      const datos = {
        equipoLocal: formularioPartido.equipoLocal,
        equipoVisita: formularioPartido.equipoVisita,
        categoria: formularioPartido.categoria,
        fecha: formularioPartido.fecha,
        hora: formularioPartido.hora,
        lugar: formularioPartido.lugar,
        campeonatoId: Number(formularioPartido.campeonatoId),
      };

      const respuesta = await api.post("/director/partidos", datos);

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      setFormularioPartido(formularioPartidoInicial);

      await cargarPartidos();
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje || "No se pudo crear el partido",
      );
    } finally {
      setGuardandoPartido(false);
    }
  };

  const cambiarEstadoPartido = async (partido, nuevoEstado) => {
    let accion = "cambiar el estado de";

    if (nuevoEstado === "FINALIZADO") {
      accion = "finalizar";
    }

    if (nuevoEstado === "CANCELADO") {
      accion = "cancelar";
    }

    if (nuevoEstado === "PENDIENTE") {
      accion = "reabrir";
    }

    const confirmar = window.confirm(
      `¿Deseas ${accion} el partido ${partido.equipoLocal} vs. ${partido.equipoVisita}?`,
    );

    if (!confirmar) {
      return;
    }

    try {
      setCambiandoEstadoPartidoId(partido.id);
      limpiarMensaje();

      const respuesta = await api.patch(
        `/director/partidos/${partido.id}/estado`,
        {
          estado: nuevoEstado,
        },
      );

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      await cargarPartidos();
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudo cambiar el estado del partido",
      );
    } finally {
      setCambiandoEstadoPartidoId(null);
    }
  };

  const contarDesignaciones = (partido, tipo) => {
    return (partido.designaciones || []).filter(
      (designacion) => designacion.tipo === tipo,
    ).length;
  };

  const formatearFechaPartido = (fecha) => {
    if (!fecha) {
      return "-";
    }

    return new Date(fecha).toLocaleDateString("es-CL", {
      timeZone: "UTC",
    });
  };

  /*
|--------------------------------------------------------------------------
| DESIGNACIONES
|--------------------------------------------------------------------------
*/

  const cargarArbitros = useCallback(async () => {
    try {
      const respuesta = await api.get("/director/arbitros");

      setArbitros(
        Array.isArray(respuesta.data)
          ? respuesta.data
          : respuesta.data.arbitros || [],
      );
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje || "No se pudieron cargar los árbitros",
      );
    }
  }, []);

  const cargarMesas = useCallback(async () => {
    try {
      const respuesta = await api.get("/director/mesas");

      setMesas(
        Array.isArray(respuesta.data)
          ? respuesta.data
          : respuesta.data.mesas || [],
      );
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudo cargar el personal de mesa",
      );
    }
  }, []);

  const cargarDesignaciones = useCallback(async () => {
    try {
      setCargandoDesignaciones(true);

      const respuesta = await api.get("/director/designaciones");

      setDesignaciones(respuesta.data.designaciones || []);
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudieron cargar las designaciones",
      );
    } finally {
      setCargandoDesignaciones(false);
    }
  }, []);

  const manejarCambioDesignacion = (event) => {
    const { name, value } = event.target;

    setFormularioDesignacion((datosAnteriores) => ({
      ...datosAnteriores,
      [name]: value,
      ...(name === "tipo"
        ? {
            usuarioId: "",
          }
        : {}),
    }));

    if (name === "tipo") {
      setBusquedaPersonaDesignacion("");
    }
  };

  const crearDesignacion = async (event) => {
    event.preventDefault();

    try {
      setGuardandoDesignacion(true);
      limpiarMensaje();

      const datos = {
        partidoId: Number(formularioDesignacion.partidoId),
        usuarioId: Number(formularioDesignacion.usuarioId),
        tipo: formularioDesignacion.tipo,
        observacion: formularioDesignacion.observacion,
      };

      const respuesta = await api.post("/director/designaciones", datos);

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      setFormularioDesignacion(formularioDesignacionInicial);

      await Promise.all([cargarDesignaciones(), cargarPartidos()]);
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje || "No se pudo crear la designación",
      );
    } finally {
      setGuardandoDesignacion(false);
    }
  };

  const eliminarDesignacion = async (designacion) => {
    const confirmar = window.confirm(
      `¿Deseas eliminar la designación de ${designacion.usuario.nombre}?`,
    );

    if (!confirmar) {
      return;
    }

    try {
      setEliminandoDesignacionId(designacion.id);
      limpiarMensaje();

      const respuesta = await api.delete(
        `/director/designaciones/${designacion.id}`,
      );

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      await Promise.all([cargarDesignaciones(), cargarPartidos()]);
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje || "No se pudo eliminar la designación",
      );
    } finally {
      setEliminandoDesignacionId(null);
    }
  };

  const personasDisponibles =
    formularioDesignacion.tipo === "ARBITRO" ? arbitros : mesas;

  const personasDesignacionFiltradas = personasDisponibles.filter((persona) =>
    persona.nombre
      .toLowerCase()
      .includes(busquedaPersonaDesignacion.trim().toLowerCase()),
  );

  const seleccionarPersonaDesignacion = (persona) => {
    setFormularioDesignacion((datosAnteriores) => ({
      ...datosAnteriores,
      usuarioId: String(persona.id),
    }));

    setBusquedaPersonaDesignacion(persona.nombre);
  };

  const partidosDisponibles = partidos.filter(
    (partido) => !["FINALIZADO", "CANCELADO"].includes(partido.estado),
  );

  const designacionesFiltradas =
    filtroDesignacionCampeonato === ""
      ? designaciones
      : designaciones.filter(
          (designacion) =>
            String(designacion.partido?.campeonato?.id) ===
            String(filtroDesignacionCampeonato),
        );

  const enviarWhatsAppDesignacion = (designacion) => {
    const telefono = designacion.usuario?.telefono;

    if (!telefono) {
      alert("Este usuario no tiene un número de teléfono registrado.");
      return;
    }

    const partido = designacion.partido;

    const numeroWhatsApp = telefono.replace(/\D/g, "");

    const mensajeWhatsApp = `Hola ${designacion.usuario.nombre}.

Has sido designado para el siguiente partido:

Campeonato: ${partido?.campeonato?.nombre || "No informado"}
Categoría: ${partido?.categoria || "Sin categoría"}
Partido: ${partido?.equipoLocal || "-"} vs ${partido?.equipoVisita || "-"}
Fecha: ${formatearFechaPartido(partido?.fecha)}
Hora: ${partido?.hora || "No informada"}
Lugar: ${partido?.lugar || "No informado"}
Rol: ${formatearTipoDesignacion(designacion.tipo)}

Observación: ${designacion.observacion || "Sin observaciones"}`;

    const enlaceWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(
      mensajeWhatsApp,
    )}`;

    window.open(enlaceWhatsApp, "_blank");
  };

  const formatearTipoDesignacion = (tipo) => {
    return tipo === "ARBITRO" ? "Árbitro" : "Mesa";
  };
  const formatearDinero = (valor) => {
    return Number(valor || 0).toLocaleString("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    });
  };

  /*
  |--------------------------------------------------------------------------
  | PROGRAMACIÓN ARBITRAL
  |--------------------------------------------------------------------------
  */

  const cargarProgramacionArbitral = useCallback(async () => {
    try {
      setCargandoProgramacion(true);
      limpiarMensaje();

      const respuesta = await api.get("/director/programacion-arbitral");

      setProgramacionArbitral(respuesta.data.programacion || []);
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudo cargar la programación arbitral",
      );

      setProgramacionArbitral([]);
    } finally {
      setCargandoProgramacion(false);
    }
  }, []);

  const manejarFechaProgramacion = (event) => {
    const valor = event.target.value;

    setFechaProgramacion(valor);

    if (valor) {
      const [anioSeleccionado, mesSeleccionado] = valor.split("-");

      setAnioProgramacion(Number(anioSeleccionado));
      setMesProgramacion(Number(mesSeleccionado));
    }
  };

  const programacionFiltrada = programacionArbitral.filter((partido) => {
    const fechaPartido = new Date(partido.fecha);

    const coincideMes =
      fechaPartido.getUTCMonth() + 1 === Number(mesProgramacion) &&
      fechaPartido.getUTCFullYear() === Number(anioProgramacion);

    if (!coincideMes) {
      return false;
    }

    if (!fechaProgramacion) {
      return true;
    }

    const fechaPartidoISO = fechaPartido.toISOString().slice(0, 10);

    return fechaPartidoISO === fechaProgramacion;
  });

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
  | ESTADÍSTICAS DE DESIGNACIONES
  |--------------------------------------------------------------------------
  */

  const cargarEstadisticasDesignaciones = useCallback(async () => {
    try {
      setCargandoEstadisticas(true);
      limpiarMensaje();

      const parametros = {
        mes: filtroEstadisticas.mes,
        anio: filtroEstadisticas.anio,
      };

      if (filtroEstadisticas.campeonatoId) {
        parametros.campeonatoId = filtroEstadisticas.campeonatoId;
      }

      const respuesta = await api.get("/director/estadisticas-designaciones", {
        params: parametros,
      });

      setEstadisticasDesignaciones({
        periodo: respuesta.data.periodo || null,
        campeonato: respuesta.data.campeonato || null,
        totalDesignaciones: respuesta.data.totalDesignaciones || 0,
        estadisticas: respuesta.data.estadisticas || [],
      });
    } catch (error) {
      setTipoMensaje("error");

      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudieron cargar las estadísticas de designaciones",
      );

      setEstadisticasDesignaciones({
        periodo: null,
        campeonato: null,
        totalDesignaciones: 0,
        estadisticas: [],
      });
    } finally {
      setCargandoEstadisticas(false);
    }
  }, [
    filtroEstadisticas.mes,
    filtroEstadisticas.anio,
    filtroEstadisticas.campeonatoId,
  ]);

  const manejarFiltroEstadisticas = (event) => {
    const { name, value } = event.target;

    setFiltroEstadisticas((datosAnteriores) => ({
      ...datosAnteriores,
      [name]: value,
    }));
  };

  const estadisticasFiltradas = [...estadisticasDesignaciones.estadisticas]
    .filter((persona) => {
      const nombreBuscado = filtroEstadisticas.nombre.trim().toLowerCase();

      const coincideNombre =
        !nombreBuscado || persona.nombre.toLowerCase().includes(nombreBuscado);

      const coincideRol =
        !filtroEstadisticas.rol || persona.rol === filtroEstadisticas.rol;

      return coincideNombre && coincideRol;
    })
    .sort((a, b) => {
      if (b.cantidad !== a.cantidad) {
        return b.cantidad - a.cantidad;
      }

      return a.nombre.localeCompare(b.nombre, "es");
    });

  const totalDesignacionesEstadisticas = estadisticasFiltradas.reduce(
    (acumulado, persona) => acumulado + Number(persona.cantidad || 0),
    0,
  );

  const totalPersonasEstadisticas = estadisticasFiltradas.length;

  const promedioDesignacionesEstadisticas =
    totalPersonasEstadisticas > 0
      ? (totalDesignacionesEstadisticas / totalPersonasEstadisticas).toFixed(1)
      : "0.0";
  /*
|--------------------------------------------------------------------------
| PAGOS MENSUALES
|--------------------------------------------------------------------------
*/

  const cargarPagosMensuales = useCallback(async () => {
    try {
      setCargandoPagos(true);
      limpiarMensaje();

      const respuesta = await api.get("/director/pagos-mensuales", {
        params: {
          mes: filtroPagos.mes,
          anio: filtroPagos.anio,
        },
      });

      setPagosMensuales({
        periodo: respuesta.data.periodo || null,
        detalle: respuesta.data.detalle || [],
        totalDesignaciones: respuesta.data.totalDesignaciones || 0,
        totalMensual: respuesta.data.totalMensual || 0,
      });
    } catch (error) {
      setTipoMensaje("error");

      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudieron cargar los pagos mensuales",
      );

      setPagosMensuales({
        periodo: null,
        detalle: [],
        totalDesignaciones: 0,
        totalMensual: 0,
      });
    } finally {
      setCargandoPagos(false);
    }
  }, [filtroPagos.mes, filtroPagos.anio]);

  const manejarFiltroPagos = (event) => {
    const { name, value } = event.target;

    setFiltroPagos((datosAnteriores) => ({
      ...datosAnteriores,
      [name]: value,
    }));
  };

  const personasPagos = Array.from(
    new Map(
      pagosMensuales.detalle
        .filter((pago) => filtroRolPago === "" || pago.rol === filtroRolPago)
        .map((pago) => [
          pago.usuarioId,
          {
            id: pago.usuarioId,
            nombre: pago.persona,
            rol: pago.rol,
          },
        ]),
    ).values(),
  ).sort((personaA, personaB) =>
    personaA.nombre.localeCompare(personaB.nombre, "es"),
  );

  const personasPagosFiltradas = personasPagos.filter((persona) =>
    persona.nombre
      .toLowerCase()
      .includes(busquedaPersonaPago.trim().toLowerCase()),
  );

  const seleccionarPersonaPago = (persona) => {
    setFiltroPersonaPago(String(persona.id));
    setBusquedaPersonaPago(persona.nombre);
  };

  const pagosFiltrados = pagosMensuales.detalle.filter((pago) => {
    const coincideRol = filtroRolPago === "" || pago.rol === filtroRolPago;

    const coincidePersona =
      filtroPersonaPago === "" ||
      String(pago.usuarioId) === String(filtroPersonaPago);

    return coincideRol && coincidePersona;
  });

  const totalDesignacionesFiltradas = pagosFiltrados.reduce(
    (acumulado, pago) => acumulado + pago.partidos,
    0,
  );

  const totalMensualFiltrado = pagosFiltrados.reduce(
    (acumulado, pago) => acumulado + pago.subtotal,
    0,
  );

  /*
  |--------------------------------------------------------------------------
  | PUBLICACIONES
  |--------------------------------------------------------------------------
  */

  const cargarPublicaciones = useCallback(async () => {
    try {
      setCargandoPublicaciones(true);

      const respuesta = await api.get("/director/publicaciones");

      setPublicaciones(respuesta.data.publicaciones || []);
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudieron cargar las publicaciones",
      );
    } finally {
      setCargandoPublicaciones(false);
    }
  }, []);

  const manejarCambioPublicacion = (event) => {
    const { name, value, type, checked } = event.target;

    setFormularioPublicacion((datosAnteriores) => ({
      ...datosAnteriores,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const manejarArchivoPublicacion = (event) => {
    const archivo = event.target.files?.[0];

    if (!archivo) {
      setArchivoImagenPublicacion(null);
      return;
    }

    if (!archivo.type.startsWith("image/")) {
      setTipoMensaje("error");
      setMensaje("El archivo seleccionado debe ser una imagen");
      event.target.value = "";
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setTipoMensaje("error");
      setMensaje("La imagen no puede superar los 5 MB");
      event.target.value = "";
      return;
    }

    setArchivoImagenPublicacion(archivo);
    limpiarMensaje();
  };

  const guardarPublicacion = async (event) => {
    event.preventDefault();

    try {
      setGuardandoPublicacion(true);
      limpiarMensaje();

      let imagenUrl = formularioPublicacion.imagenUrl;

      /*
    |--------------------------------------------------------------------------
    | Si seleccionó una imagen desde el computador, primero la subimos
    |--------------------------------------------------------------------------
    */

      if (archivoImagenPublicacion) {
        const datosImagen = new FormData();

        datosImagen.append("imagen", archivoImagenPublicacion);

        const respuestaImagen = await api.post(
          "/director/publicaciones/imagen",
          datosImagen,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          },
        );

        imagenUrl = respuestaImagen.data.imagenUrl;
      }

      /*
    |--------------------------------------------------------------------------
    | Crear o editar la publicación
    |--------------------------------------------------------------------------
    */

      const datos = {
        titulo: formularioPublicacion.titulo,
        contenido: formularioPublicacion.contenido,
        imagenUrl,
        tipo: formularioPublicacion.tipo,
      };

      let respuesta;

      if (publicacionEditandoId) {
        respuesta = await api.patch(
          `/director/publicaciones/${publicacionEditandoId}`,
          datos,
        );
      } else {
        respuesta = await api.post("/director/publicaciones", {
          ...datos,
          publicada: formularioPublicacion.publicada,
        });
      }

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      setFormularioPublicacion(formularioPublicacionInicial);
      setArchivoImagenPublicacion(null);
      setTipoImagenPublicacion("url");
      setPublicacionEditandoId(null);

      await cargarPublicaciones();
    } catch (error) {
      setTipoMensaje("error");

      setMensaje(
        error.response?.data?.mensaje || "No se pudo guardar la publicación",
      );
    } finally {
      setGuardandoPublicacion(false);
    }
  };

  const editarPublicacion = (publicacion) => {
    setFormularioPublicacion({
      titulo: publicacion.titulo,
      contenido: publicacion.contenido,
      imagenUrl: publicacion.imagenUrl || "",
      tipo: publicacion.tipo,
      publicada: publicacion.publicada,
    });

    setPublicacionEditandoId(publicacion.id);
    setArchivoImagenPublicacion(null);
    limpiarMensaje();

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const cancelarEdicionPublicacion = () => {
    setFormularioPublicacion(formularioPublicacionInicial);
    setArchivoImagenPublicacion(null);
    setTipoImagenPublicacion("url");
    setPublicacionEditandoId(null);
    limpiarMensaje();
  };

  const cambiarEstadoPublicacion = async (publicacion) => {
    const nuevoEstado = !publicacion.publicada;

    const accion = nuevoEstado ? "publicar" : "pasar a borrador";

    const confirmar = window.confirm(
      `¿Deseas ${accion} "${publicacion.titulo}"?`,
    );

    if (!confirmar) {
      return;
    }

    try {
      setCambiandoEstadoPublicacionId(publicacion.id);
      limpiarMensaje();

      const respuesta = await api.patch(
        `/director/publicaciones/${publicacion.id}/estado`,
        {
          publicada: nuevoEstado,
        },
      );

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      await cargarPublicaciones();
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudo cambiar el estado de la publicación",
      );
    } finally {
      setCambiandoEstadoPublicacionId(null);
    }
  };

  const eliminarPublicacion = async (publicacion) => {
    const confirmar = window.confirm(
      `¿Deseas eliminar permanentemente "${publicacion.titulo}"?`,
    );

    if (!confirmar) {
      return;
    }

    try {
      setEliminandoPublicacionId(publicacion.id);
      limpiarMensaje();

      const respuesta = await api.delete(
        `/director/publicaciones/${publicacion.id}`,
      );

      setTipoMensaje("exito");
      setMensaje(respuesta.data.mensaje);

      if (publicacionEditandoId === publicacion.id) {
        setFormularioPublicacion(formularioPublicacionInicial);
        setPublicacionEditandoId(null);
      }

      await cargarPublicaciones();
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(
        error.response?.data?.mensaje || "No se pudo eliminar la publicación",
      );
    } finally {
      setEliminandoPublicacionId(null);
    }
  };

  const formatearFechaPublicacion = (fecha) => {
    if (!fecha) {
      return "-";
    }

    return new Date(fecha).toLocaleDateString("es-CL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  /*
  |--------------------------------------------------------------------------
  | CARGA DE DATOS SEGÚN LA SECCIÓN
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (seccion === "usuarios") {
      cargarUsuarios();
    }

    if (seccion === "campeonatos") {
      cargarCampeonatos();
    }

    if (seccion === "partidos") {
      cargarCampeonatos();
      cargarPartidos();
    }

    if (seccion === "designaciones") {
      cargarCampeonatos();
      cargarPartidos();
      cargarArbitros();
      cargarMesas();
      cargarDesignaciones();
    }

    if (seccion === "programacion") {
      cargarProgramacionArbitral();
    }

    if (seccion === "estadisticas") {
      cargarCampeonatos();
      cargarEstadisticasDesignaciones();
    }
    if (seccion === "pagos") {
      cargarPagosMensuales();
    }

    if (seccion === "publicaciones") {
      cargarPublicaciones();
    }
  }, [
    seccion,
    cargarUsuarios,
    cargarCampeonatos,
    cargarPartidos,
    cargarArbitros,
    cargarMesas,
    cargarDesignaciones,
    cargarProgramacionArbitral,
    cargarEstadisticasDesignaciones,
    cargarPagosMensuales,
    cargarPublicaciones,
  ]);

  /*
  |--------------------------------------------------------------------------
  | NAVEGACIÓN
  |--------------------------------------------------------------------------
  */

  const cambiarSeccion = (nuevaSeccion) => {
    setSeccion(nuevaSeccion);
    limpiarMensaje();
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    navigate("/login");
  };

  const tituloSeccion = {
    usuarios: "Gestión de usuarios",
    campeonatos: "Gestión de campeonatos",
    partidos: "Gestión de partidos",
    designaciones: "Gestión de designaciones",
    programacion: "Programación arbitral",
    estadisticas: "Estadísticas de designaciones",
    pagos: "Resumen mensual de pagos",
    publicaciones: "Noticias y publicaciones",
  };

  return (
    <div className="panel panel-director">
      <header className="panel-encabezado">
        <div>
          <h1>Panel del Director</h1>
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

      <div className="director-estructura">
        <aside className="director-menu">
          <h2>Administración</h2>

          <button
            type="button"
            className={seccion === "usuarios" ? "menu-director-activo" : ""}
            onClick={() => cambiarSeccion("usuarios")}
          >
            Usuarios
          </button>

          <button
            type="button"
            className={seccion === "campeonatos" ? "menu-director-activo" : ""}
            onClick={() => cambiarSeccion("campeonatos")}
          >
            Campeonatos
          </button>

          <button
            type="button"
            className={seccion === "partidos" ? "menu-director-activo" : ""}
            onClick={() => cambiarSeccion("partidos")}
          >
            Partidos
          </button>

          <button
            type="button"
            className={
              seccion === "designaciones" ? "menu-director-activo" : ""
            }
            onClick={() => cambiarSeccion("designaciones")}
          >
            Designaciones
          </button>

          <button
            type="button"
            className={seccion === "programacion" ? "menu-director-activo" : ""}
            onClick={() => cambiarSeccion("programacion")}
          >
            Programación arbitral
          </button>

          <button
            type="button"
            className={seccion === "estadisticas" ? "menu-director-activo" : ""}
            onClick={() => cambiarSeccion("estadisticas")}
          >
            Estadísticas
          </button>
          <button
            type="button"
            className={seccion === "pagos" ? "menu-director-activo" : ""}
            onClick={() => cambiarSeccion("pagos")}
          >
            Pagos mensuales
          </button>

          <button
            type="button"
            className={
              seccion === "publicaciones" ? "menu-director-activo" : ""
            }
            onClick={() => cambiarSeccion("publicaciones")}
          >
            Publicaciones
          </button>
        </aside>

        <main className="director-contenido">
          <div className="director-titulo">
            <h2>{tituloSeccion[seccion]}</h2>
          </div>

          {mensaje && (
            <div
              className={
                tipoMensaje === "exito" ? "mensaje-exito" : "mensaje-error"
              }
            >
              {mensaje}
            </div>
          )}

          {/* USUARIOS */}
          {seccion === "usuarios" && (
            <>
              <section className="director-tarjeta">
                <h3>
                  {usuarioEditandoId ? "Editar usuario" : "Crear nuevo usuario"}
                </h3>

                <p>
                  El director puede crear cuentas para árbitros y personal de
                  mesa.
                </p>

                <form className="formulario-director" onSubmit={crearUsuario}>
                  <div className="campo-formulario">
                    <label htmlFor="nombre">Nombre completo</label>

                    <input
                      id="nombre"
                      name="nombre"
                      type="text"
                      value={formularioUsuario.nombre}
                      onChange={manejarCambioUsuario}
                      placeholder="Ejemplo: Juan Pérez"
                      required
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="correo">Correo electrónico</label>

                    <input
                      id="correo"
                      name="correo"
                      type="email"
                      value={formularioUsuario.correo}
                      onChange={manejarCambioUsuario}
                      placeholder="usuario@arbitros.cl"
                      required
                    />
                  </div>
                  <div className="campo-formulario">
                    <label htmlFor="telefono">Teléfono</label>

                    <input
                      id="telefono"
                      name="telefono"
                      type="tel"
                      value={formularioUsuario.telefono}
                      onChange={manejarCambioUsuario}
                      placeholder="Ejemplo: +56912345678"
                      required
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="contrasena">Contraseña</label>

                    <div className="campo-contrasena">
                      <input
                        id="contrasena"
                        name="contrasena"
                        type={mostrarContrasena ? "text" : "password"}
                        value={formularioUsuario.contrasena}
                        onChange={manejarCambioUsuario}
                        placeholder="Mínimo 8 caracteres"
                        minLength="8"
                        autoComplete="new-password"
                        required={!usuarioEditandoId}
                        disabled={Boolean(usuarioEditandoId)}
                      />

                      <button
                        className="boton-ver-contrasena"
                        type="button"
                        onClick={() =>
                          setMostrarContrasena((valorActual) => !valorActual)
                        }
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
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="rol">Rol</label>

                    <select
                      id="rol"
                      name="rol"
                      value={formularioUsuario.rol}
                      onChange={manejarCambioUsuario}
                    >
                      <option value="ARBITRO">Árbitro</option>

                      <option value="MESA">Mesa</option>
                    </select>
                  </div>

                  <div className="campo-formulario campo-boton">
                    <button
                      className="boton"
                      type="submit"
                      disabled={guardandoUsuario}
                    >
                      {guardandoUsuario
                        ? usuarioEditandoId
                          ? "Guardando..."
                          : "Creando usuario..."
                        : usuarioEditandoId
                          ? "Guardar cambios"
                          : "Crear usuario"}
                    </button>
                  </div>
                </form>
              </section>

              <section className="director-tarjeta">
                <div className="encabezado-listado">
                  <div>
                    <h3>Usuarios registrados</h3>

                    <p>
                      Árbitros y personal de mesa disponibles en el sistema.
                    </p>
                  </div>

                  <button
                    className="boton boton-secundario"
                    type="button"
                    onClick={cargarUsuarios}
                    disabled={cargandoUsuarios}
                  >
                    {cargandoUsuarios ? "Actualizando..." : "Actualizar"}
                  </button>
                </div>

                <div className="contenedor-tabla">
                  <table className="tabla-datos tabla-director">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Correo</th>
                        <th>Rol</th>
                        <th>Estado</th>
                        <th>Fecha de creación</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {cargandoUsuarios ? (
                        <tr>
                          <td colSpan="7" className="tabla-vacia">
                            Cargando usuarios...
                          </td>
                        </tr>
                      ) : usuarios.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="tabla-vacia">
                            No existen usuarios registrados.
                          </td>
                        </tr>
                      ) : (
                        usuarios.map((item) => (
                          <tr key={item.id}>
                            <td>{item.id}</td>
                            <td>{item.nombre}</td>
                            <td>{item.correo}</td>

                            <td>
                              <span
                                className={`etiqueta-rol etiqueta-${item.rol.toLowerCase()}`}
                              >
                                {item.rol}
                              </span>
                            </td>

                            <td>
                              <span
                                className={
                                  !item.correoVerificadoEn
                                    ? "estado-usuario-pendiente"
                                    : item.activo
                                      ? "estado-usuario-activo"
                                      : "estado-usuario-inactivo"
                                }
                              >
                                {!item.correoVerificadoEn
                                  ? "PENDIENTE"
                                  : item.activo
                                    ? "ACTIVO"
                                    : "INACTIVO"}
                              </span>
                            </td>
                            <td>
                              {new Date(item.creadoEn).toLocaleDateString(
                                "es-CL",
                              )}
                            </td>

                            <td>
                              <div className="acciones-tabla">
                                <button
                                  className="boton-accion boton-editar"
                                  type="button"
                                  onClick={() => editarUsuario(item)}
                                >
                                  Editar
                                </button>

                                <button
                                  className={
                                    item.activo
                                      ? "boton-accion boton-desactivar"
                                      : "boton-accion boton-activar"
                                  }
                                  type="button"
                                  onClick={() => cambiarEstadoUsuario(item)}
                                  disabled={
                                    cambiandoEstadoUsuarioId === item.id
                                  }
                                >
                                  {cambiandoEstadoUsuarioId === item.id
                                    ? "Guardando..."
                                    : item.activo
                                      ? "Desactivar"
                                      : "Activar"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* CAMPEONATOS */}
          {seccion === "campeonatos" && (
            <>
              <section className="director-tarjeta">
                <h3>
                  {campeonatoEditandoId
                    ? "Editar campeonato"
                    : "Crear nuevo campeonato"}
                </h3>

                <p>
                  Define el nombre y los valores que se pagarán por partido.
                </p>

                <form
                  className="formulario-campeonato"
                  onSubmit={guardarCampeonato}
                >
                  <div className="campo-formulario">
                    <label htmlFor="nombreCampeonato">Nombre</label>

                    <input
                      id="nombreCampeonato"
                      name="nombre"
                      type="text"
                      value={formularioCampeonato.nombre}
                      onChange={manejarCambioCampeonato}
                      placeholder="Ejemplo: Regional"
                      required
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="descripcionCampeonato">Descripción</label>

                    <input
                      id="descripcionCampeonato"
                      name="descripcion"
                      type="text"
                      value={formularioCampeonato.descripcion}
                      onChange={manejarCambioCampeonato}
                      placeholder="Descripción del campeonato"
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="montoArbitro">Monto árbitro</label>

                    <input
                      id="montoArbitro"
                      name="montoArbitro"
                      type="number"
                      min="0"
                      step="1"
                      value={formularioCampeonato.montoArbitro}
                      onChange={manejarCambioCampeonato}
                      placeholder="35000"
                      required
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="montoMesa">Monto mesa</label>

                    <input
                      id="montoMesa"
                      name="montoMesa"
                      type="number"
                      min="0"
                      step="1"
                      value={formularioCampeonato.montoMesa}
                      onChange={manejarCambioCampeonato}
                      placeholder="20000"
                      required
                    />
                  </div>

                  <div className="acciones-formulario">
                    <button
                      className="boton"
                      type="submit"
                      disabled={guardandoCampeonato}
                    >
                      {guardandoCampeonato
                        ? "Guardando..."
                        : campeonatoEditandoId
                          ? "Guardar cambios"
                          : "Crear campeonato"}
                    </button>

                    {campeonatoEditandoId && (
                      <button
                        className="boton boton-gris"
                        type="button"
                        onClick={cancelarEdicionCampeonato}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </section>

              <section className="director-tarjeta">
                <div className="encabezado-listado">
                  <div>
                    <h3>Campeonatos registrados</h3>

                    <p>
                      Valores configurados para árbitros y personal de mesa.
                    </p>
                  </div>

                  <button
                    className="boton boton-secundario"
                    type="button"
                    onClick={cargarCampeonatos}
                    disabled={cargandoCampeonatos}
                  >
                    {cargandoCampeonatos ? "Actualizando..." : "Actualizar"}
                  </button>
                </div>

                <div className="contenedor-tabla">
                  <table className="tabla-datos tabla-campeonatos">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Campeonato</th>
                        <th>Descripción</th>
                        <th>Monto árbitro</th>
                        <th>Monto mesa</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {cargandoCampeonatos ? (
                        <tr>
                          <td colSpan="7" className="tabla-vacia">
                            Cargando campeonatos...
                          </td>
                        </tr>
                      ) : campeonatos.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="tabla-vacia">
                            No existen campeonatos registrados.
                          </td>
                        </tr>
                      ) : (
                        campeonatos.map((campeonato) => (
                          <tr key={campeonato.id}>
                            <td>{campeonato.id}</td>
                            <td>{campeonato.nombre}</td>

                            <td>
                              {campeonato.descripcion || "Sin descripción"}
                            </td>

                            <td>
                              $
                              {Number(campeonato.montoArbitro).toLocaleString(
                                "es-CL",
                              )}
                            </td>

                            <td>
                              $
                              {Number(campeonato.montoMesa).toLocaleString(
                                "es-CL",
                              )}
                            </td>

                            <td>
                              <span
                                className={
                                  campeonato.activo
                                    ? "estado-usuario-activo"
                                    : "estado-usuario-inactivo"
                                }
                              >
                                {campeonato.activo ? "ACTIVO" : "INACTIVO"}
                              </span>
                            </td>

                            <td>
                              <div className="acciones-tabla">
                                <button
                                  className="boton-accion boton-editar"
                                  type="button"
                                  onClick={() => editarCampeonato(campeonato)}
                                >
                                  Editar
                                </button>

                                <button
                                  className={
                                    campeonato.activo
                                      ? "boton-accion boton-desactivar"
                                      : "boton-accion boton-activar"
                                  }
                                  type="button"
                                  onClick={() =>
                                    cambiarEstadoCampeonato(campeonato)
                                  }
                                  disabled={
                                    cambiandoEstadoCampeonatoId ===
                                    campeonato.id
                                  }
                                >
                                  {cambiandoEstadoCampeonatoId === campeonato.id
                                    ? "Guardando..."
                                    : campeonato.activo
                                      ? "Desactivar"
                                      : "Activar"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* PARTIDOS */}
          {seccion === "partidos" && (
            <>
              <section className="director-tarjeta">
                <h3>Crear nuevo partido</h3>

                <p>
                  Ingresa los datos del encuentro y selecciona el campeonato
                  correspondiente.
                </p>

                <form className="formulario-partido" onSubmit={crearPartido}>
                  <div className="campo-formulario">
                    <label htmlFor="equipoLocal">Equipo local</label>

                    <input
                      id="equipoLocal"
                      name="equipoLocal"
                      type="text"
                      value={formularioPartido.equipoLocal}
                      onChange={manejarCambioPartido}
                      placeholder="Ejemplo: Deportivo Norte"
                      required
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="equipoVisita">Equipo visita</label>

                    <input
                      id="equipoVisita"
                      name="equipoVisita"
                      type="text"
                      value={formularioPartido.equipoVisita}
                      onChange={manejarCambioPartido}
                      placeholder="Ejemplo: Unión Central"
                      required
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="categoria">Categoría</label>

                    <input
                      id="categoria"
                      name="categoria"
                      type="text"
                      value={formularioPartido.categoria}
                      onChange={manejarCambioPartido}
                      placeholder="Ejemplo: Todo competidor"
                      required
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="fechaPartido">Fecha</label>

                    <input
                      id="fechaPartido"
                      name="fecha"
                      type="date"
                      value={formularioPartido.fecha}
                      onChange={manejarCambioPartido}
                      required
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="horaPartido">Hora</label>

                    <input
                      id="horaPartido"
                      name="hora"
                      type="time"
                      value={formularioPartido.hora}
                      onChange={manejarCambioPartido}
                      required
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="lugarPartido">Lugar</label>

                    <input
                      id="lugarPartido"
                      name="lugar"
                      type="text"
                      value={formularioPartido.lugar}
                      onChange={manejarCambioPartido}
                      placeholder="Ejemplo: Estadio Regional"
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="campeonatoPartido">Campeonato</label>

                    <select
                      id="campeonatoPartido"
                      name="campeonatoId"
                      value={formularioPartido.campeonatoId}
                      onChange={manejarCambioPartido}
                      required
                    >
                      <option value="">Seleccionar campeonato</option>

                      {campeonatos
                        .filter((campeonato) => campeonato.activo)
                        .map((campeonato) => (
                          <option key={campeonato.id} value={campeonato.id}>
                            {campeonato.nombre}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="acciones-formulario">
                    <button
                      className="boton"
                      type="submit"
                      disabled={guardandoUsuario}
                    >
                      {guardandoUsuario
                        ? usuarioEditandoId
                          ? "Guardando..."
                          : "Creando usuario..."
                        : usuarioEditandoId
                          ? "Guardar cambios"
                          : "Crear usuario"}
                    </button>

                    {usuarioEditandoId && (
                      <button
                        className="boton boton-gris"
                        type="button"
                        onClick={cancelarEdicionUsuario}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </section>

              <section className="director-tarjeta">
                <div className="encabezado-listado">
                  <div>
                    <h3>Partidos registrados</h3>

                    <p>Consulta los partidos y administra su estado.</p>
                  </div>

                  <button
                    className="boton boton-secundario"
                    type="button"
                    onClick={cargarPartidos}
                    disabled={cargandoPartidos}
                  >
                    {cargandoPartidos ? "Actualizando..." : "Actualizar"}
                  </button>
                </div>

                <div className="filtros-partidos">
                  <div className="campo-formulario">
                    <label htmlFor="filtroCampeonato">Campeonato</label>

                    <select
                      id="filtroCampeonato"
                      name="campeonatoId"
                      value={filtroPartidos.campeonatoId}
                      onChange={manejarFiltroPartido}
                    >
                      <option value="">Todos los campeonatos</option>

                      {campeonatos.map((campeonato) => (
                        <option key={campeonato.id} value={campeonato.id}>
                          {campeonato.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="filtroEstado">Estado</label>

                    <select
                      id="filtroEstado"
                      name="estado"
                      value={filtroPartidos.estado}
                      onChange={manejarFiltroPartido}
                    >
                      <option value="">Todos los estados</option>

                      <option value="PENDIENTE">Pendiente</option>

                      <option value="DESIGNADO">Designado</option>

                      <option value="FINALIZADO">Finalizado</option>

                      <option value="CANCELADO">Cancelado</option>
                    </select>
                  </div>
                </div>

                <div className="contenedor-tabla">
                  <table className="tabla-datos tabla-partidos">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Campeonato</th>
                        <th>Partido</th>
                        <th>Categoría</th>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Lugar</th>
                        <th>Designaciones</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {cargandoPartidos ? (
                        <tr>
                          <td colSpan="10" className="tabla-vacia">
                            Cargando partidos...
                          </td>
                        </tr>
                      ) : partidos.length === 0 ? (
                        <tr>
                          <td colSpan="10" className="tabla-vacia">
                            No existen partidos para los filtros seleccionados.
                          </td>
                        </tr>
                      ) : (
                        partidos.map((partido) => {
                          const cantidadArbitros = contarDesignaciones(
                            partido,
                            "ARBITRO",
                          );

                          const cantidadMesas = contarDesignaciones(
                            partido,
                            "MESA",
                          );

                          return (
                            <tr key={partido.id}>
                              <td>{partido.id}</td>

                              <td>{partido.campeonato?.nombre || "-"}</td>

                              <td>
                                <strong>{partido.equipoLocal}</strong>

                                <br />

                                <span>vs. {partido.equipoVisita}</span>
                              </td>

                              <td>{partido.categoria || "Sin categoría"}</td>

                              <td>{formatearFechaPartido(partido.fecha)}</td>

                              <td>{partido.hora}</td>

                              <td>{partido.lugar || "Sin lugar"}</td>

                              <td>
                                <span className="resumen-designacion">
                                  Árbitros: {cantidadArbitros}/2
                                </span>

                                <span className="resumen-designacion">
                                  Mesas: {cantidadMesas}/2
                                </span>
                              </td>

                              <td>
                                <span
                                  className={`estado-partido estado-${partido.estado.toLowerCase()}`}
                                >
                                  {partido.estado}
                                </span>
                              </td>

                              <td>
                                <div className="acciones-tabla">
                                  {!["FINALIZADO", "CANCELADO"].includes(
                                    partido.estado,
                                  ) && (
                                    <>
                                      <button
                                        className="boton-accion boton-finalizar"
                                        type="button"
                                        onClick={() =>
                                          cambiarEstadoPartido(
                                            partido,
                                            "FINALIZADO",
                                          )
                                        }
                                        disabled={
                                          cambiandoEstadoPartidoId ===
                                            partido.id ||
                                          cantidadArbitros < 2 ||
                                          cantidadMesas < 2
                                        }
                                        title={
                                          cantidadArbitros < 2 ||
                                          cantidadMesas < 2
                                            ? "El partido necesita 2 árbitros y 2 personas de mesa"
                                            : "Finalizar partido"
                                        }
                                      >
                                        Finalizar
                                      </button>

                                      <button
                                        className="boton-accion boton-desactivar"
                                        type="button"
                                        onClick={() =>
                                          cambiarEstadoPartido(
                                            partido,
                                            "CANCELADO",
                                          )
                                        }
                                        disabled={
                                          cambiandoEstadoPartidoId ===
                                          partido.id
                                        }
                                      >
                                        Cancelar
                                      </button>
                                    </>
                                  )}

                                  {["FINALIZADO", "CANCELADO"].includes(
                                    partido.estado,
                                  ) && (
                                    <button
                                      className="boton-accion boton-pendiente"
                                      type="button"
                                      onClick={() =>
                                        cambiarEstadoPartido(
                                          partido,
                                          "PENDIENTE",
                                        )
                                      }
                                      disabled={
                                        cambiandoEstadoPartidoId === partido.id
                                      }
                                    >
                                      Reabrir
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* DESIGNACIONES */}
          {seccion === "designaciones" && (
            <>
              <section className="director-tarjeta">
                <h3>Realizar nueva designación</h3>

                <p>
                  Selecciona un partido, el tipo de función y la persona que
                  será designada.
                </p>

                <form
                  className="formulario-designacion"
                  onSubmit={crearDesignacion}
                >
                  <div className="campo-formulario campo-partido-designacion">
                    <label htmlFor="partidoDesignacion">Partido</label>

                    <select
                      id="partidoDesignacion"
                      name="partidoId"
                      value={formularioDesignacion.partidoId}
                      onChange={manejarCambioDesignacion}
                      required
                    >
                      <option value="">Seleccionar partido</option>

                      {partidosDisponibles.map((partido) => (
                        <option key={partido.id} value={partido.id}>
                          {partido.campeonato?.nombre} — {partido.equipoLocal}{" "}
                          vs. {partido.equipoVisita} —{" "}
                          {formatearFechaPartido(partido.fecha)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="tipoDesignacion">Tipo</label>

                    <select
                      id="tipoDesignacion"
                      name="tipo"
                      value={formularioDesignacion.tipo}
                      onChange={manejarCambioDesignacion}
                    >
                      <option value="ARBITRO">Árbitro</option>
                      <option value="MESA">Mesa</option>
                    </select>
                  </div>

                  <div className="campo-formulario campo-persona-designacion">
                    <label htmlFor="buscarPersonaDesignacion">Persona</label>

                    <input
                      id="buscarPersonaDesignacion"
                      type="text"
                      value={busquedaPersonaDesignacion}
                      onChange={(event) => {
                        setBusquedaPersonaDesignacion(event.target.value);

                        setFormularioDesignacion((datosAnteriores) => ({
                          ...datosAnteriores,
                          usuarioId: "",
                        }));
                      }}
                      placeholder={
                        formularioDesignacion.tipo === "ARBITRO"
                          ? "Buscar árbitro..."
                          : "Buscar personal de mesa..."
                      }
                      autoComplete="off"
                    />

                    {busquedaPersonaDesignacion &&
                      !formularioDesignacion.usuarioId && (
                        <div className="resultados-persona-designacion">
                          {personasDesignacionFiltradas.length === 0 ? (
                            <div className="persona-designacion-vacia">
                              No se encontraron personas.
                            </div>
                          ) : (
                            personasDesignacionFiltradas.map((persona) => (
                              <button
                                key={persona.id}
                                type="button"
                                className="opcion-persona-designacion"
                                onClick={() =>
                                  seleccionarPersonaDesignacion(persona)
                                }
                              >
                                {persona.nombre}
                              </button>
                            ))
                          )}
                        </div>
                      )}
                  </div>
                  <div className="campo-formulario">
                    <label htmlFor="observacionDesignacion">Observación</label>

                    <input
                      id="observacionDesignacion"
                      name="observacion"
                      type="text"
                      value={formularioDesignacion.observacion}
                      onChange={manejarCambioDesignacion}
                      placeholder="Ejemplo: Llegar 30 minutos antes"
                    />
                  </div>

                  <div className="campo-formulario campo-boton">
                    <button
                      className="boton"
                      type="submit"
                      disabled={guardandoDesignacion}
                    >
                      {guardandoDesignacion
                        ? "Designando..."
                        : "Crear designación"}
                    </button>
                  </div>
                </form>
              </section>

              <section className="director-tarjeta">
                <div className="encabezado-listado">
                  <div>
                    <h3>Designaciones registradas</h3>

                    <p>
                      Consulta y administra las personas asignadas a cada
                      partido.
                    </p>
                  </div>

                  <button
                    className="boton boton-secundario"
                    type="button"
                    onClick={cargarDesignaciones}
                    disabled={cargandoDesignaciones}
                  >
                    {cargandoDesignaciones ? "Actualizando..." : "Actualizar"}
                  </button>
                </div>

                <div className="filtros-designaciones">
                  <div className="campo-formulario">
                    <label htmlFor="filtroCampeonatoDesignacion">
                      Filtrar por campeonato
                    </label>

                    <select
                      id="filtroCampeonatoDesignacion"
                      value={filtroDesignacionCampeonato}
                      onChange={(event) =>
                        setFiltroDesignacionCampeonato(event.target.value)
                      }
                    >
                      <option value="">Todos los campeonatos</option>

                      {campeonatos.map((campeonato) => (
                        <option key={campeonato.id} value={campeonato.id}>
                          {campeonato.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="contenedor-tabla">
                  <table className="tabla-datos tabla-designaciones">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Campeonato</th>
                        <th>Partido</th>
                        <th>Categoría</th>
                        <th>Fecha</th>
                        <th>Tipo</th>
                        <th>Persona</th>
                        <th>Valor</th>
                        <th>Observación</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {cargandoDesignaciones ? (
                        <tr>
                          <td colSpan="10" className="tabla-vacia">
                            Cargando designaciones...
                          </td>
                        </tr>
                      ) : designacionesFiltradas.length === 0 ? (
                        <tr>
                          <td colSpan="10" className="tabla-vacia">
                            No existen designaciones registradas.
                          </td>
                        </tr>
                      ) : (
                        designacionesFiltradas.map((designacion) => (
                          <tr key={designacion.id}>
                            <td>{designacion.id}</td>

                            <td>
                              {designacion.partido?.campeonato?.nombre || "-"}
                            </td>

                            <td>
                              <strong>
                                {designacion.partido?.equipoLocal}
                              </strong>
                              <br />
                              vs. {designacion.partido?.equipoVisita}
                            </td>

                            <td>
                              {designacion.partido?.categoria ||
                                "Sin categoría"}
                            </td>

                            <td>
                              {formatearFechaPartido(
                                designacion.partido?.fecha,
                              )}
                            </td>

                            <td>
                              <span
                                className={`etiqueta-rol etiqueta-${designacion.tipo.toLowerCase()}`}
                              >
                                {formatearTipoDesignacion(designacion.tipo)}
                              </span>
                            </td>

                            <td>{designacion.usuario?.nombre}</td>

                            <td>
                              {formatearDinero(designacion.valorAplicado)}
                            </td>

                            <td>
                              {designacion.observacion || "Sin observación"}
                            </td>

                            <td>
                              <div className="acciones-tabla">
                                <button
                                  className="boton-accion boton-whatsapp"
                                  type="button"
                                  onClick={() =>
                                    enviarWhatsAppDesignacion(designacion)
                                  }
                                  disabled={!designacion.usuario?.telefono}
                                  title={
                                    designacion.usuario?.telefono
                                      ? "Enviar designación por WhatsApp"
                                      : "Usuario sin teléfono registrado"
                                  }
                                >
                                  WhatsApp
                                </button>

                                <button
                                  className="boton-accion boton-desactivar"
                                  type="button"
                                  onClick={() =>
                                    eliminarDesignacion(designacion)
                                  }
                                  disabled={
                                    eliminandoDesignacionId ===
                                      designacion.id ||
                                    designacion.partido?.estado === "FINALIZADO"
                                  }
                                >
                                  {eliminandoDesignacionId === designacion.id
                                    ? "Eliminando..."
                                    : "Eliminar"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* PROGRAMACIÓN ARBITRAL */}
          {seccion === "programacion" && (
            <>
              <section className="director-tarjeta barra-filtros">
                <div>
                  <h3>Programación arbitral</h3>

                  <p>
                    Consulta la programación completa de árbitros y personal de
                    mesa.
                  </p>
                </div>

                <div className="filtros-fecha">
                  <div>
                    <label htmlFor="mesProgramacion">Mes</label>

                    <select
                      id="mesProgramacion"
                      value={mesProgramacion}
                      onChange={(event) => {
                        setMesProgramacion(Number(event.target.value));
                        setFechaProgramacion("");
                      }}
                    >
                      {[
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
                      ].map((nombreMes, indice) => (
                        <option key={nombreMes} value={indice + 1}>
                          {nombreMes}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="anioProgramacion">Año</label>

                    <input
                      id="anioProgramacion"
                      type="number"
                      min="2020"
                      max="2040"
                      value={anioProgramacion}
                      onChange={(event) => {
                        setAnioProgramacion(Number(event.target.value));
                        setFechaProgramacion("");
                      }}
                    />
                  </div>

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
                </div>
              </section>

              {cargandoProgramacion ? (
                <p>Cargando programación arbitral...</p>
              ) : Object.keys(programacionPorFecha).length === 0 ? (
                <div className="tabla-vacia programacion-vacia">
                  {fechaProgramacion
                    ? "No existen partidos programados para la fecha seleccionada."
                    : "No existen partidos programados para el mes seleccionado."}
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
                                  {partido.campeonato?.nombre ||
                                    "Sin campeonato"}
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

          {/* ESTADÍSTICAS DE DESIGNACIONES */}
          {seccion === "estadisticas" && (
            <>
              <section className="director-tarjeta">
                <div className="encabezado-listado">
                  <div>
                    <h3>Estadísticas mensuales de designaciones</h3>

                    <p>
                      Consulta la cantidad de designaciones realizadas a cada
                      árbitro o persona de mesa durante el mes seleccionado.
                    </p>
                  </div>

                  <button
                    className="boton boton-secundario"
                    type="button"
                    onClick={cargarEstadisticasDesignaciones}
                    disabled={cargandoEstadisticas}
                  >
                    {cargandoEstadisticas ? "Actualizando..." : "Actualizar"}
                  </button>
                </div>

                <div className="filtros-estadisticas">
                  {/* MES */}
                  <div className="campo-formulario">
                    <label htmlFor="mesEstadisticas">Mes</label>

                    <select
                      id="mesEstadisticas"
                      name="mes"
                      value={filtroEstadisticas.mes}
                      onChange={manejarFiltroEstadisticas}
                    >
                      <option value="1">Enero</option>
                      <option value="2">Febrero</option>
                      <option value="3">Marzo</option>
                      <option value="4">Abril</option>
                      <option value="5">Mayo</option>
                      <option value="6">Junio</option>
                      <option value="7">Julio</option>
                      <option value="8">Agosto</option>
                      <option value="9">Septiembre</option>
                      <option value="10">Octubre</option>
                      <option value="11">Noviembre</option>
                      <option value="12">Diciembre</option>
                    </select>
                  </div>

                  {/* AÑO */}
                  <div className="campo-formulario">
                    <label htmlFor="anioEstadisticas">Año</label>

                    <input
                      id="anioEstadisticas"
                      name="anio"
                      type="number"
                      min="2000"
                      value={filtroEstadisticas.anio}
                      onChange={manejarFiltroEstadisticas}
                    />
                  </div>

                  {/* CAMPEONATO */}
                  <div className="campo-formulario">
                    <label htmlFor="campeonatoEstadisticas">Campeonato</label>

                    <select
                      id="campeonatoEstadisticas"
                      name="campeonatoId"
                      value={filtroEstadisticas.campeonatoId}
                      onChange={manejarFiltroEstadisticas}
                    >
                      <option value="">Todos los campeonatos</option>

                      {campeonatos.map((campeonato) => (
                        <option key={campeonato.id} value={campeonato.id}>
                          {campeonato.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* NOMBRE */}
                  <div className="campo-formulario filtro-estadisticas-busqueda">
                    <label htmlFor="nombreEstadisticas">Nombre</label>

                    <input
                      id="nombreEstadisticas"
                      name="nombre"
                      type="text"
                      value={filtroEstadisticas.nombre}
                      onChange={manejarFiltroEstadisticas}
                      placeholder="Buscar persona..."
                      autoComplete="off"
                    />

                    {filtroEstadisticas.nombre.trim() !== "" &&
                      !estadisticasDesignaciones.estadisticas.some(
                        (persona) =>
                          persona.nombre === filtroEstadisticas.nombre,
                      ) && (
                        <div className="resultados-estadisticas-persona">
                          {estadisticasDesignaciones.estadisticas
                            .filter((persona) =>
                              persona.nombre
                                .toLowerCase()
                                .includes(
                                  filtroEstadisticas.nombre.toLowerCase(),
                                ),
                            )
                            .map((persona) => (
                              <button
                                key={persona.usuarioId}
                                type="button"
                                className="opcion-estadisticas-persona"
                                onClick={() =>
                                  setFiltroEstadisticas((datosAnteriores) => ({
                                    ...datosAnteriores,
                                    nombre: persona.nombre,
                                  }))
                                }
                              >
                                {persona.nombre}
                              </button>
                            ))}
                        </div>
                      )}
                  </div>

                  {/* ROL */}
                  <div className="campo-formulario">
                    <label htmlFor="rolEstadisticas">Rol</label>

                    <select
                      id="rolEstadisticas"
                      name="rol"
                      value={filtroEstadisticas.rol}
                      onChange={manejarFiltroEstadisticas}
                    >
                      <option value="">Todos los roles</option>
                      <option value="ARBITRO">Árbitro</option>
                      <option value="MESA">Mesa</option>
                    </select>
                  </div>
                </div>
              </section>

              <section className="director-tarjeta">
                <div className="encabezado-detalle-estadisticas">
                  <div>
                    <h3>
                      {estadisticasDesignaciones.periodo
                        ? `${estadisticasDesignaciones.periodo.nombreMes} de ${estadisticasDesignaciones.periodo.anio}`
                        : "Resultado"}
                    </h3>

                    <p>
                      Campeonato:{" "}
                      <strong>
                        {estadisticasDesignaciones.campeonato?.nombre ||
                          "Todos los campeonatos"}
                      </strong>
                    </p>
                  </div>

                  <div className="total-estadisticas">
                    Total de designaciones: {totalDesignacionesEstadisticas}
                  </div>
                </div>

                {/* TARJETAS RESUMEN */}
                <div className="resumen-estadisticas">
                  <div className="tarjeta-resumen-estadistica">
                    <span>Personas visibles</span>

                    <strong>{totalPersonasEstadisticas}</strong>
                  </div>

                  <div className="tarjeta-resumen-estadistica">
                    <span>Designaciones visibles</span>

                    <strong>{totalDesignacionesEstadisticas}</strong>
                  </div>

                  <div className="tarjeta-resumen-estadistica">
                    <span>Promedio por persona</span>

                    <strong>{promedioDesignacionesEstadisticas}</strong>
                  </div>
                </div>

                {/* TABLA */}
                <div className="contenedor-tabla">
                  <table className="tabla-datos tabla-estadisticas">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Nombre</th>
                        <th>Rol</th>
                        <th>Cantidad de designaciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {cargandoEstadisticas ? (
                        <tr>
                          <td colSpan="4" className="tabla-vacia">
                            Cargando estadísticas...
                          </td>
                        </tr>
                      ) : estadisticasFiltradas.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="tabla-vacia">
                            No existen resultados para los filtros
                            seleccionados.
                          </td>
                        </tr>
                      ) : (
                        estadisticasFiltradas.map((persona, indice) => (
                          <tr key={persona.usuarioId}>
                            <td>{indice + 1}</td>

                            <td>
                              <strong>{persona.nombre}</strong>
                            </td>

                            <td>
                              <span
                                className={`etiqueta-rol ${
                                  persona.rol === "ARBITRO"
                                    ? "etiqueta-arbitro"
                                    : "etiqueta-mesa"
                                }`}
                              >
                                {persona.rol === "ARBITRO" ? "Árbitro" : "Mesa"}
                              </span>
                            </td>

                            <td>
                              <span className="cantidad-estadistica">
                                {persona.cantidad}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* PAGOS MENSUALES */}
          {seccion === "pagos" && (
            <>
              <section className="director-tarjeta">
                <div className="encabezado-listado">
                  <div>
                    <h3>Consultar pagos mensuales</h3>

                    <p>
                      El resumen considera únicamente designaciones de partidos
                      finalizados.
                    </p>
                  </div>

                  <button
                    className="boton boton-secundario"
                    type="button"
                    onClick={cargarPagosMensuales}
                    disabled={cargandoPagos}
                  >
                    {cargandoPagos ? "Actualizando..." : "Actualizar"}
                  </button>
                </div>

                <div className="filtros-pagos">
                  <div className="campo-formulario">
                    <label htmlFor="mesPagos">Mes</label>

                    <select
                      id="mesPagos"
                      name="mes"
                      value={filtroPagos.mes}
                      onChange={manejarFiltroPagos}
                    >
                      <option value="1">Enero</option>
                      <option value="2">Febrero</option>
                      <option value="3">Marzo</option>
                      <option value="4">Abril</option>
                      <option value="5">Mayo</option>
                      <option value="6">Junio</option>
                      <option value="7">Julio</option>
                      <option value="8">Agosto</option>
                      <option value="9">Septiembre</option>
                      <option value="10">Octubre</option>
                      <option value="11">Noviembre</option>
                      <option value="12">Diciembre</option>
                    </select>
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="anioPagos">Año</label>

                    <input
                      id="anioPagos"
                      name="anio"
                      type="number"
                      min="2000"
                      max="2100"
                      value={filtroPagos.anio}
                      onChange={manejarFiltroPagos}
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="rolPago">Rol</label>

                    <select
                      id="rolPago"
                      value={filtroRolPago}
                      onChange={(event) => {
                        setFiltroRolPago(event.target.value);
                        setFiltroPersonaPago("");
                        setBusquedaPersonaPago("");
                      }}
                    >
                      <option value="">Todos los roles</option>
                      <option value="ARBITRO">Árbitro</option>
                      <option value="MESA">Mesa</option>
                    </select>
                  </div>

                  <div className="campo-formulario campo-persona-pago">
                    <label htmlFor="buscarPersonaPago">Persona</label>

                    <input
                      id="buscarPersonaPago"
                      type="text"
                      value={busquedaPersonaPago}
                      onChange={(event) => {
                        setBusquedaPersonaPago(event.target.value);
                        setFiltroPersonaPago("");
                      }}
                      placeholder="Buscar persona..."
                      autoComplete="off"
                    />

                    {busquedaPersonaPago.trim() !== "" &&
                      !personasPagos.some(
                        (persona) => persona.nombre === busquedaPersonaPago,
                      ) && (
                        <div className="resultados-persona-pago">
                          {personasPagosFiltradas.length === 0 ? (
                            <div className="persona-pago-vacia">
                              No se encontraron personas.
                            </div>
                          ) : (
                            personasPagosFiltradas.map((persona) => (
                              <button
                                key={persona.id}
                                type="button"
                                className="opcion-persona-pago"
                                onClick={() => seleccionarPersonaPago(persona)}
                              >
                                {persona.nombre}
                              </button>
                            ))
                          )}
                        </div>
                      )}
                  </div>

                  <div className="campo-formulario campo-boton">
                    <button
                      className="boton"
                      type="button"
                      onClick={cargarPagosMensuales}
                      disabled={cargandoPagos}
                    >
                      {cargandoPagos ? "Consultando..." : "Consultar"}
                    </button>
                  </div>
                </div>
              </section>

              <section className="director-tarjeta">
                <div className="encabezado-listado">
                  <div>
                    <h3>
                      Resumen de{" "}
                      {pagosMensuales.periodo?.nombreMes || "mes seleccionado"}{" "}
                      {pagosMensuales.periodo?.anio || filtroPagos.anio}
                    </h3>

                    <p>Pagos correspondientes a árbitros y personal de mesa.</p>
                  </div>
                </div>

                <div className="resumen-pagos-totales">
                  <div className="tarjeta-total-pago">
                    <span>Designaciones pagadas</span>
                    <strong>{totalDesignacionesFiltradas}</strong>
                  </div>

                  <div className="tarjeta-total-pago">
                    <span>Total mensual</span>
                    <strong>{formatearDinero(totalMensualFiltrado)}</strong>
                  </div>
                </div>

                <div className="contenedor-tabla">
                  <table className="tabla-datos tabla-pagos">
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
                      {cargandoPagos ? (
                        <tr>
                          <td colSpan="6" className="tabla-vacia">
                            Cargando pagos mensuales...
                          </td>
                        </tr>
                      ) : pagosFiltrados.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="tabla-vacia">
                            No existen pagos registrados para los filtros
                            seleccionados.
                          </td>
                        </tr>
                      ) : (
                        pagosFiltrados.map((pago) => (
                          <tr
                            key={`${pago.usuarioId}-${pago.campeonatoId}-${pago.valorUnitario}`}
                          >
                            <td>{pago.persona}</td>

                            <td>
                              <span
                                className={`etiqueta-rol etiqueta-${pago.rol.toLowerCase()}`}
                              >
                                {pago.rol === "ARBITRO" ? "ÁRBITRO" : "MESA"}
                              </span>
                            </td>

                            <td>{pago.campeonato}</td>

                            <td>{pago.partidos}</td>

                            <td>{formatearDinero(pago.valorUnitario)}</td>

                            <td>
                              <strong>{formatearDinero(pago.subtotal)}</strong>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>

                    {pagosFiltrados.length > 0 && (
                      <tfoot>
                        <tr>
                          <td colSpan="3">
                            <strong>Total mensual</strong>
                          </td>

                          <td>
                            <strong>{totalDesignacionesFiltradas}</strong>
                          </td>

                          <td></td>

                          <td>
                            <strong>
                              {formatearDinero(totalMensualFiltrado)}
                            </strong>
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </section>
            </>
          )}

          {/* PUBLICACIONES */}
          {seccion === "publicaciones" && (
            <>
              <section className="director-tarjeta">
                <h3>
                  {publicacionEditandoId
                    ? "Editar publicación"
                    : "Crear nueva publicación"}
                </h3>

                <p>
                  Crea noticias y publicaciones que posteriormente podrán
                  mostrarse en la página pública.
                </p>

                <form
                  className="formulario-publicacion"
                  onSubmit={guardarPublicacion}
                >
                  <div className="campo-formulario">
                    <label htmlFor="tituloPublicacion">Título</label>

                    <input
                      id="tituloPublicacion"
                      name="titulo"
                      type="text"
                      value={formularioPublicacion.titulo}
                      onChange={manejarCambioPublicacion}
                      placeholder="Ejemplo: Inicio del Campeonato Regional"
                      required
                    />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="tipoPublicacion">Tipo</label>

                    <select
                      id="tipoPublicacion"
                      name="tipo"
                      value={formularioPublicacion.tipo}
                      onChange={manejarCambioPublicacion}
                    >
                      <option value="NOTICIA">Noticia</option>
                      <option value="PUBLICACION">Publicación</option>
                    </select>
                  </div>

                  <div className="campo-formulario campo-imagen-publicacion">
                    <label>Imagen (opcional)</label>

                    <div className="opciones-imagen">
                      <label>
                        <input
                          type="radio"
                          name="tipoImagenPublicacion"
                          value="url"
                          checked={tipoImagenPublicacion === "url"}
                          onChange={() => {
                            setTipoImagenPublicacion("url");
                            setArchivoImagenPublicacion(null);
                          }}
                        />
                        URL
                      </label>

                      <label>
                        <input
                          type="radio"
                          name="tipoImagenPublicacion"
                          value="archivo"
                          checked={tipoImagenPublicacion === "archivo"}
                          onChange={() => {
                            setTipoImagenPublicacion("archivo");

                            setFormularioPublicacion((datosAnteriores) => ({
                              ...datosAnteriores,
                              imagenUrl: "",
                            }));
                          }}
                        />
                        Subir archivo
                      </label>
                    </div>

                    {tipoImagenPublicacion === "url" ? (
                      <input
                        id="imagenPublicacion"
                        name="imagenUrl"
                        type="url"
                        value={formularioPublicacion.imagenUrl}
                        onChange={manejarCambioPublicacion}
                        placeholder="https://ejemplo.com/imagen.jpg"
                      />
                    ) : (
                      <>
                        <input
                          id="archivoImagenPublicacion"
                          type="file"
                          accept="image/png, image/jpeg, image/webp, image/gif"
                          onChange={manejarArchivoPublicacion}
                        />

                        {archivoImagenPublicacion && (
                          <small>
                            Imagen seleccionada: {archivoImagenPublicacion.name}
                          </small>
                        )}
                      </>
                    )}
                  </div>
                  <div className="campo-formulario campo-contenido-publicacion">
                    <label htmlFor="contenidoPublicacion">Contenido</label>

                    <textarea
                      id="contenidoPublicacion"
                      name="contenido"
                      value={formularioPublicacion.contenido}
                      onChange={manejarCambioPublicacion}
                      placeholder="Escribe aquí el contenido de la publicación..."
                      rows="6"
                      required
                    />
                  </div>

                  {!publicacionEditandoId && (
                    <label className="opcion-publicar">
                      <input
                        name="publicada"
                        type="checkbox"
                        checked={formularioPublicacion.publicada}
                        onChange={manejarCambioPublicacion}
                      />

                      <span>Publicar inmediatamente</span>
                    </label>
                  )}

                  <div className="acciones-formulario">
                    <button
                      className="boton"
                      type="submit"
                      disabled={guardandoPublicacion}
                    >
                      {guardandoPublicacion
                        ? "Guardando..."
                        : publicacionEditandoId
                          ? "Guardar cambios"
                          : formularioPublicacion.publicada
                            ? "Crear y publicar"
                            : "Guardar borrador"}
                    </button>

                    {publicacionEditandoId && (
                      <button
                        className="boton boton-gris"
                        type="button"
                        onClick={cancelarEdicionPublicacion}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </section>

              <section className="director-tarjeta">
                <div className="encabezado-listado">
                  <div>
                    <h3>Publicaciones registradas</h3>

                    <p>
                      Administra las noticias, publicaciones y borradores del
                      sistema.
                    </p>
                  </div>

                  <button
                    className="boton boton-secundario"
                    type="button"
                    onClick={cargarPublicaciones}
                    disabled={cargandoPublicaciones}
                  >
                    {cargandoPublicaciones ? "Actualizando..." : "Actualizar"}
                  </button>
                </div>

                <div className="contenedor-tabla">
                  <table className="tabla-datos tabla-publicaciones">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Título</th>
                        <th>Tipo</th>
                        <th>Autor</th>
                        <th>Fecha</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {cargandoPublicaciones ? (
                        <tr>
                          <td colSpan="7" className="tabla-vacia">
                            Cargando publicaciones...
                          </td>
                        </tr>
                      ) : publicaciones.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="tabla-vacia">
                            No existen publicaciones registradas.
                          </td>
                        </tr>
                      ) : (
                        publicaciones.map((publicacion) => (
                          <tr key={publicacion.id}>
                            <td>{publicacion.id}</td>

                            <td>
                              <strong>{publicacion.titulo}</strong>

                              {publicacion.imagenUrl && (
                                <>
                                  <br />
                                  <small>Con imagen</small>
                                </>
                              )}
                            </td>

                            <td>
                              {publicacion.tipo === "NOTICIA"
                                ? "NOTICIA"
                                : "PUBLICACIÓN"}
                            </td>

                            <td>{publicacion.autor?.nombre || "-"}</td>

                            <td>
                              {formatearFechaPublicacion(publicacion.creadoEn)}
                            </td>

                            <td>
                              <span
                                className={
                                  publicacion.publicada
                                    ? "estado-publicacion-publicada"
                                    : "estado-publicacion-borrador"
                                }
                              >
                                {publicacion.publicada
                                  ? "PUBLICADA"
                                  : "BORRADOR"}
                              </span>
                            </td>

                            <td>
                              <div className="acciones-tabla">
                                <button
                                  className="boton-accion boton-editar"
                                  type="button"
                                  onClick={() => editarPublicacion(publicacion)}
                                >
                                  Editar
                                </button>

                                <button
                                  className={
                                    publicacion.publicada
                                      ? "boton-accion boton-pendiente"
                                      : "boton-accion boton-finalizar"
                                  }
                                  type="button"
                                  onClick={() =>
                                    cambiarEstadoPublicacion(publicacion)
                                  }
                                  disabled={
                                    cambiandoEstadoPublicacionId ===
                                    publicacion.id
                                  }
                                >
                                  {cambiandoEstadoPublicacionId ===
                                  publicacion.id
                                    ? "Guardando..."
                                    : publicacion.publicada
                                      ? "Borrador"
                                      : "Publicar"}
                                </button>

                                <button
                                  className="boton-accion boton-desactivar"
                                  type="button"
                                  onClick={() =>
                                    eliminarPublicacion(publicacion)
                                  }
                                  disabled={
                                    eliminandoPublicacionId === publicacion.id
                                  }
                                >
                                  {eliminandoPublicacionId === publicacion.id
                                    ? "Eliminando..."
                                    : "Eliminar"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default PanelDirector;
