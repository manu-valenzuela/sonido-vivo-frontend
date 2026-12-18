import { useState } from "react";
import { Container, Row, Col, Nav } from "react-bootstrap";
import { Link } from "react-router-dom";
import MapaTienda from "./MapaTienda";
import ModalVideo from "./comunes/ModalVideo";
import { ENLACES, VIDEO_AFINAR_GUITARRA } from "../utils/enlaces";

function PiePagina() {
  const [mostrarVideo, setMostrarVideo] = useState(false);

  return (
    <footer className="bg-dark text-light pt-5 pb-3" data-bs-theme="dark">
      <Container>
        <Row className="g-4">
          <Col xs={6} md={2}>
            <h6 className="text-uppercase text-secondary mb-3">Explorar</h6>
            <Nav className="flex-column">
              {ENLACES.map(({ texto, ruta }) => (
                <Nav.Link key={ruta} as={Link} to={ruta} className="px-0 py-1 link-light link-opacity-75 link-opacity-100-hover">
                  {texto}
                </Nav.Link>
              ))}
              <Nav.Link as="button" onClick={() => setMostrarVideo(true)}
                className="px-0 py-1 text-start link-light link-opacity-75 link-opacity-100-hover">
                Cómo afinar tu guitarra
              </Nav.Link>
            </Nav>
          </Col>

          <Col xs={6} md={3}>
            <h6 className="text-uppercase text-secondary mb-3">Contacto</h6>
            <ul className="list-unstyled small">
              <li className="fw-semibold">Teléfono</li>
              <li className="mb-2">+0118 999 881 999 119 725 3</li>
              <li className="fw-semibold">E-mail</li>
              <li className="mb-2">contacto@sonidovivo.cl</li>
            </ul>
          </Col>

          <Col md={3}>
            <h6 className="text-uppercase text-secondary mb-3">Horarios</h6>
            <ul className="list-unstyled small">
              <li className="fw-semibold">Tienda física</li>
              <li>Lunes a viernes: 09:00 – 19:00</li>
              <li className="mb-2">Sábados: 10:00 – 14:00</li>
              <li className="fw-semibold">Tienda online</li>
              <li>Todos los días, 24/7</li>
            </ul>
          </Col>

          <Col md={4}>
            <h6 className="text-uppercase text-secondary mb-3">Nuestra Tienda</h6>
            <MapaTienda />
          </Col>
        </Row>
        <hr className="border-secondary mt-4" />
        <p className="small text-secondary text-center mb-0">
        2026 Sonido Vivo · Desarrollado para Fullstack II, DuocUC, por Román Suárez y Manuel Valenzuela.
        </p>
      </Container>
      <ModalVideo mostrar={mostrarVideo} titulo="Cómo afinar tu guitarra" urlVideo={VIDEO_AFINAR_GUITARRA}
        onCerrar={() => setMostrarVideo(false)} />
    </footer>
  );
}

export default PiePagina;