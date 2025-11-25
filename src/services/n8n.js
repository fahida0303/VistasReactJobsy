const N8N_BASE = import.meta.env.REACT_APP_N8N_BASE;
const WEBHOOK_NOTIFICACIONES = import.meta.env.REACT_APP_N8N_NOTIFICACIONES;
const WEBHOOK_AGENDAR = import.meta.env.REACT_APP_N8N_AGENDAR;


export const enviarNotificacion = async (payload) => {
  const url = N8N_BASE + WEBHOOK_NOTIFICACIONES;

  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body: payload }),
  });
};


export const agendarEntrevista = async (payload) => {
  const url = N8N_BASE + WEBHOOK_AGENDAR;

  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};

export const evaluarCV = async (payload) => {
  const url = N8N_BASE + import.meta.env.REACT_APP_N8N_CV_WEBHOOK;

  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};


