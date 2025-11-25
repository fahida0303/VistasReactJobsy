import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  FileText,
  Camera,
  X
} from "lucide-react";

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    nombre: "",
    tipoUsuario: "Candidato",
    correo: "",
    documento: "",
    fechaNacimiento: "",
    password: "",
    confirmPassword: "",
    nivelFormacion: "",
    experiencia: "",
    habilidades: "",
    idiomas: "",
    intereses: "",
    cargo: "",
    empresa: "",
    especialidad: "",
    vacantesGestionadas: "",
  });

  const [archivoCV, setArchivoCV] = useState(null);
  const [archivoFoto, setArchivoFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(null);

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("La foto es muy pesada. Máximo 2MB.");
        return;
      }
      setArchivoFoto(file);
      setPreviewFoto(URL.createObjectURL(file));
    }
  };

  const handleCVChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== "application/pdf") {
        alert("Solo se permiten archivos PDF");
        return;
      }
      setArchivoCV(file);
    }
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.nombre.trim()) newErrors.nombre = "Ingresa tu nombre completo.";
    if (!formData.correo.trim()) newErrors.correo = "Ingresa un correo válido.";
    if (!formData.password.trim()) newErrors.password = "Ingresa una contraseña.";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "No coinciden.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (step === 1) {
      if (!validateStep1()) return;
      setStep(2);
      return;
    }

    setLoading(true);

    try {
      if (formData.tipoUsuario === "Candidato") {
        const data = new FormData();

        data.append("Nombre", formData.nombre);
        data.append("Correo", formData.correo);
        data.append("Contrasena", formData.password);
        data.append("Tipox", "Externo");

        data.append("NivelFormacion", formData.nivelFormacion || "No especificado");

        const expCompleta = formData.habilidades
          ? `${formData.experiencia}. Habilidades: ${formData.habilidades}`
          : formData.experiencia;

        data.append("Experiencia", expCompleta || "Sin experiencia");

        data.append("Documento", formData.documento);
        data.append("FechaNacimiento", formData.fechaNacimiento || "");

        if (archivoCV) data.append("HojaDeVida", archivoCV);
        if (archivoFoto) data.append("Foto", archivoFoto);

        const response = await api.post("/Auth/registro-candidato", data, {
          headers: { "Content-Type": undefined },
        });

        if (response.data.exito) {

          // 🔥 GUARDADO CORRECTO EN LOCALSTORAGE
          const u = response.data.usuario;

          const userData = {
            idUsuario: u.idCandidato,  // 👈 ID REAL DEL CANDIDATO
            nombre: u.nombre,
            correo: u.correo,
            foto: u.foto || null
          };

          localStorage.setItem("user", JSON.stringify(userData));

          alert("✅ ¡Registro exitoso!");
          navigate("/dashboard/candidato");
        } else {
          alert("⚠️ " + response.data.mensaje);
        }

      } else {
        const dataReclutador = {
          Nombre: formData.nombre,
          Correo: formData.correo,
          Contrasena: formData.password,
          Cargo: formData.cargo,
          NombreEmpresa: formData.empresa,
        };

        const response = await api.post("/Auth/registro-reclutador", dataReclutador);

        if (response.data.exito) {
          alert("✅ Registro exitoso.");
          navigate("/login");
        } else {
          alert("⚠️ " + response.data.mensaje);
        }
      }
    } catch (error) {
      console.error("Error registro:", error);
      const mensajeError = error.response?.data?.mensaje || error.message || "Error de conexión";
      alert(`❌ Error: ${mensajeError}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-8 overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/fondo-jobsy.jpeg')" }} />

      <div className="relative z-10 w-full max-w-4xl">
        <div className="rounded-3xl shadow-2xl bg-gradient-to-br from-[#6dd5fa]/95 via-[#2980b9]/95 to-[#004e92]/95 text-white px-8 md:px-12 py-8 md:py-10">

          {/* HEADER */}
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl md:text-3xl font-semibold">Crear cuenta Jobsy</h1>

            <div className="flex items-center gap-4 text-sm">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${step === 1 ? "bg-white text-[#004e92]" : "bg-emerald-400 text-white"}`}>
                {step === 1 ? "1" : <CheckCircle2 size={16} />}
              </div>
              <div className="h-px w-10 bg-sky-100/60" />
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${step === 2 ? "bg-white text-[#004e92]" : "bg-sky-200/60"}`}>
                2
              </div>
            </div>
          </div>

          {/* FORMULARIO */}
          <form onSubmit={handleFormSubmit} className="space-y-6">

            {/* --- PASO 1 --- */}
            {step === 1 && (
              <>
                {/* FOTO */}
                <div className="flex justify-center mb-2">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white/30 bg-[#032441] flex items-center justify-center shadow-lg">
                      {previewFoto ? (
                        <img src={previewFoto} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl font-bold text-white/50">
                          {formData.nombre ? formData.nombre.charAt(0).toUpperCase() : "?"}
                        </span>
                      )}
                    </div>
                    <label className="absolute bottom-0 right-0 bg-[#a8ff78] p-2 rounded-full cursor-pointer hover:scale-110 transition shadow-md">
                      <Camera size={16} className="text-[#032441]" />
                      <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                    </label>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium">Nombre completo</label>
                    <input
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      placeholder="Tu nombre"
                      className="w-full mt-1 rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                    />
                    {errors.nombre && <p className="text-[11px] text-red-200 mt-1 flex gap-1"><AlertCircle size={12}/>{errors.nombre}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-medium">Tipo de usuario</label>
                    <select
                      name="tipoUsuario"
                      value={formData.tipoUsuario}
                      onChange={handleChange}
                      className="w-full mt-1 rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                    >
                      <option value="Candidato">Candidato</option>
                      <option value="Reclutador">Reclutador</option>
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium">Correo</label>
                    <input
                      name="correo"
                      type="email"
                      value={formData.correo}
                      onChange={handleChange}
                      placeholder="email@ejemplo.com"
                      className="w-full mt-1 rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                    />
                    {errors.correo && <p className="text-[11px] text-red-200 mt-1 flex gap-1"><AlertCircle size={12}/>{errors.correo}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-medium">Documento</label>
                    <input
                      name="documento"
                      value={formData.documento}
                      onChange={handleChange}
                      placeholder="CC / DNI"
                      className="w-full mt-1 rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium">Fecha de nacimiento</label>
                  <input
                    type="date"
                    name="fechaNacimiento"
                    value={formData.fechaNacimiento}
                    onChange={handleChange}
                    className="w-full mt-1 rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium">Contraseña</label>
                    <input
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="******"
                      className="w-full mt-1 rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                    />
                    {errors.password && <p className="text-[11px] text-red-200 mt-1">{errors.password}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-medium">Confirmar contraseña</label>
                    <input
                      name="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="******"
                      className="w-full mt-1 rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                    />
                    {errors.confirmPassword && <p className="text-[11px] text-red-200 mt-1">{errors.confirmPassword}</p>}
                  </div>
                </div>
              </>
            )}

            {/* --- PASO 2 --- */}
            {step === 2 && (
              <>
                {formData.tipoUsuario === "Candidato" && (
                  <div className="space-y-5">
                    <h2 className="text-lg font-semibold">Perfil Profesional</h2>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium">Nivel de formación</label>
                        <select
                          name="nivelFormacion"
                          value={formData.nivelFormacion}
                          onChange={handleChange}
                          className="mt-1 w-full rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                        >
                          <option value="">Seleccionar</option>
                          <option value="Bachiller">Bachiller</option>
                          <option value="Técnico">Técnico</option>
                          <option value="Tecnólogo">Tecnólogo</option>
                          <option value="Profesional">Profesional</option>
                          <option value="Posgrado">Posgrado</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-medium">Años experiencia</label>
                        <input
                          name="experiencia"
                          value={formData.experiencia}
                          onChange={handleChange}
                          placeholder="Ej: 1 año"
                          className="mt-1 w-full rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium">Habilidades</label>
                      <textarea
                        name="habilidades"
                        value={formData.habilidades}
                        onChange={handleChange}
                        placeholder="Ej: Liderazgo, Excel avanzado..."
                        rows={2}
                        className="mt-1 w-full rounded-2xl bg-[#032441]/80 px-4 py-3 text-sm outline-none resize-none placeholder-sky-200/50"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium">Idiomas</label>
                        <input
                          name="idiomas"
                          value={formData.idiomas}
                          onChange={handleChange}
                          placeholder="Español, Inglés..."
                          className="mt-1 w-full rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium">Intereses</label>
                        <input
                          name="intereses"
                          value={formData.intereses}
                          onChange={handleChange}
                          placeholder="Gestión, Ventas..."
                          className="mt-1 w-full rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                        />
                      </div>
                    </div>

                    <div className="border-t border-white/20 pt-4">
                      <label className="text-xs font-medium mb-2 block">Hoja de Vida (PDF)</label>
                      <div className="flex items-center gap-3">
                        <label className="cursor-pointer flex items-center gap-2 bg-[#a8ff78] text-[#032441] px-4 py-2 rounded-full text-sm font-semibold hover:brightness-110 transition shadow-md">
                          <UploadCloud size={18} />
                          {archivoCV ? "Cambiar" : "Subir PDF"}
                          <input type="file" accept="application/pdf" onChange={handleCVChange} className="hidden" />
                        </label>

                        {archivoCV && (
                          <div className="flex items-center gap-2 bg-[#032441]/60 px-3 py-1.5 rounded-full border border-sky-200/30">
                            <FileText size={14} className="text-sky-200" />
                            <span className="text-xs text-sky-100 truncate max-w-[150px]">{archivoCV.name}</span>
                            <button type="button" onClick={() => setArchivoCV(null)}>
                              <X size={14} className="text-rose-300" />
                            </button>
                          </div>
                        )}

                        {!archivoCV && <span className="text-[10px] text-sky-200/60">Máx 5MB</span>}
                      </div>
                    </div>
                  </div>
                )}

                {/* RECLUTADOR */}
                {formData.tipoUsuario === "Reclutador" && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold">Datos de reclutador</h2>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium">Cargo</label>
                        <input
                          name="cargo"
                          value={formData.cargo}
                          onChange={handleChange}
                          placeholder="Ej: Analista"
                          className="mt-1 w-full rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium">Empresa</label>
                        <input
                          name="empresa"
                          value={formData.empresa}
                          onChange={handleChange}
                          placeholder="Nombre empresa"
                          className="mt-1 w-full rounded-full bg-[#032441]/80 px-4 py-2 text-sm outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* BOTONES */}
            <div className="mt-6 flex justify-between items-center">
              <button type="button" onClick={() => navigate("/login")} className="text-xs text-sky-100 hover:text-white underline">
                ¿Ya tienes cuenta? Iniciar sesión
              </button>

              <div className="flex gap-3">
                {step === 2 && (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-white/10 text-sky-50 hover:bg:white/15 transition"
                  >
                    <ArrowLeft size={14} /> Atrás
                  </button>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold bg-[#a8ff78] text-[#004e92] shadow-md hover:brightness-105 transition disabled:opacity-50"
                >
                  {loading ? "Registrando..." :
                    step === 1 ? <>Continuar <ArrowRight size={14} /></> :
                    <>Finalizar <CheckCircle2 size={16} /></>
                  }
                </button>
              </div>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
};

export default Register;
