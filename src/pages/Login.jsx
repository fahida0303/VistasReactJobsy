import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import api from "../services/api.js";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.username || !formData.password) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    setLoading(true);

    try {
      // 🔥 CAMPOS CORRECTOS PARA TU BACKEND
      const res = await api.post("/Auth/login", {
        correo: formData.username,
        contrasena: formData.password,
      });

      console.log("LOGIN RESPONSE:", res.data);

      if (!res.data?.exito) {
        setError(res.data?.mensaje || "Credenciales incorrectas.");
        setLoading(false);
        return;
      }

      // 🔥 TU BACKEND DEVUELVE "usuario", NO "datos"
      const user = res.data.usuario;

      // Guardar usuario
      localStorage.setItem(
        "user",
        JSON.stringify({
          idUsuario: user.idUsuario,
          nombre: user.nombre,
          correo: user.correo,
          role: user.tipoUsuario?.toLowerCase() || "candidato",
        })
      );

      // Redirección por rol
      if (user.tipoUsuario?.toLowerCase() === "reclutador") {
        navigate("/dashboard/reclutador");
      } else {
        navigate("/dashboard/candidato");
      }
    } catch (err) {
      console.error("❌ ERROR LOGIN:", err);
      setError("Error de conexión con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    /* (TU UI ORIGINAL QUEDA IGUAL) */
    <div className="min-h-screen relative flex items-center justify-center px-4 overflow-hidden">
      {/* Fondo */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/fondo-jobsy.jpeg')" }}
      />

      {/* CONTENEDOR PRINCIPAL */}
      <div className="relative z-10 w-full max-w-5xl">
        <div
          className="relative rounded-3xl shadow-2xl overflow-hidden"
          style={{
            backgroundImage: "url('/divisorproyecto.jpeg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="relative grid grid-cols-1 md:grid-cols-2">
            {/* IZQUIERDA */}
            <div className="px-10 pt-8 pb-10 flex flex-col">
              <div className="mb-6">
                <img src="/logo-jobsy-alt.png" alt="Jobsy" className="h-10 object-contain" />
              </div>

              <div className="flex-1 flex items-center justify-center">
                <div className="bg-white rounded-2xl shadow-md p-4 w-full max-w-xs mx-auto aspect-square flex items-center justify-center">
                  <img src="/placeholder-image.png" alt="Ilustración" className="max-h-full max-w-full object-contain" />
                </div>
              </div>

              <div className="mt-4 flex justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-gray-300" />
                <span className="w-2 h-2 rounded-full bg-gray-500" />
                <span className="w-2 h-2 rounded-full bg-gray-300" />
              </div>
            </div>

            {/* DERECHA – FORMULARIO */}
            <div className="px-10 pt-10 pb-12 flex flex-col text-white">
              <h2 className="text-2xl font-semibold mb-8">Login</h2>

              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-300 text-red-700 text-xs px-3 py-2 rounded-lg mb-4">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-sky-50">Usuario (correo)</label>
                  <div className="bg-[#032441] rounded-full px-4 py-2">
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Ingresa tu correo"
                      className="input-dark w-full bg-[#032441] text-sm text-white placeholder-sky-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-sky-50">Contraseña</label>
                  <div className="bg-[#032441] rounded-full px-4 py-2">
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Ingresa tu contraseña"
                      className="input-dark w-full bg-[#032441] text-sm text-white placeholder-sky-200 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-4 w-full rounded-full py-2.5 text-sm font-semibold bg-gradient-to-r from-[#7bdc96] to-[#a0f0c0] text-[#032441] shadow-md hover:brightness-105 transition disabled:opacity-60"
                >
                  {loading ? "Ingresando..." : "Ingresar a Jobsy"}
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-sky-50/85">
                ¿No tienes una cuenta?{" "}
                <button onClick={() => navigate("/registro")} className="underline underline-offset-2 hover:text-white">
                  Regístrate
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
