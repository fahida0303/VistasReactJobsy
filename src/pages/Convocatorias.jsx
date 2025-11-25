import React, { useState, useEffect } from "react";
import { Briefcase, MapPin, Clock, Search, Eye } from "lucide-react";
import { candidatosAPI, enviarCVaN8N} from "../services/api"; // Asegúrate de que la ruta sea correcta


const Convocatorias = () => {
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔹 1. CARGAR CONVOCATORIAS DESDE EL BACKEND
  useEffect(() => {
    const fetchConvocatorias = async () => {
      try {
        setLoading(true);
        // Llamamos al endpoint GET /api/Candidatos/convocatorias
        const response = await candidatosAPI.obtenerConvocatorias();
        
        if (response.data.exito) {
          // Mapeamos la respuesta del Backend a la estructura visual del Frontend
          const convocatoriasReales = response.data.convocatorias.map((c) => ({
            id: c.id,
            title: c.titulo,
            company: "Empresa Aliada", // Placeholder (si tu query no trae nombre empresa)
            location: "Valledupar · Híbrido", // Placeholder
            match: "N/A",
            type: "Tiempo completo",
            salary: "A convenir",
            // Formateamos la fecha para que se vea amigable
            date: new Date(c.fechaInicio).toLocaleDateString(), 
            description: c.descripcion || "Sin descripción disponible.",
            requirements: "Ver detalle para más información.",
            totalPostulaciones: c.totalPostulaciones
          }));
          
          setJobs(convocatoriasReales);
        }
      } catch (error) {
        console.error("Error cargando convocatorias:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchConvocatorias();
  }, []);

  const filterOptions = ["Todos", "Pasantía", "Tiempo parcial", "Práctica"];

  // Lógica de filtrado
  const filteredJobs = jobs.filter((job) => {
    const bySearch =
      search.trim() === ""
        ? true
        : job.title.toLowerCase().includes(search.toLowerCase()) ||
          job.company.toLowerCase().includes(search.toLowerCase());
    return bySearch;
  });

  // 🔹 2. FUNCIÓN DE POSTULACIÓN (CORREGIDA)
  const handleApply = async (job) => {
    // Obtener usuario logueado del localStorage
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
      alert("Por favor inicia sesión para postularte.");
      return;
    }

    if (!window.confirm(`¿Quieres postularte a "${job.title}"?`)) return;

    try {
     
      const datosPostulacion = {
         IdCandidato: user.idUsuario,       // ID numérico del usuario logueado
         TelegramId: user.telegramId || "", // Opcional si viene de web
         IdConvocatoria: job.id
      };

      console.log("Enviando datos:", datosPostulacion); // Para depurar

      const response = await candidatosAPI.postular(datosPostulacion);

      if (response.data.exito) {
        await enviarCVaN8N({
        idCandidato: user.idUsuario,
        idConvocatoria: job.id,
        cvUrl: user.cvUrl || null // opcional si tu backend lo guarda
      });

      alert("¡Postulación exitosa! Tu CV está siendo evaluado con IA.");
      setSelectedJob(null);
    } else {
      alert("⚠️ " + response.data.mensaje);
    }
  } catch (error) {
    console.error(error);
    alert(" Ocurrió un error al intentar postularse.");
  }
};

  return (
    <div className="relative min-h-screen">
      {/* 🌌 FONDO */}
      <div
        className="
          absolute inset-0 
          -m-6 md:-m-8 lg:-m-10
          bg-cover bg-center bg-no-repeat
        "
        style={{ backgroundImage: "url('/fondo-jobsy.jpeg')" }}
      />

      {/* ⭐ PANEL PRINCIPAL */}
      <div
        className="
          relative z-10 w-full 
          bg-white/70 backdrop-blur-xl
          shadow-[0_18px_60px_rgba(15,23,42,0.25)]
          border border-white/40
          rounded-[32px]
          p-6 md:p-8 lg:p-10
        "
      >
        {/* HEADER */}
        <div className="mb-8">
          <p className="text-sm text-slate-600">
            Explora las oportunidades disponibles
          </p>
          <h1 className="text-2xl font-semibold text-slate-900">
            Convocatorias activas
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Datos en tiempo real desde JobsyDB.
          </p>
        </div>

        {/* BUSCADOR */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="w-full md:max-w-md">
            <div className="flex items-center gap-2 bg-white/80 border border-slate-200 rounded-full px-4 py-2 shadow-sm">
              <Search size={16} className="text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por título..."
                className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* LISTA DE CONVOCATORIAS */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-10 text-slate-500">Cargando ofertas...</div>
          ) : filteredJobs.length === 0 ? (
            <p className="text-sm text-slate-500">
              No hay convocatorias disponibles en este momento.
            </p>
          ) : (
            filteredJobs.map((job) => (
              <div
                key={job.id}
                className="
                  bg-white/70 backdrop-blur-lg
                  border border-slate-200
                  rounded-2xl px-4 py-4
                  flex flex-col md:flex-row md:items-center md:justify-between
                  hover:shadow-lg transition
                "
              >
                {/* INFO */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {job.title}
                  </h3>
                  <p className="text-sm text-slate-500">{job.company}</p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-sky-50 text-sky-700 text-xs">
                      <MapPin size={13} />
                      {job.location}
                    </span>
                    <span className="inline-flex text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-700">
                      {job.type}
                    </span>
                    <span className="inline-flex text-xs px-2 py-1 rounded-full bg-amber-50 text-amber-700">
                      {job.salary}
                    </span>
                  </div>

                  <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                    <Clock size={12} />
                    Publicado: {job.date}
                  </p>
                </div>

                {/* ACCIONES */}
                <div className="mt-3 md:mt-0 flex flex-col items-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedJob(job)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
                  >
                    <Eye size={13} />
                    Ver detalles
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApply(job)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-sky-600 text-white hover:bg-sky-700 transition"
                  >
                    Postularme
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="h-4" /> 
      </div>

      {/* MODAL DETALLES */}
      {selectedJob && (
        <div className="fixed inset-0 z-40 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-slate-900/50"
            onClick={() => setSelectedJob(null)}
          />
          <div className="relative z-50 w-full max-w-md bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/60 p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[11px] text-slate-500 uppercase tracking-wide">
                  Detalle de la convocatoria
                </p>
                <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Briefcase size={16} className="text-sky-600" />
                  {selectedJob.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
              >
                ×
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <p>
                <span className="font-semibold">Descripción:</span>{" "}
                {selectedJob.description}
              </p>
              <p>
                <span className="font-semibold">Postulaciones actuales:</span>{" "}
                {selectedJob.totalPostulaciones}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                handleApply(selectedJob);
                setSelectedJob(null); // Cerramos el modal después de postular
              }}
              className="mt-4 w-full rounded-full py-2.5 text-xs font-semibold bg-sky-600 text-white shadow-md hover:bg-sky-700 transition"
            >
              Postularme a esta convocatoria
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Convocatorias;