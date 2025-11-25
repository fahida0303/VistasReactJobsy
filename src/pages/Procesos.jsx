import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { reclutadorAPI } from "../services/api"; // Importamos la API real
import {
  ClipboardList,
  User,
  Briefcase,
  Clock,
  Users,
  CheckCircle2,
  ChevronRight,
  X,
  AlertCircle,
  Loader2
} from "lucide-react";

const Procesos = () => {
  const navigate = useNavigate();
  const [procesos, setProcesos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProceso, setSelectedProceso] = useState(null);
  const [error, setError] = useState("");

  // 🔹 CARGAR DATOS REALES
  useEffect(() => {
    const fetchProcesos = async () => {
      try {
        setLoading(true);
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user) return;

        // 1. Obtener mis vacantes
        const resVacantes = await reclutadorAPI.obtenerMisVacantes(user.idUsuario).catch(() => null);

        if (resVacantes?.data?.exito) {
          const listaVacantes = resVacantes.data.convocatorias;
          let todosLosProcesos = [];

          // 2. Recorrer cada vacante y buscar sus candidatos
          await Promise.all(
            listaVacantes.map(async (vacante) => {
              try {
                const resCand = await reclutadorAPI.obtenerCandidatosPorConvocatoria(vacante.id);
                const candidatos = resCand.data.candidatos || [];

                // Mapear a la estructura de la vista
                const procesosVacante = candidatos.map((cand) => {
                  // Lógica simple para determinar estado/acción visual
                  let estado = cand.estado || "Pendiente";
                  let etapa = "Revisión inicial";
                  let accion = "Revisar perfil";

                  if (cand.score > 0) {
                    etapa = "Evaluado por IA";
                    accion = "Tomar decisión";
                  }
                  if (estado === "Seleccionado" || estado === "Aceptado") {
                    etapa = "Fase Final";
                    accion = "Agendar entrevista";
                    estado = "En proceso"; // Visualmente amigable
                  }
                  if (estado === "Rechazado") {
                    etapa = "Proceso cerrado";
                    accion = "N/A";
                  }

                  return {
                    id: cand.idPostulacion, // ID único del proceso
                    idConvocatoria: vacante.id,
                    tituloConvocatoria: vacante.titulo,
                    empresa: "Tu Empresa", // O vacante.empresa si el back lo trae
                    candidato: cand.nombre,
                    idCandidato: cand.idCandidato || 0,
                    correo: cand.correo,
                    etapaActual: etapa,
                    estado: estado,
                    proximaAccion: accion,
                    score: cand.score,
                    fechaProxima: "Pendiente", 
                    modo: "Híbrido"
                  };
                });

                todosLosProcesos = [...todosLosProcesos, ...procesosVacante];
              } catch (err) {
                console.warn(`Error cargando candidatos de vacante ${vacante.id}`);
              }
            })
          );

          // Ordenar: Pendientes primero, luego por ID descendente
          todosLosProcesos.sort((a, b) => {
             if (a.estado === "Pendiente" && b.estado !== "Pendiente") return -1;
             if (a.estado !== "Pendiente" && b.estado === "Pendiente") return 1;
             return b.id - a.id;
          });

          setProcesos(todosLosProcesos);
        }
      } catch (err) {
        console.error("Error general:", err);
        setError("No se pudieron cargar los procesos.");
      } finally {
        setLoading(false);
      }
    };

    fetchProcesos();
  }, []);

  const getEstadoBadge = (estado) => {
    const s = estado?.toLowerCase() || "";
    if (s.includes("proceso") || s.includes("seleccionado") || s.includes("aceptado")) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-medium">
          <ClipboardList size={11} /> En proceso
        </span>
      );
    }
    if (s.includes("pendiente")) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-medium">
          <Clock size={11} /> Pendiente
        </span>
      );
    }
    if (s.includes("rechazado")) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-medium">
          <X size={11} /> Rechazado
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium">
        <CheckCircle2 size={11} /> {estado}
      </span>
    );
  };

  return (
    <div className="relative min-h-full w-full">
      {/* FONDO SIN MÁRGENES */}
      <div 
        className="fixed inset-0 -z-10" 
        style={{ 
            backgroundImage: "url('/fondo-jobsy.jpeg')", 
            backgroundSize: "cover", 
            backgroundPosition: "center" 
        }} 
      />
      <div className="fixed inset-0 bg-white/30 backdrop-blur-[2px] -z-10" />

      {/* Panel principal */}
      <div className="relative z-10 p-4 sm:p-6 md:p-8">
        <div className="max-w-6xl mx-auto bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/60 p-6 sm:p-8 space-y-6 animate-fade-in">
          
          {/* Header */}
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm text-slate-600">
                Seguimiento visual del flujo de selección
              </p>
              <h1 className="text-2xl font-bold text-slate-900">
                Procesos de selección
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Gestiona a todos tus candidatos y revisa en qué etapa se encuentran.
              </p>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/70 border border-slate-100 shadow-sm">
                <Users size={12} className="text-sky-600"/>
                <span className="font-bold text-slate-700">{procesos.length}</span> procesos totales
              </div>
            </div>
          </header>

          {/* Error */}
          {error && (
             <div className="bg-rose-50 text-rose-600 p-3 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle size={16}/> {error}
             </div>
          )}

          {/* Contenido */}
          {loading ? (
            <div className="py-20 text-center text-slate-500 flex flex-col items-center gap-2">
                <Loader2 className="animate-spin text-sky-600" size={24}/>
                <p>Cargando procesos...</p>
            </div>
          ) : procesos.length === 0 ? (
            <div className="py-16 text-center text-slate-500 bg-white/50 rounded-2xl border border-dashed border-slate-300">
              <Briefcase size={32} className="mx-auto mb-2 text-slate-300"/>
              <p>No tienes procesos activos.</p>
              <p className="text-xs mt-1">Publica una vacante y espera postulaciones.</p>
            </div>
          ) : (
            <section className="space-y-3">
              {procesos.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border border-slate-100 rounded-2xl px-4 py-3 bg-white/90 hover:shadow-md transition cursor-pointer"
                  onClick={() => setSelectedProceso(p)}
                >
                  {/* Izquierda: info candidato + vacante */}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                      {p.candidato.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-slate-900 flex items-center gap-1">
                          {p.candidato}
                        </p>
                        {p.score > 0 && (
                            <span className="text-[10px] bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded border border-amber-100">
                                ★ {p.score}
                            </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Briefcase size={12} className="text-slate-400" />
                        {p.tituloConvocatoria}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                          {p.etapaActual}
                        </span>
                        {getEstadoBadge(p.estado)}
                      </div>
                    </div>
                  </div>

                  {/* Derecha: próxima acción + botón */}
                  <div className="flex flex-col items-end gap-1 text-[11px] text-slate-500 min-w-fit">
                    <p className="flex items-center gap-1">
                      Siguiente paso: <span className="font-semibold text-sky-700">{p.proximaAccion}</span>
                    </p>
                    
                    <button
                      type="button"
                      onClick={(e) => {
                          e.stopPropagation(); // Evitar doble click con el div padre
                          setSelectedProceso(p);
                      }}
                      className="mt-1 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-sky-600 transition"
                    >
                      Ver detalles
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>

      {/* MODAL DETALLES DEL PROCESO */}
      {selectedProceso && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setSelectedProceso(null)}
          />
          <div className="relative z-50 w-full max-w-md bg-white rounded-2xl shadow-2xl border border-white/20 p-6 animate-fade-in-up">
            
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wide font-bold">Detalle del proceso</p>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  {selectedProceso.candidato}
                </h2>
                <p className="text-sm text-sky-600">{selectedProceso.correo}</p>
              </div>
              <button
                onClick={() => setSelectedProceso(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3 text-sm text-slate-600">
              <div>
                <p className="text-xs text-slate-400">Vacante</p>
                <p className="font-semibold text-slate-800">{selectedProceso.tituloConvocatoria}</p>
              </div>
              
              <div className="flex justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Estado</p>
                    <p className="font-medium text-emerald-600">{selectedProceso.estado}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Puntuación</p>
                    <p className="font-bold text-amber-500">{selectedProceso.score || "N/A"}</p>
                  </div>
              </div>

              <div className="pt-2 border-t border-slate-200">
                 <p className="text-xs text-slate-400 mb-1">Próxima Acción Sugerida</p>
                 <div className="flex items-center gap-2 text-sky-700 bg-sky-50 p-2 rounded-lg">
                    <Clock size={14}/> {selectedProceso.proximaAccion}
                 </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
                <button 
                    onClick={() => navigate("/dashboard/candidatos")}
                    className="w-full py-2.5 bg-[#032441] text-white rounded-xl font-bold text-sm hover:bg-sky-900 transition shadow-lg shadow-sky-900/20"
                >
                    Gestionar en Candidatos
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Procesos;