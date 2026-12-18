import { useState } from "react";
import { Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import CampoNombreYApellido from "../../components/comunes/form/CampoNombreYApellido";
import CampoEmail from "../../components/comunes/form/CampoEmail";
import CampoMensaje from "../../components/comunes/form/CampoMensaje";
import { validarContacto } from "../../utils/validaciones/validarContacto";
import { enviarMensaje } from "../../services/contactoService";
import Encabezado from "../../components/tienda/Encabezado";
import useFormulario from "../../hooks/useFormulario";
import AlertaResultado from "../../components/comunes/AlertaResultado";

const inicial = { nombre: "", apellidos: "", email: "", mensaje: "" };

function Contacto() {
  const { datos, errores, actualizarCampo, validarAlSalir, validarTodo, reiniciar } = useFormulario(
    inicial,
    validarContacto
  );
  const [errorApi, setErrorApi] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    if (!validarTodo()) return;

    setEnviando(true);
    setErrorApi("");
    setEnviado(false);
    try {
      await enviarMensaje({ ...datos, email: datos.email.trim() });
      setEnviado(true);
      reiniciar();
    } catch (e) {
      setErrorApi(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="shadow-sm">
            <Card.Body className="p-4">
              <Encabezado titulo="Formulario de Contacto"></Encabezado>
              <AlertaResultado error={errorApi} exito={enviado && "Mensaje enviado. Te responderemos a la brevedad."} />
              <Form onSubmit={enviar} onBlur={validarAlSalir} noValidate>
                <CampoNombreYApellido datos={datos} errores={errores} onChange={actualizarCampo} />
                <CampoEmail datos={datos} errores={errores} onChange={actualizarCampo} />
                <CampoMensaje datos={datos} errores={errores} onChange={actualizarCampo} />
                <Button type="submit" className="w-100" disabled={enviando}>
                  {enviando ? "Enviando..." : "Enviar mensaje"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Contacto;
