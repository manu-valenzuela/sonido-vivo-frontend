import { Col, Row } from "react-bootstrap";
import ListaEditable from "../../components/gestion/ListaEditable";
import { listarCategorias, crearCategoria, actualizarCategoria, eliminarCategoria } from "../../services/categoriaService";
import { listarMarcas, crearMarca, actualizarMarca, eliminarMarca } from "../../services/marcaService";
import TituloPanel from "../../components/gestion/TituloPanel";

function GestionCategoriasMarcas() {
  return (
    <>
      <TituloPanel titulo="Categorías y marcas" />
      <Row className="g-4">
        <Col lg={6}>
          <ListaEditable titulo="Categorías" listar={listarCategorias} crear={crearCategoria}
            actualizar={actualizarCategoria} eliminar={eliminarCategoria} />
        </Col>
        <Col lg={6}>
          <ListaEditable titulo="Marcas" listar={listarMarcas} crear={crearMarca}
            actualizar={actualizarMarca} eliminar={eliminarMarca} />
        </Col>
      </Row>
    </>
  );
}

export default GestionCategoriasMarcas;
