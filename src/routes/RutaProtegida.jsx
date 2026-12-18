import { Navigate, Outlet, useLocation } from "react-router-dom";

// Sin sesión lleva al login con la página de origen (para volver después) y el motivo, que el login muestra como aviso
function RutaProtegida({ sesion, roles, mensaje = "Inicia sesión para continuar." }) {
  const ubicacion = useLocation();

  if (!sesion) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname, mensaje }} />;
  }
  if (roles && !roles.includes(sesion.rol)) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}

export default RutaProtegida;
