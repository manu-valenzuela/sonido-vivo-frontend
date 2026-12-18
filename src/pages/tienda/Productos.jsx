import { useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import TarjetaProducto from "../../components/tienda/TarjetaProducto";
import CarruselOfertas from "../../components/tienda/CarruselOfertas";
import FiltrosCatalogo from "../../components/comunes/FiltrosCatalogo";
import EstadoCarga from "../../components/comunes/EstadoCarga";
import Paginacion from "../../components/comunes/Paginacion";
import useCargaApi from "../../hooks/useCargaApi";
import { listarProductos } from "../../services/productoService";
import Encabezado from "../../components/tienda/Encabezado";
import FondoImagen from "../../components/comunes/FondoImagen";
import { FONDO_TIENDA } from "../../utils/data/fondos";

const PRODUCTOS_POR_PAGINA = 34;
const filtrosIniciales = { busqueda: "", categoriaId: "", marcaId: "", enOferta: false };

function Productos({ onAgregar }) {
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [pagina, setPagina] = useState(1);
  const { datos, cargando, error } = useCargaApi(() => listarProductos(filtros), [filtros]);

  const productos = datos ?? [];
  const totalPaginas = Math.ceil(productos.length / PRODUCTOS_POR_PAGINA);
  const inicio = (pagina - 1) * PRODUCTOS_POR_PAGINA;
  const visibles = productos.slice(inicio, inicio + PRODUCTOS_POR_PAGINA);

  function cambiarFiltros(nuevosFiltros) {
    setFiltros(nuevosFiltros);
    setPagina(1);
  }

  return (
    <FondoImagen imagen={FONDO_TIENDA}>
      <Container>
        <div className="bg-white bg-opacity-75 rounded-4 shadow p-3 mb-4">
          <Encabezado titulo="Productos"></Encabezado>
          <CarruselOfertas />
          <FiltrosCatalogo filtros={filtros} onCambiar={cambiarFiltros} />
        </div>

        <EstadoCarga cargando={cargando} error={error} vacio={productos.length === 0}
          mensajeVacio="No hay productos que coincidan con los filtros.">
          <Paginacion paginaActual={pagina} totalPaginas={totalPaginas} onCambiar={setPagina}>
            <p className="text-white small">{productos.length} productos encontrados</p>
            <Row className="g-4">
              {visibles.map((producto) => (
                <Col xs={12} md={6} lg={4} key={producto.id}>
                  <TarjetaProducto producto={producto} onAgregar={onAgregar} />
                </Col>
              ))}
            </Row>
          </Paginacion>
        </EstadoCarga>
      </Container>
    </FondoImagen>
  );
}

export default Productos;
