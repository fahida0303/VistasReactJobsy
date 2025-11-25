import axios from "axios";

// ✅ USAR VARIABLES DE ENTORNO DIRECTAMENTE
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5026/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000,
});

// 👇 API PARA CANDIDATOS
export const candidatosAPI = {
  obtenerConvocatorias: () => api.get("/Candidatos/convocatorias"),
  postular: (datos) => api.post("/Candidatos/postular", datos),
  obtenerEstado: (identificador) => api.get(`/Candidatos/estado/${identificador}`),
};

// 👇 API PARA RECLUTADORES
export const reclutadorAPI = {
  obtenerResumen: (idReclutador) =>
    api.get(`/Reportes/resumen-diario${idReclutador ? `?idReclutador=${idReclutador}` : ''}`),

  obtenerMetricasSemanales: () => api.get("/Reportes/metricas-semanales"),

  obtenerMisVacantes: (idReclutador) =>
    api.get(`/Candidatos/reclutador/${idReclutador}/convocatorias`),

  // 🔥 CORREGIDO: ahora usa el endpoint correcto
  crearVacante: (datos) => api.post("/Convocatorias/crear", datos),

  obtenerCandidatosPorConvocatoria: (id) => api.get(`/Convocatorias/${id}/candidatos`),

  obtenerPerfil: (id) => api.get(`/Reclutadores/perfil/${id}`),

  actualizarPerfil: (id, datos) => api.put(`/Reclutadores/perfil/${id}`, datos),
};

// 👇 FUNCIÓN PARA ENVIAR CV A N8N
export const enviarCVaN8N = async (datos) => {
  try {
    const n8nBase = process.env.REACT_APP_N8N_BASE;
    const cvWebhook = process.env.REACT_APP_N8N_CV_WEBHOOK;

    if (!n8nBase || !cvWebhook) {
      console.error("❌ Variables de n8n no configuradas");
      return { exito: false, error: "Configuración de n8n faltante" };
    }

    const url = `${n8nBase}${cvWebhook}`;

    console.log("📄 Enviando CV a n8n:", url, datos);

    const response = await axios.post(url, datos, {
      headers: { "Content-Type": "application/json" },
      timeout: 30000,
    });

    console.log("✅ Respuesta de n8n:", response.data);
    return { exito: true, data: response.data };

  } catch (error) {
    console.error("❌ Error enviando CV a n8n:", error);
    return { exito: false, error: error.message };
  }
};

export default api;
