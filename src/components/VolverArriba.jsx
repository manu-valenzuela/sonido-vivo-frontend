import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Al cambiar de página lleva la vista al inicio. Sin esto, React mantiene el desplazamiento de la página anterior.
// Solo reacciona a la ruta: filtrar o paginar dentro de una misma página no la mueve.
function VolverArriba() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default VolverArriba;
