import { Card, Col } from 'react-bootstrap';

function TarjetaPilar({ imagen, titulo, descripcion }) {
  return (
    <Col xs={10} sm={6} lg={3}>
  <Card className="h-100 shadow border-0">
    <Card.Img
      variant="top"
      src={imagen}
      alt={titulo}
      className="imagen-tarjeta-baja object-fit-cover"
    />
    <Card.Body className="text-center p-3">
      <Card.Title as="h3" className="h6 fw-bold">{titulo}</Card.Title>
      <Card.Text className="small text-muted">{descripcion}</Card.Text>
    </Card.Body>
  </Card>
</Col>
  );
}

export default TarjetaPilar;