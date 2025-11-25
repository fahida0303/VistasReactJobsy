import React, { useEffect, useState } from "react";
import {
  Briefcase,
  Calendar,
  Clock,
  MapPin,
  TrendingUp,
  CheckCircle2,
  XCircle,
  ClipboardList,
  Eye,
  User,
  X // 🟢 Importado para evitar errores
} from "lucide-react";
import { reclutadorAPI, candidatosAPI, enviarCVaN8N } from "../services/api";

const DashboardCandidato = () => {
  const [user, setUser] = useState(null);
  
  // Estados para datos reales
  const [stats, setStats] = useState({
    postulaciones: 0,
    entrevistas: 0,
    perfilCompletado: 0
  });
  
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) return;

      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      try {
        setLoading(true);
        const idIdentifier = parsedUser.telegramId || parsedUser.idUsuario;

        // 1. Obtener Estado (Postulaciones y Datos del Candidato)
        const resEstado = await candidatosAPI.obtenerEstado(idIdentifier).catch(() => null);
        
        // 2. Obtener Convocatorias (Para recomendaciones)
        const resConvocatorias = await candidatosAPI.obtenerConvocatorias().catch(() => null);

        // --- PROCESAR DATOS ---
        let misPostulaciones = [];
        let entrevistasCount = 0;
        let perfilScore = 50; // Base por registrarse

        if (resEstado && resEstado.data) {
          // Postulaciones
          if (resEstado.data.postulaciones) {
            misPostulaciones = resEstado.data.postulaciones.map(p => ({
              id: p.id,
              title: p.convocatoria,
              company: "Empresa Aliada", 
              status: p.estado,
              step: p.estado === "Pendiente" ? "En revisión" : p.estado,
              date: new Date(p.fecha).toLocaleDateString()
            }));
            setApplications(misPostulaciones);

            // Contar entrevistas (estados avanzados)
            entrevistasCount = misPostulaciones.filter(p => 
                p.status.toLowerCase().includes("entrevista") || 
                p.status.toLowerCase().includes("seleccionado")
            ).length;
          }

          // Calcular porcentaje de perfil
          if (resEstado.data.candidato) {
             const c = resEstado.data.candidato;
             if (c.nivelFormacion) perfilScore += 15;
             if (c.experiencia) perfilScore += 15;
             if (c.foto) perfilScore += 20;
             // Tope 100%
             if (perfilScore > 100) perfilScore = 100;
          }
        }

        // --- RECOMENDACIONES ---
        if (resConvocatorias && resConvocatorias.data && resConvocatorias.data.convocatorias) {
          const recs = resConvocatorias.data.convocatorias.slice(0, 3).map(c => ({
            id: c.id,
            title: c.titulo,
            company: "Empresa Aliada",
            location: "Valledupar · Híbrido",
            match: "Nuevo",
            type: "Tiempo completo",
            published: "Reciente",
            description: c.descripcion,
            totalPostulaciones: c.totalPostulaciones
          }));
          setRecommendedJobs(recs);
        }

        // --- ACTUALIZAR STATS ---
        setStats({
          postulaciones: misPostulaciones.length,
          entrevistas: entrevistasCount,
          perfilCompletado: perfilScore
        });

      } catch (error) {
        console.error("Error cargando dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleApplyQuick = async (job) => {
    if (!user) return;
    if (!window.confirm(`¿Postularte a ${job.title}?`)) return;

    try {
       const payload = {
         IdCandidato: user.idUsuario,
         TelegramId: user.telegramId || "",
         IdConvocatoria: job.id
       };
       
       const res = await candidatosAPI.postular(payload);
       if(res.data.exito) {
           await enviarCVaN8N({
           idCandidato: user.idUsuario,
           idConvocatoria: job.id
      });
       alert(" Postulación enviada.");
       window.location.reload();
       } else {
           alert("⚠️ " + res.data.mensaje);
       }
    } catch (err) {
        alert("Error al postularse");
    }
  };

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase() || "";
    if (s.includes("pendiente")) return <span className="badge-sky flex gap-1"><Clock size={11}/> En proceso</span>;
    if (s.includes("seleccionado") || s.includes("entrevista")) return <span className="badge-emerald flex gap-1"><CheckCircle2 size={11}/> {status}</span>;
    if (s.includes("rechazado") || s.includes("cerrada")) return <span className="badge-rose flex gap-1"><XCircle size={11}/> {status}</span>;
    return <span className="badge-slate">{status}</span>;
  };

  const badgeBase = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px]";

  return (
    <div className="relative min-h-full w-full">
      
      {/* FONDO SIN MÁRGENES */}
      <div 
        className="fixed inset-0 -z-10" 
        style={{ 
            backgroundImage: "url('/fondo-jobsy.jpeg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat"
        }} 
      />
      <div className="fixed inset-0 bg-white/30 backdrop-blur-[2px] -z-10" />

      {/* CONTENIDO */}
      <div className="relative z-10 p-4 sm:p-6 md:p-8">
        <div className="max-w-6xl mx-auto bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/60 p-6 sm:p-8 space-y-6 animate-fade-in">
          
          {/* HEADER */}
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm text-slate-600">Bienvenido de nuevo,</p>
              <h1 className="text-2xl font-bold text-slate-900 capitalize tracking-tight">
                {user?.nombre || "Candidato"}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Resumen de tu actividad reciente en Jobsy.
              </p>
            </div>
            {/* Botones (ocultos en móvil para limpieza) */}
            <div className="hidden sm:flex items-center gap-3">
               <div className="text-xs text-slate-500 bg-white/50 px-3 py-1 rounded-full">
                  Último acceso: Hoy
               </div>
            </div>
          </header>

          {/* STATS CARDS (CON DATOS REALES) */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 text-white p-5 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs text-sky-100 font-medium uppercase tracking-wider">Postulaciones</p>
                        <p className="text-3xl font-bold mt-1">{stats.postulaciones}</p>
                        <button onClick={() => window.location.href='/dashboard/mis-postulaciones'} className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full mt-2 inline-block hover:bg-white/30 transition">Ver todas</button>
                    </div>
                    <div className="bg-white/20 p-2 rounded-lg"><ClipboardList className="text-white" size={24} /></div>
                </div>
            </div>
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-5 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs text-indigo-100 font-medium uppercase tracking-wider">Entrevistas</p>
                        <p className="text-3xl font-bold mt-1">{stats.entrevistas}</p>
                        <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full mt-2 inline-block">Próximas</span>
                    </div>
                    <div className="bg-white/20 p-2 rounded-lg"><Calendar className="text-white" size={24} /></div>
                </div>
            </div>
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-5 shadow-lg hover:shadow-xl transition-shadow">
                 <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs text-emerald-100 font-medium uppercase tracking-wider">Perfil</p>
                        <p className="text-3xl font-bold mt-1">{stats.perfilCompletado}%</p>
                        <button onClick={() => window.location.href='/dashboard/perfil'} className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full mt-2 inline-block hover:bg-white/30 transition">Completar</button>
                    </div>
                    <div className="bg-white/20 p-2 rounded-lg"><User className="text-white" size={24} /></div>
                </div>
            </div>
          </section>

          {/* CONTENIDO PRINCIPAL */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* IZQUIERDA: RECOMENDACIONES */}
            <div className="lg:col-span-2 bg-white/60 backdrop-blur-sm rounded-2xl shadow-sm border border-white/50 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Briefcase size={20} className="text-[#032441]" />
                  Últimas convocatorias
                </h2>
                <button onClick={() => window.location.href='/dashboard/convocatorias'} className="text-xs text-sky-600 hover:text-sky-800 font-semibold">
                  Ver todas
                </button>
              </div>

              <div className="space-y-3">
                {loading ? <div className="text-center py-4 text-slate-500 text-sm">Cargando ofertas...</div> : 
                 recommendedJobs.length === 0 ? <div className="text-center py-4 text-slate-500 text-sm">No hay ofertas nuevas.</div> : 
                 recommendedJobs.map((job) => (
                  <div key={job.id} className="group flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white border border-slate-100 rounded-xl p-4 hover:border-sky-200 hover:shadow-md transition cursor-default">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-sky-700 transition-colors">{job.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{job.company}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className={`${badgeBase} bg-sky-50 text-sky-700 border border-sky-100`}><MapPin size={10} /> {job.location}</span>
                        <span className={`${badgeBase} bg-emerald-50 text-emerald-700 border border-emerald-100`}>Nuevo</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 min-w-fit">
                      <button onClick={() => setSelectedJob(job)} className="text-xs font-medium text-slate-500 hover:text-sky-600 flex items-center gap-1 transition-colors">
                         <Eye size={14}/> Ver detalles
                      </button>
                      <button onClick={() => handleApplyQuick(job)} className="text-xs font-semibold text-white bg-[#032441] hover:bg-sky-800 px-4 py-1.5 rounded-full shadow-sm transition-all hover:scale-105">
                        Postularme
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* DERECHA: TUS POSTULACIONES */}
            <div className="space-y-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-sm border border-white/50 p-5 h-full">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <ClipboardList size={18} className="text-[#032441]" />
                        Tus postulaciones
                    </h2>
                    <button onClick={() => window.location.href='/dashboard/mis-postulaciones'} className="text-[10px] font-semibold text-sky-600 hover:text-sky-800">VER TODO</button>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                  {applications.length === 0 ? <p className="text-xs text-slate-400 text-center py-2">Sin postulaciones activas.</p> :
                   applications.map((app) => (
                    <div key={app.id} className="flex items-center justify-between gap-3 p-3 bg-white rounded-lg border border-slate-100 hover:border-slate-200 transition">
                      <div className="overflow-hidden">
                        <p className="text-xs font-semibold text-slate-800 truncate" title={app.title}>{app.title}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{app.date}</p>
                      </div>
                      <div className="flex-shrink-0">
                        {getStatusBadge(app.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* MODAL DETALLE RÁPIDO */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedJob(null)} />
            <div className="relative bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl animate-fade-in-up border border-white/20">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-lg font-bold text-slate-900">{selectedJob.title}</h3>
                        <p className="text-sm text-slate-500">{selectedJob.company}</p>
                    </div>
                    <button onClick={() => setSelectedJob(null)} className="p-1 hover:bg-slate-100 rounded-full transition"><X size={20} className="text-slate-400"/></button>
                </div>
                
                <div className="bg-slate-50 p-4 rounded-xl text-sm text-slate-600 mb-6 max-h-60 overflow-y-auto border border-slate-100 leading-relaxed">
                    {selectedJob.description || "Sin descripción detallada."}
                </div>
                
                <div className="flex gap-3">
                    <button onClick={() => setSelectedJob(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition">Cerrar</button>
                    <button onClick={() => handleApplyQuick(selectedJob)} className="flex-1 py-2.5 rounded-xl bg-[#032441] text-white text-sm font-bold hover:bg-sky-800 shadow-lg shadow-sky-900/20 transition">Postularme ahora</button>
                </div>
            </div>
        </div>
      )}

      {/* Botón flotante Telegram */}
      <div className="fixed bottom-6 right-6 z-40">
        <a href="https://t.me/Reclu_Jobsy_bot" target="_blank" rel="noopener noreferrer" className="h-14 w-14 rounded-full bg-gradient-to-tr from-[#0088cc] to-[#00aaff] shadow-xl hover:scale-110 hover:shadow-2xl transition-all duration-300 flex items-center justify-center text-white animate-bounce-subtle">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
        </a>
      </div>
    </div>
  );
};

export default DashboardCandidato;