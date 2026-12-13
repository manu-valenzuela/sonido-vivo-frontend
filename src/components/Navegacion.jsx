import { Badge, Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { ROLES } from "../utils/roles";
import { ENLACES } from "../utils/enlaces";

function Navegacion({ sesion, totalItemsCarrito = 0, onCerrarSesion }) {
  const navigate = useNavigate();
  const esAdmin = sesion?.rol === ROLES.ADMINISTRADOR;
  const esTrabajador = sesion?.rol === ROLES.TRABAJADOR;
  const esCliente = sesion?.rol === ROLES.CLIENTE;
  const puedeComprar = !sesion || esCliente;

  function salir() {
    onCerrarSesion();
    navigate("/");
  }

  return (
    <Navbar expand="md" bg="dark" data-bs-theme="dark" collapseOnSelect>
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex fw-bold align-items-center gap-2 text-primary">
          <img
            src="/logo-small.png"
            alt=""
            height="40"
          />
          Sonido Vivo
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="mx-auto">
            {ENLACES.map(({ texto, ruta }) => (
              <Nav.Link key={ruta} as={NavLink} to={ruta} end={ruta === "/"}>
                {texto}
              </Nav.Link>
            ))}
          </Nav>
          <Nav className="align-items-md-center">
            {puedeComprar && (
              <Nav.Link as={NavLink} to="/carrito">
                Carrito {totalItemsCarrito > 0 && <Badge bg="primary" pill>{totalItemsCarrito}</Badge>}
              </Nav.Link>
            )}
            {esAdmin && <Nav.Link as={NavLink} to="/admin">Panel administrador</Nav.Link>}
            {esTrabajador && <Nav.Link as={NavLink} to="/trabajador">Panel trabajador</Nav.Link>}

            {sesion ? (
              <NavDropdown title={sesion.email} id="menu-usuario" align="end">
                <NavDropdown.ItemText className="small text-secondary">{sesion.rol}</NavDropdown.ItemText>
                <NavDropdown.Divider />
                {esCliente && <NavDropdown.Item as={Link} to="/mis-compras">Mis compras</NavDropdown.Item>}
                <NavDropdown.Item as={Link} to="/mi-perfil">Mi perfil</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={salir}>Cerrar sesión</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">Iniciar sesión</Nav.Link>
                <Nav.Link as={NavLink} to="/registro">Registrarse</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Navegacion;
