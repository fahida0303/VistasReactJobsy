import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { reclutadorAPI } from "../services/api";
import {
  Briefcase,
  Calendar,
  Clock,
  MapPin,
  TrendingUp,
  ClipboardList,
  Users,
  Plus
} from "lucide-react";

const DashboardReclutador = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // Estados de datos
  const [stats, setStats] = useState({
    vacantesActivas: 0,
    candidatosHoy: 0,
    procesosPendientes: 0
  });
  const [openJobs, setOpenJobs] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) setUser(JSON.parse(storedUser));
      
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;

      try {
        setLoading(true);
        
        if (!parsedUser) return;

        // 🟢 1. Cargar Resumen de Métricas (Filtrado por ID)
        // Enviamos el ID para que el backend calcule solo TUS datos
        const resReporte = await reclutadorAPI.obtenerResumen(parsedUser.idUsuario).catch(() => null);
        
        // 🟢 2. Cargar Mis Vacantes (Filtrado por ID)
        const resVacantes = await reclutadorAPI.obtenerMisVacantes(parsedUser.idUsuario).catch(() => null);
        
        // 🟢 3. Cargar Entrevistas (Filtrado por ID)
        const resEntrevistas = await api.get(`/Calendario/proximas?dias=7&idReclutador=${parsedUser.idUsuario}`).catch(() => null);


        // --- PROCESAR MÉTRICAS ---
        if (resReporte?.data?.exito) {
            const data = resReporte.data.resumen;
            setStats({
                vacantesActivas: data.convocatoriasAbiertas || 0,
                candidatosHoy: data.postulacionesHoy || 0,
                procesosPendientes: data.totalPendientes || 0
            });
        }

        // --- PROCESAR VACANTES ---
        if (resVacantes?.data?.convocatorias) {
            // Guardamos las 5 más recientes
            setOpenJobs(resVacantes.data.convocatorias.slice(0, 5));
        }

        // --- PROCESAR ENTREVISTAS ---
        if (resEntrevistas?.data?.entrevistas) {
            setInterviews(resEntrevistas.data.entrevistas);
        }

      } catch (error) {
        console.error("Error cargando dashboard reclutador:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const cardBase = "relative overflow-hidden rounded-2xl text-white p-5 shadow-lg hover:shadow-xl transition-shadow";
  const badgeBase = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium";

  return (
    <div className="relative min-h-full w-full">
      
      {/* 🟢 FONDO COMPLETO (Sin márgenes) */}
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
        <div className="max-w-7xl mx-auto bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/60 p-6 sm:p-8 space-y-8 animate-fade-in">
          
          {/* HEADER */}
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm text-slate-600">Panel de control</p>
              <h1 className="text-2xl font-bold text-slate-900">
                {user?.nombre || "Reclutador Jobsy"}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Visualiza el rendimiento de tus convocatorias en tiempo real.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={() => navigate("/dashboard/vacantes")}
                className="px-5 py-2.5 rounded-full text-sm font-bold bg-[#032441] text-white shadow-lg hover:scale-105 transition flex items-center gap-2"
              >
                <Plus size={18} /> Nueva Vacante
              </button>
            </div>
          </header>

          {/* 1. TARJETAS DE ESTADÍSTICAS (KPIs) */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* Card 1: Vacantes Activas */}
            <div className={`${cardBase} bg-gradient-to-r from-sky-500 to-blue-600`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-sky-100 uppercase tracking-wider font-bold">Vacantes Activas</p>
                  <p className="text-4xl font-extrabold mt-2">{stats.vacantesActivas}</p>
                </div>
                <div className="bg-white/20 p-3 rounded-xl"><Briefcase className="text-white" size={28} /></div>
              </div>
              <div className="mt-4 h-1 w-full bg-black/10 rounded-full overflow-hidden">
                  <div className="h-full bg-white/50" style={{ width: '100%' }}></div>
              </div>
            </div>

            {/* Card 2: Candidatos Hoy */}
            <div className={`${cardBase} bg-gradient-to-r from-indigo-500 to-purple-600`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-indigo-100 uppercase tracking-wider font-bold">Candidatos Hoy</p>
                  <p className="text-4xl font-extrabold mt-2">{stats.candidatosHoy}</p>
                </div>
                <div className="bg-white/20 p-3 rounded-xl"><Users className="text-white" size={28} /></div>
              </div>
               <div className="mt-4 flex items-center gap-1 text-xs text-indigo-100">
                  <TrendingUp size={14}/> Postulaciones hoy
               </div>
            </div>

            {/* Card 3: Por Revisar */}
            <div className={`${cardBase} bg-gradient-to-r from-emerald-500 to-teal-600`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-emerald-100 uppercase tracking-wider font-bold">Por Revisar</p>
                  <p className="text-4xl font-extrabold mt-2">{stats.procesosPendientes}</p>
                </div>
                <div className="bg-white/20 p-3 rounded-xl"><ClipboardList className="text-white" size={28} /></div>
              </div>
               <div className="mt-4 text-xs text-emerald-100 bg-white/20 px-2 py-1 rounded-lg w-fit">
                  Candidatos pendientes
               </div>
            </div>
          </section>

          {/* 2. LISTADOS DETALLADOS */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Lista de Vacantes */}
            <div className="lg:col-span-2 bg-white/60 backdrop-blur-sm rounded-2xl shadow-sm border border-white/50 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-800">Mis Vacantes Recientes</h2>
                <button onClick={() => navigate("/dashboard/vacantes")} className="text-xs text-sky-600 hover:underline font-semibold">Ver todas</button>
              </div>

              <div className="space-y-3">
                {loading ? <div className="text-center py-4 text-slate-500 text-sm">Cargando...</div> : 
                 openJobs.length === 0 ? <div className="text-center py-4 text-slate-500 text-sm">No has publicado vacantes aún.</div> :
                 openJobs.map((job) => (
                  <div key={job.id} className="flex items-center justify-between bg-white border border-slate-100 rounded-xl p-4 hover:shadow-md transition hover:border-sky-100">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{job.titulo}</h3>
                      <div className="flex gap-2 mt-1">
                        <span className={`${badgeBase} bg-sky-50 text-sky-700`}>ID: {job.id}</span>
                        <span className={`${badgeBase} bg-emerald-50 text-emerald-700`}>{job.estado}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <span className="block text-lg font-bold text-slate-800">{job.totalPostulaciones}</span>
                            <span className="text-[10px] text-slate-400">Candidatos</span>
                        </div>
                        <button onClick={() => navigate(`/dashboard/candidatos`)} className="p-2 rounded-full bg-slate-50 text-slate-600 hover:bg-[#032441] hover:text-white transition">
                            <Users size={18} />
                        </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Agenda / Entrevistas */}
            <div className="space-y-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-sm border border-white/50 p-5 h-full">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
                  <Calendar size={20} className="text-[#032441]" />
                  Agenda Semanal
                </h2>

                {interviews.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center opacity-60">
                      <Calendar size={32} className="text-slate-300 mb-2"/>
                      <p className="text-xs text-slate-500">No hay entrevistas programadas</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                    {interviews.map((i) => (
                      <div key={i.idReunion} className="bg-white p-3 rounded-lg border-l-4 border-indigo-500 shadow-sm hover:shadow-md transition">
                        <p className="text-xs font-bold text-slate-800">{i.candidato}</p>
                        <div className="flex justify-between items-end mt-2">
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                                <Clock size={11} /> {i.fecha}
                            </span>
                            {i.enlaceMeet && (
                                <a href={i.enlaceMeet} target="_blank" rel="noreferrer" className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-semibold hover:bg-indigo-100">
                                    Unirse
                                </a>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DashboardReclutador;