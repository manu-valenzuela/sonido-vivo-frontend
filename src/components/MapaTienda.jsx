import { Card, Button } from "react-bootstrap";

const DIRECCION = "Av. Valparaíso 469 Local 999, Viña del Mar, Valparaíso";
const DIRGOOGLE = "Av. Valparaíso 469, Viña del Mar, Valparaíso";

function MapaTienda() {
  const destino = encodeURIComponent(DIRGOOGLE);

  return (
    <Card>
        <iframe
          src={`https://www.google.com/maps?q=${destino}&output=embed`}
          title="Ubicación de Sonido Vivo"
          loading="lazy"
          width={450}
          height={200}
          style={{ maxWidth: 450, width: "100%" }}
        />
      <Card.Body>
        <Card.Title>Nuestra tienda</Card.Title>
        <Card.Text>{DIRECCION}</Card.Text>
        <Button
          href={`https://www.google.com/maps/dir/?api=1&destination=${destino}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Cómo llegar
        </Button>
      </Card.Body>
    </Card>
  );
}

export default MapaTienda;