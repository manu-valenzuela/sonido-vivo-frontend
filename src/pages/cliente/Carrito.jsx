import { useState } from "react";
import { Button, Card, Container, ListGroup } from "react-bootstrap";
import { Link } from "react-router-dom";
import ItemCarrito from "../../components/cliente/ItemCarrito";
import { formatearPrecio } from "../../utils/precio";
import AlertaResultado from "../../components/comunes/AlertaResultado";
import Encabezado from "../../components/tienda/Encabezado";
import BtnProductos from "../../components/comunes/BtnProductos";

function Carrito({ carrito }) {
  const { items, total } = carrito.carrito;
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");

  async function ejecutar(operacion) {
    setOcupado(true);
    setError("");
    try {
      await operacion();
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  if (items.length === 0) {
    return (
      <Container className="text-center mt-5">
        <Encabezado titulo="Tu carrito está vacío :("></Encabezado>
        <p className="text-muted">Aún no has agregado ningún instrumento musical.</p>
        <Button as={Link} to="/" className="mt-2">Ir al catálogo de productos</Button>
      </Container>
    );
  }

  return (
    <Container>
      <Encabezado titulo="Carrito de Compras"></Encabezado>
      <AlertaResultado error={error || carrito.error} />
      <Card className="shadow-sm">
        <ListGroup variant="flush">
          {items.map((item) => (
            <ItemCarrito key={item.productoId} item={item} deshabilitado={ocupado}
              onCambiarCantidad={(id, cantidad) => ejecutar(() => carrito.cambiarCantidad(id, cantidad))}
              onEliminar={(id) => ejecutar(() => carrito.eliminarProducto(id))} />
          ))}
        </ListGroup>
        <Card.Footer className="bg-white">
          <div className="d-flex justify-content-between align-items-center py-2">
            <Button variant="outline-danger" size="sm" disabled={ocupado} onClick={() => ejecutar(carrito.vaciar)}>
              Vaciar carrito
            </Button>
            <span className="fs-4 fw-bold">Total: {formatearPrecio(total)}</span>
          </div>
          <div className="d-flex justify-content-between flex-wrap gap-2 pt-2 border-top">
            <BtnProductos className="mt-2">Volver al catálogo</BtnProductos>
            <Button as={Link} to="/checkout" variant="success" className="px-4 fw-bold" disabled={ocupado}>
              Proceder al pago
            </Button>
          </div>
        </Card.Footer>
      </Card>
    </Container>
  );
}

export default Carrito;
