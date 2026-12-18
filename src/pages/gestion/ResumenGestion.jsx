import { Card, Col, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import useCargaApi from "../../hooks/useCargaApi";
import { listarVentas } from "../../services/ventaService";
import { listarMensajes } from "../../services/contactoService";
import { listarProductos } from "../../services/productoService";
import TituloPanel from "../../components/gestion/TituloPanel";

const STOCK_CRITICO = 3;

function TarjetaIndicador({ titulo, consulta, contar, ruta }) {
  const { datos, cargando, error } = useCargaApi(consulta);
  const valor = cargando ? "…" : error ? "—" : contar(datos);
  return (
    <Col md={4}>
      <Card as={Link} to={ruta} className="tarjeta-indicador text-decoration-none text-body h-100">
        <Card.Body className="p-4">
          <Card.Text className="small text-uppercase text-secondary fw-semibold mb-2">{titulo}</Card.Text>
          <Card.Title as="p" className="display-6 fw-bold mb-0">{valor}</Card.Title>
          {error && <small className="text-danger">{error}</small>}
        </Card.Body>
      </Card>
    </Col>
  );
}

function ResumenGestion({ base }) {
  return (
    <>
      <TituloPanel titulo="Resumen" />
      <Row className="g-3">
        <TarjetaIndicador titulo="Ventas por preparar" ruta={`${base}/ventas`}
          consulta={() => listarVentas("PAGADA")} contar={(ventas) => ventas.length} />
        <TarjetaIndicador titulo="Mensajes pendientes" ruta={`${base}/mensajes`}
          consulta={() => listarMensajes("PENDIENTE")} contar={(mensajes) => mensajes.length} />
        <TarjetaIndicador titulo="Productos con stock crítico" ruta={`${base}/inventario`}
          consulta={() => listarProductos()} contar={(productos) => productos.filter((p) => p.stock <= STOCK_CRITICO).length} />
      </Row>
    </>
  );
}

export default ResumenGestion;
