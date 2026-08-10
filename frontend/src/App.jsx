import { BrowserRouter, Route, Routes } from "react-router-dom";

import RutaProtegida from "./components/RutaProtegida";

import Inicio from "./pages/Inicio";
import Login from "./pages/Login";

import RecuperarContrasena from "./pages/RecuperarContrasena";

import RestablecerContrasena from "./pages/RestablecerContrasena";

import PanelDirector from "./pages/PanelDirector";
import PanelArbitro from "./pages/PanelArbitro";
import PanelMesa from "./pages/PanelMesa";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />

        <Route path="/login" element={<Login />} />

        <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />

        <Route
          path="/restablecer-contrasena"
          element={<RestablecerContrasena />}
        />

        <Route
          path="/director"
          element={
            <RutaProtegida rolesPermitidos={["DIRECTOR"]}>
              <PanelDirector />
            </RutaProtegida>
          }
        />

        <Route
          path="/arbitro"
          element={
            <RutaProtegida rolesPermitidos={["ARBITRO"]}>
              <PanelArbitro />
            </RutaProtegida>
          }
        />

        <Route
          path="/mesa"
          element={
            <RutaProtegida rolesPermitidos={["MESA"]}>
              <PanelMesa />
            </RutaProtegida>
          }
        />

        <Route path="*" element={<Inicio />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
