import React, { useEffect, useState } from "react";
import { candidatosAPI } from "../services/api"; // Importar API
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  AlertCircle
} from "lucide-react";

const MisPostulaciones = () => {
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchPostulaciones(parsedUser);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchPostulaciones = async (currentUser) => {
    try {
      setLoading(true);
      
      // NOTA: Tu backend actualmente busca por 'telegramId'. 
      // Si el usuario web no tiene telegramId, esto podría fallar o requerir ajuste en backend.
      // Por ahora, intentamos usar el telegramId guardado o el ID numérico como fallback 
      // (asumiendo que ajustaste el backend o que el usuario tiene ese dato).
      
      const idParaBuscar = currentUser.telegramId || currentUser.idUsuario.toString();
      
      // Llamada al endpoint: GET /api/Candidatos/estado/{id}
      const response = await candidatosAPI.obtenerEstado(idParaBuscar);

      if (response.data.encontrado) {
        // Mapeamos la respuesta del backend a la estructura visual
        const postulacionesReales = response.data.postulaciones.map(p => ({
          id: p.id,
          title: p.convocatoria || "Convocatoria sin título",
          company: "Empresa Aliada", // El endpoint actual no devuelve empresa, placeholder
          location: "Ubicación no disponible",
          status: p.estado || "En proceso",
          step: "Revisión", // Dato simulado o derivado del estado
          date: new Date(p.fecha).toLocaleDateString(),
          mode: "Presencial/Remoto",
          notes: p.descripcion || "Sin descripción adicional.",
          timeline: [
            `Postulación enviada · ${new Date(p.fecha).toLocaleDateString()}`
          ]
        }));
        
        setApplications(postulacionesReales);
      } else {
        setError("No se encontró información de postulaciones.");
      }
    } catch (err) {
      console.error("Error:", err);
      // Si da 404 es que no tiene postulaciones o el ID no coincide
      if (err.response && err.response.status === 404) {
         setApplications([]); // Lista vacía
      } else {
         setError("No se pudieron cargar tus postulaciones.");
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    // Normalizamos el texto para comparar sin importar mayúsculas
    const s = status?.toLowerCase() || "";

    if (s.includes("pendiente") || s.includes("proceso")) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px]">
          <Clock size={11} />
          En proceso
        </span>
      );
    }
    if (s.includes("entrevista") || s.includes("seleccionado")) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px]">
          <CheckCircle2 size={11} />
          {status}
        </span>
      );
    }
    if (s.includes("rechazado") || s.includes("cerrada")) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px]">
          <XCircle size={11} />
          {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px]">
        {status}
      </span>
    );
  };

  return (
    <div className="relative min-h-screen">
      {/* 🌌 FONDO */}
      <div
        className="absolute inset-0 -m-6 md:-m-8 lg:-m-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/fondo-jobsy.jpeg')" }}
      />

      {/* 🧊 PANEL GLASS */}
      <div className="relative z-10 w-full bg-white/70 backdrop-blur-xl shadow-[0_18px_60px_rgba(15,23,42,0.25)] border border-white/40 rounded-[32px] p-6 md:p-8 lg:p-10">
        
        {/* HEADER */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm text-slate-600">Seguimiento de tus postulaciones</p>
            <h1 className="text-2xl font-semibold text-slate-900">Mis postulaciones</h1>
            <p className="text-sm text-slate-600 mt-1">
              Estado en tiempo real de tus procesos.
            </p>
          </div>
          {user && (
            <div className="text-right text-xs text-slate-500">
              <p className="font-medium text-slate-700">{user.nombre}</p>
              <p>{user.correo}</p>
            </div>
          )}
        </div>

        {/* ESTADOS DE CARGA */}
        {loading && <div className="text-center py-10 text-slate-500">Cargando postulaciones...</div>}
        
        {!loading && error && (
          <div className="bg-rose-50 text-rose-600 p-4 rounded-xl flex items-center gap-2 text-sm">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {!loading && !error && applications.length === 0 && (
          <div className="text-center py-10 text-slate-500 bg-white/50 rounded-2xl">
            <ClipboardList size={48} className="mx-auto mb-3 text-slate-300" />
            <p>Aún no te has postulado a ninguna vacante.</p>
            <p className="text-xs mt-1">Ve a "Convocatorias" para empezar.</p>
          </div>
        )}

        {/* LISTA DE POSTULACIONES */}
        <div className="space-y-3">
          {applications.map((app) => (
            <div
              key={app.id}
              className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border border-slate-100 rounded-2xl px-4 py-3 bg-white/85 hover:shadow-sm transition"
            >
              {/* Info Izquierda */}
              <div>
                <h2 className="text-sm font-semibold text-slate-900">{app.title}</h2>
                <p className="text-xs text-slate-500">{app.company}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {getStatusBadge(app.status)}
                  <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    <MapPin size={11} /> {app.location}
                  </span>
                </div>
              </div>

              {/* Info Derecha */}
              <div className="flex flex-col items-end gap-1 text-[11px] text-slate-500">
                <p className="flex items-center gap-1">
                  <Clock size={12} /> {app.date}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedApplication(app)}
                  className="mt-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
                >
                  Ver detalles
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="h-6" />
      </div>

      {/* MODAL DETALLES */}
      {selectedApplication && (
        <div className="fixed inset-0 z-40 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setSelectedApplication(null)} />
          <div className="relative z-50 w-full max-w-md bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/60 p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[11px] text-slate-500 uppercase tracking-wide">Detalle</p>
                <h2 className="text-sm font-semibold text-slate-900">{selectedApplication.title}</h2>
              </div>
              <button onClick={() => setSelectedApplication(null)} className="p-1 rounded-full hover:bg-slate-100 text-slate-500">×</button>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <p><span className="font-semibold">Estado:</span> {selectedApplication.status}</p>
              <p><span className="font-semibold">Fecha:</span> {selectedApplication.date}</p>
              <p><span className="font-semibold">Notas:</span> {selectedApplication.notes}</p>
            </div>

            <div className="mt-3">
              <p className="text-xs font-semibold text-slate-700 mb-1">Historial</p>
              <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
                {selectedApplication.timeline?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MisPostulaciones;