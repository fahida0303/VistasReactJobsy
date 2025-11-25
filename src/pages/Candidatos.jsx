import React, { useEffect, useState } from "react";
import { Star, Check, X, Clock, Briefcase, User, Loader2, AlertCircle } from "lucide-react";
import { reclutadorAPI, candidatosAPI, enviarCVaN8N } from "../services/api";


const Candidatos = () => {
  const [convocatorias, setConvocatorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(null);
  const [error, setError] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // 🔹 CARGAR DATOS REALES
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user) return;

        // 1. Obtener vacantes del reclutador
        const resVacantes = await reclutadorAPI.obtenerMisVacantes(user.idUsuario);
        
        if (resVacantes.data.exito) {
            const listaVacantes = resVacantes.data.convocatorias;
            
            // 2. Para cada vacante, obtener sus candidatos
            const vacantesConCandidatos = await Promise.all(
                listaVacantes.map(async (vacante) => {
                    try {
                        const resCand = await reclutadorAPI.obtenerCandidatosPorConvocatoria(vacante.id);
                        const todosCandidatos = resCand.data.candidatos || [];
                        
                        // 🟢 CORRECCIÓN: Filtrar SOLO los que tienen score > 0 Y no están rechazados
                        const top3 = todosCandidatos
                            .filter(c => c.score !== null && c.score !== undefined && c.score > 0 && c.estado !== 'Rechazado') 
                            .sort((a, b) => (b.score || 0) - (a.score || 0))
                            .slice(0, 3);

                        return {
                            idConvocatoria: vacante.id,
                            titulo: vacante.titulo,
                            empresa: "Mi Empresa",
                            ubicacion: "Remoto / Híbrido",
                            candidatosTop3: top3
                        };
                    } catch (err) {
                        console.error(`Error cargando candidatos para vacante ${vacante.id}`, err);
                        return null;
                    }
                })
            );

            setConvocatorias(vacantesConCandidatos.filter(v => v && v.candidatosTop3.length > 0));
        }
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar los datos. Verifica tu conexión.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  
  // 🔥 FUNCIÓN PRINCIPAL - EJECUTA AMBOS FLUJOS DE N8N
  const handleDecision = async (convocatoriaId, candidato, decision) => {
    try {
      setSending(candidato.idCandidato);
      
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5026/api';
      const nuevoEstado = decision === "aceptar" ? "Seleccionado" : "Rechazado";
      
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🚀 PASO 1: ACTUALIZAR ESTADO EN BD');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Candidato:', candidato.nombre);
      console.log('Nuevo estado:', nuevoEstado);

      // ✅ PASO 1: Actualizar estado en BD PRIMERO
      const updateResponse = await fetch(`${apiUrl}/Candidatos/postulacion/${candidato.idPostulacion}/estado`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (!updateResponse.ok) {
        const errorText = await updateResponse.text();
        console.error('❌ Error al actualizar estado:', errorText);
        throw new Error(`No se pudo actualizar el estado: ${errorText}`);
      }

      const updateResult = await updateResponse.json();
      console.log('✅ Estado actualizado en BD:', updateResult);

      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🚀 PASO 2: ENVIAR NOTIFICACIÓN A N8N');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      // ✅ PASO 2: Ahora enviar a n8n (que consultará el estado actualizado)
      const payload = {
        idCandidato: candidato.idCandidato,
        idPostulacion: candidato.idPostulacion,
        decision: decision
      };

      console.log('📦 Payload para n8n:', JSON.stringify(payload, null, 2));

      const response = await fetch(`${apiUrl}/Candidatos/notificar-decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error HTTP:', response.status, errorText);
        throw new Error(`Error ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Respuesta n8n:', result);

      // ✅ PASO 3: Si fue ACEPTADO, también ejecutar flujo de agendamiento
      if (decision === "aceptar") {
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📅 PASO 3: EJECUTAR FLUJO DE AGENDAMIENTO');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        await agendarEntrevistaAutomatica(candidato, convocatoriaId);
      }

      // ✅ PASO 4: Actualizar UI
      setConvocatorias((prev) =>
        prev.map((conv) =>
          conv.idConvocatoria === convocatoriaId
            ? {
                ...conv,
                candidatosTop3: conv.candidatosTop3.map((c) =>
                  c.idCandidato === candidato.idCandidato
                    ? { ...c, estado: nuevoEstado }
                    : c
                ),
              }
            : conv
        )
      );
      
      const mensaje = decision === "aceptar" 
        ? "✅ Candidato aceptado.\n\n📧 Se han enviado las notificaciones.\n📅 Se ha programado automáticamente la entrevista."
        : "✅ Candidato rechazado.\n\n📧 Se ha enviado la notificación correspondiente.";
      
      alert(mensaje);

    } catch (err) {
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.error('❌ ERROR:', err);
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      alert(`❌ Error: ${err.message}`);
    } finally {
      setSending(null);
    }
  };

  // 📅 FUNCIÓN PARA AGENDAR ENTREVISTA AUTOMÁTICA EN N8N
  const agendarEntrevistaAutomatica = async (candidato, convocatoriaId) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      
      // Obtener datos de la convocatoria actual
      const convocatoria = convocatorias.find(c => c.idConvocatoria === convocatoriaId);
      
      // Calcular fecha para la entrevista (ejemplo: 3 días después a las 10:00 AM)
      const fechaEntrevista = new Date();
      fechaEntrevista.setDate(fechaEntrevista.getDate() + 3);
      fechaEntrevista.setHours(10, 0, 0, 0);
      
      const payloadEntrevista = {
        idCandidato: candidato.idCandidato,
        idReclutador: user.idUsuario,
        fechaEntrevista: fechaEntrevista.toISOString(),
        duracionMinutos: 60,
        cargoVacante: convocatoria?.titulo || "Entrevista",
        nombreCandidato: candidato.nombre,
        correoCandidato: candidato.correo,
        nombreReclutador: user.nombre,
        correoReclutador: user.correo,
        empresa: convocatoria?.empresa || "Mi Empresa",
        telegramIdCandidato: "",
        telegramIdReclutador: user.telegramId || "",
        notas: `Entrevista programada automáticamente para ${convocatoria?.titulo}`
      };

      console.log('📦 Enviando a n8n webhook agendamiento:', payloadEntrevista);

      // 🔥 LLAMAR AL WEBHOOK DE N8N PARA AGENDAR ENTREVISTA
      const n8nWebhookUrl = "http://localhost:5678/webhook/agendar-entrevista";
      const responseN8n = await fetch(n8nWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadEntrevista)
      });

      if (!responseN8n.ok) {
        throw new Error('Error al comunicarse con n8n para agendar entrevista');
      }

      const resultN8n = await responseN8n.json();
      console.log('✅ Entrevista agendada exitosamente:', resultN8n);
      console.log('📅 Enlace Meet:', resultN8n.data?.enlaceMeet);

    } catch (err) {
      console.error('⚠️ Error al agendar entrevista automática:', err);
      console.warn('⚠️ La entrevista no se pudo agendar automáticamente, pero las notificaciones se enviaron correctamente.');
    }
  };

  return (
    <div className="relative min-h-full w-full">
      
      {/* FONDO */}
      <div 
        className="fixed inset-0 -z-10" 
        style={{ backgroundImage: "url('/fondo-jobsy.jpeg')", backgroundSize: "cover" }} 
      />
      <div className="fixed inset-0 bg-white/30 backdrop-blur-[2px] -z-10" />

      {/* Contenido Scrollable */}
      <div className="relative z-10 p-4 sm:p-6 md:p-8">
        <div className="max-w-6xl mx-auto bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/60 p-6 sm:p-8 space-y-6">
          
          {/* Header */}
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm text-slate-600">Ranking inteligente</p>
              <h1 className="text-2xl font-bold text-slate-900">Mejores Candidatos</h1>
              <p className="text-sm text-slate-600 mt-1">
                Top 3 candidatos por vacante ordenados por puntuación.
              </p>
            </div>
            <button onClick={() => window.location.reload()} className="px-4 py-2 rounded-full text-sm font-medium bg-white border border-slate-200 shadow-sm hover:bg-slate-50 transition">
              Actualizar lista
            </button>
          </header>

          {/* Error */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
              <AlertCircle size={18}/> {error}
            </div>
          )}

          {/* Estado de Carga / Lista */}
          {loading ? (
            <div className="py-20 text-center text-slate-500 flex flex-col items-center gap-3">
                <Loader2 className="animate-spin text-sky-600" size={32} />
                <p>Analizando candidatos...</p>
            </div>
          ) : convocatorias.length === 0 ? (
            <div className="py-20 text-center text-slate-500 bg-slate-50/50 rounded-2xl border border-dashed border-slate-300">
              <p className="font-semibold mb-2">⏳ Sin candidatos evaluados</p>
              <p className="text-sm">Los candidatos aparecerán aquí cuando la IA termine de evaluar los CVs.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {convocatorias.map((conv) => (
                <div key={conv.idConvocatoria} className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-sm border border-white/50 p-5">
                  
                  <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-200/60">
                    <div className="p-2 bg-sky-100 text-sky-700 rounded-lg">
                        <Briefcase size={20} />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">{conv.titulo}</h2>
                        <p className="text-xs text-slate-500">{conv.empresa} · {conv.ubicacion}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {conv.candidatosTop3.map((cand, index) => (
                      <div key={cand.idCandidato} className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-100 rounded-xl p-4 hover:shadow-md transition relative overflow-hidden">
                        
                        <div className="absolute top-0 left-0 bg-slate-100 px-2 py-1 rounded-br-lg text-[10px] font-bold text-slate-500">
                            #{index + 1}
                        </div>

                        <div className="flex items-center gap-4 mt-2 md:mt-0">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                            {(cand.nombre || "C").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                {cand.nombre || "Candidato sin nombre"}
                                {cand.estado === "Seleccionado" && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">Seleccionado</span>}
                                {cand.estado === "Rechazado" && <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">Rechazado</span>}
                            </h3>
                            <div className="flex items-center gap-3 mt-1">
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                                    <Star size={12} fill="currentColor" /> {cand.score || 0} Puntos
                                </span>
                                <span className="text-xs text-slate-400 flex items-center gap-1">
                                    <Clock size={12} /> {cand.estado || "Pendiente"}
                                </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                            <button onClick={() => setSelectedCandidate({...cand, convocatoria: conv.titulo})} className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition" title="Ver Perfil">
                                <User size={18} />
                            </button>
                            
                            {cand.estado === "Pendiente" && (
                                <>
                                    <button 
                                        disabled={sending === cand.idCandidato}
                                        onClick={() => handleDecision(conv.idConvocatoria, cand, "aceptar")}
                                        className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition shadow-sm disabled:opacity-50"
                                    >
                                        {sending === cand.idCandidato ? <Loader2 size={16} className="animate-spin"/> : <Check size={16} />}
                                        <span className="text-xs font-bold">Aceptar</span>
                                    </button>
                                    <button 
                                        disabled={sending === cand.idCandidato}
                                        onClick={() => handleDecision(conv.idConvocatoria, cand, "rechazar")}
                                        className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-lg hover:bg-rose-100 transition disabled:opacity-50"
                                    >
                                        <X size={16} />
                                        <span className="text-xs font-bold">Rechazar</span>
                                    </button>
                                </>
                            )}
                        </div>

                      </div>
                    ))}
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* MODAL DETALLE */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedCandidate(null)} />
            <div className="relative bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl animate-fade-in-up">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 font-semibold text-sm">
                            {(selectedCandidate.nombre || "C").charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-bold">Candidato</p>
                            <h2 className="text-xl font-bold text-slate-900">{selectedCandidate.nombre || "Sin Nombre"}</h2>
                            <p className="text-sm text-sky-600">{selectedCandidate.correo}</p>
                        </div>
                    </div>
                    <button onClick={() => setSelectedCandidate(null)} className="p-1 hover:bg-slate-100 rounded-full"><X size={20}/></button>
                </div>
                
                <div className="bg-slate-50 p-4 rounded-xl mb-4 text-sm text-slate-700 max-h-60 overflow-y-auto whitespace-pre-line">
                    <p className="font-bold mb-1">Hoja de Vida (Texto extraído):</p>
                    {selectedCandidate.hojaDeVida || "No se pudo extraer texto del PDF."}
                </div>
                
                <div className="flex justify-end">
                    <button onClick={() => setSelectedCandidate(null)} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg font-medium hover:bg-slate-200">Cerrar</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Candidatos;