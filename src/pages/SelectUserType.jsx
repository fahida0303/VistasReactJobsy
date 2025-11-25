import React from "react";
import { useNavigate } from "react-router-dom";

const SelectUserType = () => {
  const navigate = useNavigate();

  const handleSelect = (role) => {
    // Enviamos el rol como query param para que Login lo use
    navigate(`/login?role=${role}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Fondo burbujas */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/fondo-jobsy.jpeg')" }}
      />

      {/* Capa ligera encima del fondo */}
      <div className="absolute inset-0 bg-sky-100/20" />

      {/* Contenedor central */}
      <div className="relative z-10 w-full max-w-md px-4">
        <div className="bg-white/95 rounded-3xl shadow-2xl px-8 py-10 text-center border border-white">
          {/* Logo */}
          <div className="mb-6 flex flex-col items-center gap-2">
            <img
              src="/logo-jobsy-alt.png"
              alt="Jobsy"
              className="h-10 object-contain"
            />
            <p className="text-[11px] text-slate-500">
              donde el talento se convierte en éxito
            </p>
          </div>

          {/* Título */}
          <h1 className="text-lg sm:text-xl font-semibold text-slate-800 mb-6">
            What type of user are you?
          </h1>

          {/* Botones de tipo de usuario */}
          <div className="flex flex-col gap-4 mb-6">
            <button
              onClick={() => handleSelect("candidato")}
              className="w-full rounded-full py-2.5 text-sm font-semibold 
                         bg-gradient-to-r from-[#7bdc96] to-[#a0f0c0]
                         text-[#032441] shadow-md hover:brightness-105 
                         transition"
            >
              Candidate
            </button>

            <button
              onClick={() => handleSelect("reclutador")}
              className="w-full rounded-full py-2.5 text-sm font-semibold 
                         bg-white text-[#032441] border border-slate-200
                         shadow-sm hover:bg-slate-50 transition"
            >
              Recruiter
            </button>
          </div>

          {/* Enlace a registro */}
          <p className="text-xs text-slate-500">
            Don&apos;t have an account?{" "}
            <button
              onClick={() => navigate("/registro")}
              className="font-semibold text-sky-700 hover:text-sky-800"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SelectUserType;
