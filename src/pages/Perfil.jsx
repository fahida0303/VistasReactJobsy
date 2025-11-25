import React, { useEffect, useState } from "react";
import {
  User, Mail, Phone, MapPin, Briefcase, GraduationCap,
  Edit3, Save, FileText, UploadCloud, Download, Calendar,
  CreditCard, Camera
} from "lucide-react";
import api from "../services/api";

const Perfil = () => {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadingCV, setUploadingCV] = useState(false);

  const [profile, setProfile] = useState({
    nombre: "",
    email: "",
    telefono: "",
    documento: "",
    fechaNacimiento: "",
    ciudad: "Valledupar, Colombia",
    rolInteres: "Candidato",
    experiencia: "",
    nivelFormacion: "",
    foto: null,
    hojaDeVida: null, // 🔥 agregado
  });

  // ==========================
  // 🔥 USE EFFECT CORREGIDO
  // ==========================
  useEffect(() => {
    const loadData = async () => {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        setLoading(false);
        return;
      }

      const parsed = JSON.parse(storedUser);
      setUser(parsed);

      const idIdentifier =
        parsed.idUsuario || parsed.idCandidato || parsed.id;

      try {
        const res = await api.get(`/Candidatos/estado/${idIdentifier}`);

        if (res.data.encontrado) {
          const data = res.data.candidato;

          const fechaNac = data.fechaNacimiento
            ? new Date(data.fechaNacimiento).toISOString().split("T")[0]
            : "";

          setProfile({
            nombre: data.nombre,
            email: data.correo,
            telefono: data.telefono || "",
            documento: data.documento || "",
            fechaNacimiento: fechaNac,
            nivelFormacion: data.nivelFormacion || "",
            experiencia: data.experiencia || "",
            foto: data.foto || parsed.foto,
            ciudad: "Valledupar, Colombia",
            rolInteres: "Candidato",
            hojaDeVida: data.hojaDeVida || null, // 🔥 CV en base64
          });
        }
      } catch (error) {
        console.error("Error cargando perfil:", error);
      }

      setLoading(false);
    };

    loadData();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      const payload = {
        Nombre: profile.nombre,
        Telefono: profile.telefono,
        NivelFormacion: profile.nivelFormacion,
        Experiencia: profile.experiencia,
        Documento: profile.documento,
        FechaNacimiento: profile.fechaNacimiento || null,
      };

      const res = await api.put(
        `/Candidatos/perfil/${user.idUsuario}`,
        payload
      );

      if (res.data.exito) {
        alert("Perfil actualizado");
        setEditMode(false);

        localStorage.setItem(
          "user",
          JSON.stringify({ ...user, nombre: profile.nombre })
        );

        window.location.reload();
      } else {
        alert("Error: " + res.data.mensaje);
      }
    } catch (error) {
      alert("Error actualizando perfil");
    } finally {
      setLoading(false);
    }
  };

  const handleCVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== "application/pdf") return alert("Solo PDF");

    try {
      setUploadingCV(true);

      const formData = new FormData();
      formData.append("archivoPdf", file);

      const res = await api.post(
        `/Candidatos/${user.idUsuario}/subir-cv`,
        formData,
        { headers: { "Content-Type": undefined } }
      );

      res.data.exito
        ? alert("Hoja de vida actualizada")
        : alert(res.data.mensaje);
    } catch (error) {
      alert("Error al subir archivo");
    } finally {
      setUploadingCV(false);
    }
  };

  const handleDownloadCV = () => {
    const url = `${api.defaults.baseURL}/Candidatos/${user.idUsuario}/descargar-cv`;
    window.open(url, "_blank");
  };

  if (loading || !user)
    return (
      <div className="p-10 text-center text-slate-500">
        Cargando tu perfil...
      </div>
    );

  return (
    <div className="relative min-h-screen">
      <div
        className="
          absolute inset-0
          -m-6 md:-m-8 lg:-m-10
          bg-cover bg-center bg-no-repeat
        "
        style={{ backgroundImage: "url('/fondo-jobsy.jpeg')" }}
      />

      <div className="relative z-10 max-w-5xl mx-auto space-y-6 animate-fade-in p-4">
        {/* TARJETA SUPERIOR */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl border border-white/60 overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-sky-100 to-indigo-100"></div>

          <div className="px-8 pb-8">
            <div className="flex flex-col md:flex-row items-start md:items-end -mt-12 gap-6">
              {/* FOTO */}
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-white bg-white shadow-md overflow-hidden flex items-center justify-center">
                  {profile.foto ? (
                    <img
                      src={profile.foto}
                      alt="Perfil"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-4xl font-bold text-sky-700 bg-sky-100 w-full h-full flex items-center justify-center">
                      {profile.nombre ? profile.nombre.charAt(0) : "U"}
                    </div>
                  )}
                </div>
                <button className="absolute bottom-1 right-1 p-2 bg-sky-600 text-white rounded-full shadow-sm">
                  <Camera size={16} />
                </button>
              </div>

              {/* INFO PRINCIPAL */}
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-slate-800">
                  {profile.nombre}
                </h1>
                <p className="text-slate-500 flex items-center gap-2 text-sm mt-1">
                  <Mail size={14} /> {profile.email}
                </p>
                <p className="text-slate-500 flex items-center gap-2 text-sm">
                  <MapPin size={14} /> {profile.ciudad}
                </p>
              </div>

              {/* BOTONES */}
              <div className="flex gap-2 mt-4 md:mt-0">
                {!editMode ? (
                  <button
                    onClick={() => setEditMode(true)}
                    className="px-4 py-2 bg-white border rounded-xl text-sm"
                  >
                    <Edit3 size={16} /> Editar
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => window.location.reload()}
                      className="px-4 py-2 bg-white border rounded-xl text-sm"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSave}
                      className="px-4 py-2 bg-sky-600 text-white rounded-xl text-sm"
                    >
                      <Save size={16} /> Guardar
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* IZQUIERDA */}
          <div className="md:col-span-1 space-y-6">
            {/* INFO PERSONAL */}
            <div className="bg-white/90 p-6 rounded-2xl shadow-lg border">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <User size={18} className="text-sky-500" /> Información Personal
              </h3>

              <div className="space-y-4 text-sm">
                {/* DOC */}
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    Documento
                  </label>
                  {!editMode ? (
                    <p className="font-medium text-slate-700 flex items-center gap-2">
                      <CreditCard size={14} />{" "}
                      {profile.documento || "No registrado"}
                    </p>
                  ) : (
                    <input
                      name="documento"
                      value={profile.documento}
                      onChange={handleChange}
                      className="w-full p-2 bg-slate-50 rounded-lg border"
                    />
                  )}
                </div>

                {/* FECHA */}
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    Fecha Nacimiento
                  </label>
                  {!editMode ? (
                    <p className="font-medium text-slate-700 flex items-center gap-2">
                      <Calendar size={14} />{" "}
                      {profile.fechaNacimiento || "No registrada"}
                    </p>
                  ) : (
                    <input
                      type="date"
                      name="fechaNacimiento"
                      value={profile.fechaNacimiento}
                      onChange={handleChange}
                      className="w-full p-2 bg-slate-50 rounded-lg border"
                    />
                  )}
                </div>

                {/* TEL */}
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    Teléfono
                  </label>
                  {!editMode ? (
                    <p className="font-medium text-slate-700 flex items-center gap-2">
                      <Phone size={14} />{" "}
                      {profile.telefono || "No registrado"}
                    </p>
                  ) : (
                    <input
                      name="telefono"
                      value={profile.telefono}
                      onChange={handleChange}
                      className="w-full p-2 bg-slate-50 rounded-lg border"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* CV */}
            <div className="bg-white/90 p-6 rounded-2xl shadow-lg border">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <FileText size={18} className="text-sky-500" /> Hoja de Vida
              </h3>

              <button
                onClick={handleDownloadCV}
                className="w-full py-2 px-4 border rounded-xl text-sm mb-3 flex items-center justify-center gap-2"
              >
                <Download size={16} /> Descargar
              </button>

              <label className="w-full py-2 px-4 bg-sky-50 rounded-xl flex gap-2 items-center cursor-pointer">
                <UploadCloud size={16} />{" "}
                {uploadingCV ? "Subiendo..." : "Actualizar PDF"}
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleCVUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* DERECHA */}
          <div className="md:col-span-2 bg-white/90 p-6 rounded-2xl shadow-lg border">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Briefcase size={18} className="text-sky-500" /> Perfil Profesional
            </h3>

            {/* NIVEL */}
            <div className="mb-6">
              <label className="text-sm font-medium">Nivel de Formación</label>
              {!editMode ? (
                <div className="p-3 bg-slate-50 rounded-xl border">
                  {profile.nivelFormacion || "No especificado"}
                </div>
              ) : (
                <select
                  name="nivelFormacion"
                  value={profile.nivelFormacion}
                  onChange={handleChange}
                  className="w-full p-3 bg-white rounded-xl border"
                >
                  <option value="">Seleccionar...</option>
                  <option>Bachiller</option>
                  <option>Técnico</option>
                  <option>Tecnólogo</option>
                  <option>Profesional</option>
                  <option>Especialista</option>
                  <option>Maestría</option>
                </select>
              )}
            </div>

            {/* EXPERIENCIA */}
            <div>
              <label className="text-sm font-medium">
                Experiencia y Habilidades
              </label>
              {!editMode ? (
                <div className="p-4 bg-slate-50 rounded-xl border min-h-[100px] whitespace-pre-line">
                  {profile.experiencia || "No registrado"}
                </div>
              ) : (
                <textarea
                  name="experiencia"
                  rows={6}
                  value={profile.experiencia}
                  onChange={handleChange}
                  className="w-full p-4 bg-white rounded-xl border resize-none"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Perfil;
