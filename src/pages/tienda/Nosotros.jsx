import { Container, Row, Col } from 'react-bootstrap';
import TarjetaPilar from '../../components/tienda/TarjetaPilares';
import Encabezado from "../../components/tienda/Encabezado";
import { HISTORIA, PILARES } from "../../utils/data/nosotros";

function Nosotros() {

  return (
    <div
      className="fondo-completo py-4"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)), url('/img/nosotros/nosotros1.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <Container>
        <Row className="justify-content-center mb-5">
          <Col lg={7}>
            <div className="bg-white bg-opacity-75 rounded-4 shadow p-3 text-center">
              <Encabezado titulo="Nuestra Historia" />
              <p className="lead mb-0 mt-3">{HISTORIA}</p>
            </div>
          </Col>
        </Row>

        <h2 className="text-center text-white fw-bold mb-4">Nuestros Pilares</h2>
        <Row className="g-4 justify-content-center">
          {PILARES.map((pilar) => (
            <TarjetaPilar key={pilar.id} {...pilar} />
          ))}
        </Row>
      </Container>
    </div>
  );
}

export default Nosotros;