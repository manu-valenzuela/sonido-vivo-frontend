import { Row, Col, Nav } from "react-bootstrap";
import { Link, NavLink } from "react-router-dom";
import MapaTienda from "../components/MapaTienda";
import { ENLACES } from "../utils/enlaces";

function PiePagina() {
  return (
    <footer className="p-3 bg-dark text-white text-center">
      <Row>
      <Col className="md-8 text-start">
      <h4>Explorar</h4>
      <Nav className="flex-column">
        {ENLACES.map(({ texto, ruta }) => (
          <Nav.Link key={ruta} as={Link} to={ruta} className="px-0">
            {texto}
          </Nav.Link>
        ))}
      </Nav>
      </Col>
      <Col className="md-8 text-start">
      <h4>Horarios de Atención</h4>
        <h5>Presencial:</h5>
        <p>Lunes a Viernes: 09:00 - 19:00 hrs.</p>
        <p>Sábados: 10:00 - 14:00 hrs.</p>
        <h5>Tienda Online:</h5>
        <p>Todos los días, 24/7.</p>
      <Nav className="flex-column">
      </Nav>
      </Col>
      <Col md={4} className="d-flex justify-content-end">
        <MapaTienda/>
      </Col>
      </Row>
      <Row className="pt-3">
        <p className="mb-0">2026 Sonido Vivo - Un desarrollo para Fullstack II de DuocUC, por Román Suárez y Manuel Valenzuela.</p>
      </Row>
    </footer>
  );
}

export default PiePagina;