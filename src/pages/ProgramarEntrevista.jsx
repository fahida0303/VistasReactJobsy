import React, { useEffect, useState } from "react";


import { 
  Calendar, 
  Clock, 
  User, 
  Briefcase, 
  Link2, 
  RefreshCw, 
  Video, 
  MapPin, 
  AlertCircle 
} from "lucide-react";
import api from "../services/api";

const ProgramarEntrevista = () => {
  const [entrevistas, setEntrevistas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 🔹 CARGAR ENTREVISTAS REALES (FILTRADAS POR RECLUTADOR)
  const cargarEntrevistas = async () => {
    try {
      setLoading(true);
      setError("");

      // 1. Obtener el usuario logueado para saber su ID
      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
          setError("No se encontró sesión activa.");
          setLoading(false);
          return;
      }
      const user = JSON.parse(storedUser);

      // 2. Llamamos al endpoint enviando el idReclutador
      // Esto asegura que solo veas TUS entrevistas
      const res = await api.get(`/Calendario/proximas?dias=30&idReclutador=${user.idUsuario}`).catch(() => null);

      if (res?.data?.exito) {
        const lista = res.data.entrevistas.map((e) => ({
          id: e.idReunion,
          idCandidato: 0,
          nombreCandidato: e.candidato || "Candidato",
          idConvocatoria: 0,
          tituloConvocatoria: "Proceso de Selección", 
          empresa: "Tu Empresa",
          fecha: e.fecha.split(" ")[0], 
          hora: e.fecha.split(" ")[1],
          modo: e.enlaceMeet ? "Virtual (Meet)" : "Presencial",
          enlace: e.enlaceMeet,
          estado: e.estado,
        }));
        
        setEntrevistas(lista);
      } else {
        setError("No se pudieron cargar las entrevistas.");
      }
    } catch (err) {
      console.error("Error:", err);
      setError("Ocurrió un error al conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarEntrevistas();
  }, []);

  const getEstadoColor = (estado) => {
    const s = estado?.toLowerCase() || "";
    if (s.includes("confirmada")) return "bg-emerald-100 text-emerald-700";
    if (s.includes("pendiente")) return "bg-amber-100 text-amber-700";
    if (s.includes("cancelada")) return "bg-rose-100 text-rose-700";
    return "bg-slate-100 text-slate-600";
  };

  return (
    <div className="relative min-h-full w-full">
      {/* FONDO SIN MÁRGENES */}
      <div 
        className="fixed inset-0 -z-10" 
        style={{ backgroundImage: "url('/fondo-jobsy.jpeg')", backgroundSize: "cover", backgroundPosition: "center" }} 
      />
      <div className="fixed inset-0 bg-white/30 backdrop-blur-[2px] -z-10" />

      {/* Panel principal */}
      <div className="relative z-10 p-4 sm:p-6 md:p-8">
        <div className="max-w-5xl mx-auto bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/60 p-6 sm:p-8 space-y-6 animate-fade-in">
          
          {/* Header */}
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm text-slate-600">
                Agenda inteligente
              </p>
              <h1 className="text-2xl font-bold text-slate-900">
                Mis Entrevistas
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Aquí verás únicamente las entrevistas asignadas a ti.
              </p>
            </div>

            <button
              onClick={cargarEntrevistas}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-white border border-slate-200 shadow-sm hover:bg-slate-50 transition text-slate-600"
            >
              <RefreshCw size={16} />
              Actualizar lista
            </button>
          </header>

          {/* Mensajes de Error */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
              <AlertCircle size={18}/> {error}
            </div>
          )}

          {/* Contenido */}
          {loading ? (
            <div className="py-20 text-center text-slate-500">Cargando agenda...</div>
          ) : entrevistas.length === 0 ? (
            <div className="py-16 text-center text-slate-500 bg-white/50 rounded-2xl border border-dashed border-slate-300">
              <Calendar size={40} className="mx-auto mb-3 text-slate-300"/>
              <p className="font-medium">No tienes entrevistas programadas</p>
              <p className="text-xs mt-1">Acepta candidatos en la sección "Candidatos" para agendar automáticamente.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {entrevistas.map((e) => (
                <div
                  key={e.id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-100 rounded-2xl bg-white/90 px-5 py-4 hover:shadow-md transition"
                >
                  {/* Izquierda: Info Principal */}
                  <div className="flex items-start gap-4">
                     {/* Fecha grande */}
                     <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-xl w-16 h-16 min-w-[4rem]">
                        <span className="text-xs font-bold text-slate-400 uppercase">{new Date(e.fecha).toLocaleString('es-ES', { month: 'short' })}</span>
                        <span className="text-xl font-bold text-slate-800">{new Date(e.fecha).getDate()}</span>
                     </div>

                     <div>
                        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            {e.nombreCandidato}
                            <span className={`text-[10px] px-2 py-0.5 rounded-full ${getEstadoColor(e.estado)}`}>
                                {e.estado}
                            </span>
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                            <Briefcase size={12}/> {e.tituloConvocatoria}
                        </p>
                        
                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-600">
                            <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md">
                                <Clock size={12}/> {e.hora}
                            </span>
                            <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md">
                                {e.enlace ? <Video size={12} className="text-indigo-500"/> : <MapPin size={12} className="text-rose-500"/>} 
                                {e.modo}
                            </span>
                        </div>
                     </div>
                  </div>

                  {/* Derecha: Acciones */}
                  <div className="flex items-center gap-3">
                    {e.enlace ? (
                      <a
                        href={e.enlace}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition shadow-md shadow-indigo-200"
                      >
                        <Video size={14} /> Unirse a Meet
                      </a>
                    ) : (
                       <span className="text-xs text-slate-400 italic">Sin enlace virtual</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgramarEntrevista;