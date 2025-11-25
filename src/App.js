import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Páginas
import SelectUserType from "./pages/SelectUserType";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DashboardCandidato from "./pages/DashboardCandidato";
import DashboardReclutador from "./pages/DashboardReclutador";
import Convocatorias from "./pages/Convocatorias";
import MisPostulaciones from "./pages/MisPostulaciones";
import Perfil from "./pages/Perfil";
import Candidatos from "./pages/Candidatos";
import Procesos from "./pages/Procesos";
import Vacantes from "./pages/Vacantes";
import ProgramarEntrevista from "./pages/ProgramarEntrevista";
import NotFound from "./pages/NotFound";

// Layout
import Layout from "./components/Layout";

// Ruta privada simple (solo revisa que exista user)
function PrivateRoute({ children }) {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  if (!user || !user.role) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PÁGINA INICIAL: selección de tipo de usuario */}
        <Route path="/" element={<SelectUserType />} />

        {/* LOGIN / REGISTER */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />

        {/* ÁREA PRIVADA (usa Layout) */}
        <Route
          path="/dashboard/*"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          {/* Ruta por defecto dentro de /dashboard */}
          <Route index element={<DashboardCandidato />} />

          {/* Dashboards */}
          <Route path="candidato" element={<DashboardCandidato />} />
          <Route path="reclutador" element={<DashboardReclutador />} />

          {/* Paneles de RECLUTADOR */}
          <Route path="candidatos" element={<Candidatos />} />
          <Route path="vacantes" element={<Vacantes />} />
          <Route path="procesos" element={<Procesos />} />
          <Route path="entrevistas" element={<ProgramarEntrevista />} />

          {/* Módulos compartidos */}
          <Route path="convocatorias" element={<Convocatorias />} />
          <Route path="mis-postulaciones" element={<MisPostulaciones />} />
          <Route path="perfil" element={<Perfil />} />

          {/* 404 dentro de dashboard */}
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* 404 global */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
