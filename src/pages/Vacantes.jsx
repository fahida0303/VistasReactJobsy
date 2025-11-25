import React, { useEffect, useState } from "react";
import { Plus, Briefcase, Users, Eye, X, MapPin, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { reclutadorAPI } from "../services/api"; // Importamos la API del reclutador

const Vacantes = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  // Estados de datos
  const [vacantes, setVacantes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedVacante, setSelectedVacante] = useState(null);

  // Estado para nueva vacante
  const [newVacante, setNewVacante] = useState({
    titulo: "",
    descripcion: "",
    ubicacion: "Valledupar · Híbrido", // Valor por defecto
    fechaLimite: "",
  });

  // 🔹 1. CARGAR VACANTES REALES
  useEffect(() => {
    const fetchVacantes = async () => {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) return;
      
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      try {
        setLoading(true);
        // Usamos el ID del usuario logueado para filtrar SUS vacantes
        const response = await reclutadorAPI.obtenerMisVacantes(parsedUser.idUsuario);
        
        if (response.data.exito) {
          // Mapeamos la respuesta del backend al formato de la vista
          const listaReal = response.data.convocatorias.map(v => ({
            id: v.id, // o v.idConvocatoria según tu backend
            titulo: v.titulo,
            empresa: "Tu Empresa", // El endpoint actual no trae nombre empresa, usamos placeholder
            ubicacion: "Valledupar", // Placeholder o guardar en descripción
            tipo: "Tiempo completo",
            estado: v.estado,
            candidatos: v.totalPostulaciones || 0,
            publicada: new Date(v.fechaInicio).toLocaleDateString(),
            descripcion: v.descripcion,
            fechaLimite: v.fechaFin
          }));
          setVacantes(listaReal);
        }
      } catch (error) {
        console.error("Error cargando vacantes:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVacantes();
  }, []);

  const handleNewVacanteChange = (e) => {
    const { name, value } = e.target;
    setNewVacante((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 2. CREAR NUEVA VACANTE (CONECTADO A BACKEND)
  const handleCreateVacante = async (e) => {
    e.preventDefault();
    if (!user) return alert("Sesión no válida");

    try {
      // Preparamos el objeto tal cual lo pide el C# (Convocatoria)
      const payload = {
        Titulo: newVacante.titulo,
        Descripcion: newVacante.descripcion || `Ubicación: ${newVacante.ubicacion}`,
        FechaPublicacion: new Date().toISOString(),
        // Si no pone fecha límite, ponemos 30 días por defecto
        FechaLimite: newVacante.fechaLimite || new Date(Date.now() + 30*24*60*60*1000).toISOString(),
        Estado: "Abierta",
        IdEmpresa: 1, // ⚠️ Usamos ID 1 temporalmente (la que usaste en registro)
        IdReclutador: user.idUsuario
      };

      const response = await reclutadorAPI.crearVacante(payload);

      if (response.data.exito) {
        alert("✅ Vacante publicada exitosamente");
        setShowCreate(false);
        setNewVacante({ titulo: "", descripcion: "", ubicacion: "", fechaLimite: "" });
        // Recargar la página para ver la nueva vacante
        window.location.reload();
      } else {
        alert("⚠️ Error: " + response.data.mensaje);
      }
    } catch (error) {
      console.error(error);
      alert("Error al conectar con el servidor");
    }
  };

  return (
    <div className="relative min-h-full w-full">
      {/* 🟢 FONDO SIN MÁRGENES */}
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
                Gestión de convocatorias
              </p>
              <h1 className="text-2xl font-bold text-slate-900">
                Vacantes publicadas
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Crea y administra tus ofertas de empleo.
              </p>
            </div>

            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-[#032441] text-white shadow-lg hover:scale-105 transition"
            >
              <Plus size={18} />
              Crear vacante
            </button>
          </header>

          {/* Lista de vacantes */}
          <section className="space-y-3">
            {loading ? (
                <div className="text-center py-10 text-slate-500">Cargando tus vacantes...</div>
            ) : vacantes.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-slate-300 rounded-2xl">
                    <Briefcase size={40} className="mx-auto text-slate-300 mb-2"/>
                    <p className="text-slate-500 font-medium">No tienes vacantes activas</p>
                    <p className="text-xs text-slate-400">¡Publica tu primera oferta hoy!</p>
                </div>
            ) : (
                vacantes.map((v) => (
                <div
                    key={v.id}
                    className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-100 rounded-2xl px-5 py-4 bg-white hover:shadow-md transition hover:border-sky-200"
                >
                    <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-700 shadow-sm">
                        <Briefcase size={24} />
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                        {v.titulo}
                        </h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                                <MapPin size={10}/> Valledupar
                            </span>
                            {v.estado === "Abierta" && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                                <CheckCircle2 size={10} /> Activa
                                </span>
                            )}
                            {v.estado === "Cerrada" && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                                <X size={10} /> Cerrada
                                </span>
                            )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                            <Clock size={10}/> Publicada: {v.publicada}
                        </p>
                    </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 pl-4 border-l border-slate-100 min-w-[140px]">
                        <div className="text-right">
                            <span className="block text-2xl font-bold text-slate-800 leading-none">{v.candidatos}</span>
                            <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">Candidatos</span>
                        </div>

                        <div className="flex gap-2 mt-1">
                            <button
                            onClick={() => setSelectedVacante(v)}
                            className="p-2 rounded-lg text-slate-500 hover:bg-slate-50 hover:text-sky-600 transition"
                            title="Ver detalles"
                            >
                            <Eye size={18} />
                            </button>
                            <button
                            onClick={() => navigate("/dashboard/candidatos")}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 transition shadow-sm"
                            >
                            <Users size={14} />
                            Ver lista
                            </button>
                        </div>
                    </div>
                </div>
                ))
            )}
          </section>
        </div>
      </div>

      {/* MODAL CREAR VACANTE */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowCreate(false)}
          />
          <div className="relative z-50 w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-white/60 p-6 animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Briefcase size={20} className="text-sky-600"/> Nueva Vacante
              </h2>
              <button
                onClick={() => setShowCreate(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateVacante} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Título del cargo</label>
                <input
                  type="text"
                  name="titulo"
                  value={newVacante.titulo}
                  onChange={handleNewVacanteChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-slate-50 focus:bg-white transition"
                  placeholder="Ej: Desarrollador Junior .NET"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 block">Ubicación</label>
                    <input
                    type="text"
                    name="ubicacion"
                    value={newVacante.ubicacion}
                    onChange={handleNewVacanteChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-slate-50 focus:bg-white transition"
                    />
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 block">Fecha Límite</label>
                    <input
                    type="date"
                    name="fechaLimite"
                    value={newVacante.fechaLimite}
                    onChange={handleNewVacanteChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-slate-50 focus:bg-white transition"
                    required
                    />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Descripción y Requisitos</label>
                <textarea
                  name="descripcion"
                  value={newVacante.descripcion}
                  onChange={handleNewVacanteChange}
                  rows={4}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-slate-50 focus:bg-white transition resize-none"
                  placeholder="Describe las responsabilidades, tecnologías requeridas y detalles de la oferta..."
                  required
                />
              </div>

              <div className="pt-2">
                <button
                    type="submit"
                    className="w-full rounded-xl py-3 text-sm font-bold bg-[#032441] text-white shadow-lg hover:bg-sky-800 hover:shadow-sky-900/20 transition transform active:scale-95"
                >
                    Publicar Vacante
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALLE VACANTE */}
      {selectedVacante && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setSelectedVacante(null)}
          />
          <div className="relative z-50 w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {selectedVacante.titulo}
                  </h2>
                  <span className="inline-block px-2 py-0.5 rounded-md bg-sky-100 text-sky-700 text-xs font-bold mt-1">
                    ID: {selectedVacante.id}
                  </span>
              </div>
              <button
                onClick={() => setSelectedVacante(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex justify-between">
                  <span className="font-semibold">Estado:</span>
                  <span className="text-emerald-600 font-bold">{selectedVacante.estado}</span>
              </div>
              <div className="flex justify-between">
                  <span className="font-semibold">Candidatos:</span>
                  <span>{selectedVacante.candidatos}</span>
              </div>
              <div className="flex justify-between">
                  <span className="font-semibold">Publicada:</span>
                  <span>{selectedVacante.publicada}</span>
              </div>
               <div className="flex justify-between">
                  <span className="font-semibold">Cierre:</span>
                  <span>{new Date(selectedVacante.fechaLimite).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">
                Descripción
              </p>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {selectedVacante.descripcion || "Sin descripción."}
              </p>
            </div>
            
            <div className="mt-6 flex gap-3">
                <button onClick={() => setSelectedVacante(null)} className="flex-1 py-2 rounded-xl border border-slate-200 font-medium text-slate-600 hover:bg-slate-50">Cerrar</button>
                <button onClick={() => navigate("/dashboard/candidatos")} className="flex-1 py-2 rounded-xl bg-sky-600 text-white font-bold hover:bg-sky-700 shadow-md">Ver Candidatos</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vacantes;