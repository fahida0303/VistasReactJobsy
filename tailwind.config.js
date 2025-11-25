/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        /* === PALETA JOBSY === */

        // Fondos suaves
        "jobsy-bg": "#e6f3ff",          // azul muy claro (general)
        "jobsy-bg-soft": "#f5fbff",     // casi blanco con tinte azul

        // Azules principales
        "jobsy-primary-light": "#60a5fa", // azul claro
        "jobsy-primary": "#2563eb",       // azul principal Jobsy
        "jobsy-primary-dark": "#0b3a75",  // azul profundo para sidebar

        // Acento verde profesional
        "jobsy-accent": "#22c55e",        // verde vivo suave
        "jobsy-accent-soft": "#bbf7d0",   // verde pastel

        // Textos
        "jobsy-text": "#0f172a",          // gris azulado muy oscuro
        "jobsy-text-soft": "#6b7280"      // gris medio
      },

      /* Puedes extender fuentes si luego quieres agregar una personalizada */
      fontFamily: {
        jobsy: ["Inter", "system-ui", "sans-serif"],
      },

      /* Sombras profesionales */
      boxShadow: {
        "jobsy-card": "0 4px 20px rgba(0,0,0,0.06)",
        "jobsy-soft": "0 2px 10px rgba(0,0,0,0.03)",
        "jobsy-strong": "0 4px 30px rgba(0,0,0,0.15)",
      },

      /* Bordes adicionales */
      borderRadius: {
        "jobsy-lg": "22px",
        "jobsy-xl": "32px",
      }
    },
  },

  plugins: [],
};
