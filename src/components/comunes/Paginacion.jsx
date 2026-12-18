import { useRef } from "react";
import { Pagination } from "react-bootstrap";

// Envuelve los datos paginados y muestra los controles debajo.
// Al cambiar de página, desplaza la vista al inicio de esos datos.
function Paginacion({ paginaActual, totalPaginas, onCambiar, children }) {
  const inicioDatos = useRef(null);
  const paginas = Array.from({ length: totalPaginas }, (_, indice) => indice + 1);

  function irAPagina(pagina) {
    onCambiar(pagina);
    inicioDatos.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div ref={inicioDatos} className="datos-paginados">
      {children}
      {totalPaginas > 1 && (
        <Pagination className="justify-content-center mt-4 flex-wrap">
          <Pagination.Prev disabled={paginaActual === 1} onClick={() => irAPagina(paginaActual - 1)} />
          {paginas.map((pagina) => (
            <Pagination.Item key={pagina} active={pagina === paginaActual} onClick={() => irAPagina(pagina)}>
              {pagina}
            </Pagination.Item>
          ))}
          <Pagination.Next disabled={paginaActual === totalPaginas} onClick={() => irAPagina(paginaActual + 1)} />
        </Pagination>
      )}
    </div>
  );
}

export default Paginacion;
