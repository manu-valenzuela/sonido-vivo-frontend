import { useState } from "react";
import { Button, Col, Container, Image, Nav, Offcanvas, Row } from "react-bootstrap";
import { NavLink, Outlet } from "react-router-dom";

// Estructura común de los paneles de trabajador y administrador:
// menú lateral (Offcanvas en pantallas pequeñas) y la sección elegida a la derecha.
function EstructuraPanel({ titulo, secciones }) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <Container fluid="lg">
      <Row>
        <Col md={3} lg={2} className="mb-4">
          <Button variant="outline-dark" className="d-md-none w-100" onClick={() => setMenuAbierto(true)}>
            Menú del panel
          </Button>
          <Offcanvas show={menuAbierto} onHide={() => setMenuAbierto(false)} responsive="md">
            <Offcanvas.Header closeButton>
              <Offcanvas.Title>{titulo}</Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body className="d-block menu-panel bg-white border rounded-3 p-3">
              <Image src="/logo-big.png" alt="Sonido Vivo" fluid className="d-block mx-auto mb-3" />
              <h2 className="small text-uppercase text-secondary fw-semibold border-top pt-3 mb-2 d-none d-md-block">{titulo}</h2>
              <Nav variant="pills" className="flex-column gap-1">
                {secciones.map((seccion) => (
                  <Nav.Link key={seccion.ruta} as={NavLink} to={seccion.ruta} end={seccion.exacta}
                    onClick={() => setMenuAbierto(false)}>
                    {seccion.texto}
                  </Nav.Link>
                ))}
              </Nav>
            </Offcanvas.Body>
          </Offcanvas>
        </Col>
        <Col md={9} lg={10}>
          <Outlet />
        </Col>
      </Row>
    </Container>
  );
}

export default EstructuraPanel;
