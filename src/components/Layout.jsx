import React, { useState, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Briefcase,
  FileText,
  User,
  LogOut,
  Menu,
  X,
  Users,
  ClipboardList,
  Calendar,
} from "lucide-react";

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setUsuario(JSON.parse(savedUser));
      } catch {
        setUsuario(null);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const menuCandidato = [
    { icon: Home, label: "Dashboard", path: "/dashboard/candidato" },
    { icon: Briefcase, label: "Convocatorias", path: "/dashboard/convocatorias" },
    { icon: FileText, label: "Mis Postulaciones", path: "/dashboard/mis-postulaciones" },
    { icon: User, label: "Perfil", path: "/dashboard/perfil" },
  ];

  const menuReclutador = [
    { icon: Home, label: "Dashboard", path: "/dashboard/reclutador" },
    { icon: Users, label: "Candidatos", path: "/dashboard/candidatos" },
    { icon: Briefcase, label: "Vacantes", path: "/dashboard/vacantes" },
    { icon: ClipboardList, label: "Procesos", path: "/dashboard/procesos" },
    { icon: Calendar, label: "Programar entrevista", path: "/dashboard/entrevistas" },
    { icon: User, label: "Perfil", path: "/dashboard/perfil" },
  ];

  const menuItems = usuario?.role === "reclutador" ? menuReclutador : menuCandidato;

  const getInitials = () => {
    if (!usuario || !usuario.nombre) return "JY";
    const parts = usuario.nombre.trim().split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    // 🟢 CAMBIO 1: Quitamos 'bg-slate-50' y ponemos 'bg-transparent' o nada
    <div className="h-screen flex overflow-hidden bg-transparent"> 
      
      {/* SIDEBAR */}
      <aside
        className={`
          fixed lg:relative top-0 left-0
          h-screen w-72
          bg-gradient-to-b from-sky-50 to-blue-100
          border-r border-blue-100/50
          text-slate-700 shadow-xl
          rounded-tr-3xl rounded-br-3xl
          transform transition-transform duration-300 ease-out
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          z-30 flex flex-col
        `}
      >
        {/* Header Sidebar */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-white shadow-sm border border-blue-100 flex items-center justify-center group-hover:scale-105 transition-transform">
               <img src="/logo-jobsy-alt.png" alt="J" className="w-6 h-6 object-contain" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">Jobsy</span>
          </Link>

          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg hover:bg-blue-200/50 text-slate-600 transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        {/* PERFIL USUARIO */}
        <div className="px-6 pb-4 border-b border-blue-200/40">
          <div className="flex items-center gap-3 bg-white/50 p-3 rounded-2xl border border-blue-100">
            <div className="w-11 h-11 min-w-[2.75rem] rounded-full bg-gradient-to-br from-sky-200 to-blue-300 flex items-center justify-center text-white font-bold shadow-sm overflow-hidden border-2 border-white">
              {usuario?.foto ? (
                <img 
                  src={usuario.foto} 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-blue-900">{getInitials()}</span>
              )}
            </div>

            <div className="flex flex-col overflow-hidden">
              <span className="text-[10px] text-slate-500 uppercase tracking-wide font-bold">Hola,</span>
              <span className="text-sm font-bold leading-tight truncate text-slate-800" title={usuario?.nombre}>
                {usuario?.nombre || "Usuario"}
              </span>
              <span className="text-[10px] text-sky-600 font-medium mt-0.5 capitalize bg-sky-100 px-2 py-0.5 rounded-full w-fit">
                {usuario?.role || "candidato"}
              </span>
            </div>
          </div>
        </div>

        {/* MENÚ */}
        <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={index}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`
                  group flex items-center gap-3 px-4 py-3 rounded-xl 
                  transition-all duration-200 font-medium text-sm
                  ${
                    isActive
                      ? "bg-white text-sky-700 shadow-md shadow-blue-100 border border-blue-50"
                      : "text-slate-600 hover:bg-white/60 hover:text-sky-700"
                  }
                `}
              >
                <item.icon
                  size={18}
                  className={`
                    transition-transform duration-200
                    ${isActive ? "text-sky-600" : "text-slate-400 group-hover:text-sky-500"}
                    group-hover:scale-110
                  `}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* SALIR */}
        <div className="px-4 pb-6 pt-3 border-t border-blue-200/40">
          <button
            onClick={handleLogout}
            className="
              w-full flex items-center justify-center gap-2 px-4 py-3
              rounded-xl bg-rose-50 hover:bg-rose-100
              text-rose-600 font-medium text-sm
              transition-all duration-200 shadow-sm hover:shadow-md
              border border-rose-100
            "
          >
            <LogOut size={18} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* OVERLAY */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-800/20 z-20 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* 🟢 CAMBIO 2: Quitamos el fondo del main también */}
      <main className="flex-1 h-screen overflow-y-auto relative bg-transparent">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="lg:hidden fixed top-4 left-4 z-20 bg-white text-slate-600 p-2 rounded-lg shadow-md border border-slate-100"
        >
          <Menu size={22} />
        </button>

        <div className="p-4 sm:p-6 md:p-8 min-h-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;