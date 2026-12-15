import { useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import BtnProductos from "../components/buttons/BtnProductos";
import CampoDespacho from "../components/form/CampoDespacho";
import TablaDetalleProductos from "../components/compras/TablaDetalleProductos";
import { validarCheckout } from "../utils/validarCheckout";
import { formatearPrecio } from "../utils/precio";

const despachoInicial = { tipoDespacho: "DOMICILIO", lugarDespacho: "" };

function PagoError() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const mensaje = state?.mensaje ?? "No pudimos procesar tu pago. Inténtalo nuevamente.";
  const resumen = state?.resumen;
  const perfil = state?.perfil;

  const [datos, setDatos] = useState(() => ({
    ...despachoInicial,
    ...(state?.datosDespacho ?? {}),
  }));
  const [errores, setErrores] = useState({});

  function cambiar(evento) {
    const { name, value } = evento.target;
    setDatos((actual) => ({ ...actual, [name]: value }));
  }

  function reintentarPago(evento) {
    evento.preventDefault();
    const nuevosErrores = validarCheckout(datos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length === 0) {
      navigate("/checkout", { state: { datosDespacho: datos } });
    }
  }

  return (
    <Container>
      <Alert variant="danger" className="text-center shadow-sm mb-4">
        <div className="fs-2 mb-1">❌</div>
        <Alert.Heading className="fw-bold">Transacción no completada</Alert.Heading>
        <p className="mb-0">{mensaje}</p>
      </Alert>

      <Row className="g-4 justify-content-center">
        {resumen?.items?.length > 0 && (
          <Col lg={7}>
            <Card className="shadow-sm">
              <Card.Header className="fw-bold">Resumen del intento fallido</Card.Header>
              <Card.Body>
                <TablaDetalleProductos
                  detalles={resumen.items}
                  pie={
                    <tr className="fw-bold fs-5">
                      <td colSpan={3} className="text-end">Total</td>
                      <td className="text-end">{formatearPrecio(resumen.total)}</td>
                    </tr>
                  }
                />
              </Card.Body>
            </Card>
          </Col>
        )}

        <Col lg={5}>
          <Card className="shadow-sm">
            <Card.Header className="fw-bold">Corregir datos y reintentar</Card.Header>
            <Card.Body>
              {perfil && (
                <div className="mb-3">
                  <p className="mb-1"><strong>{perfil.nombre} {perfil.apellidos}</strong></p>
                  <p className="mb-0 text-muted small">{perfil.email}</p>
                </div>
              )}

              <Form onSubmit={reintentarPago} noValidate>
                <CampoDespacho
                  datos={datos}
                  errores={errores}
                  onChange={cambiar}
                  direccionPerfil={perfil?.direccion ?? ""}
                />
                <Button type="submit" variant="primary" className="w-100 fw-bold mb-2">
                  Reintentar pago
                </Button>
              </Form>

              <div className="d-flex gap-2 mt-2">
                <Button as={Link} to="/carrito" variant="outline-danger" className="w-100 fw-bold">
                  Volver al carrito
                </Button>
                <BtnProductos className="w-100" />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default PagoError;