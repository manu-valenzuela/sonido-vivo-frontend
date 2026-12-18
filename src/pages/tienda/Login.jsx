import { useState } from "react";
import { Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import CampoEmail from "../../components/comunes/form/CampoEmail";
import CampoContrasena from "../../components/comunes/form/CampoContrasena";
import { validarLogin } from "../../utils/validaciones/validarLogin";
import { rutaInicioPorRol } from "../../utils/roles";
import Encabezado from "../../components/tienda/Encabezado";
import AlertaResultado from "../../components/comunes/AlertaResultado";
import useFormulario from "../../hooks/useFormulario";

const inicial = { email: "", contrasena: "" };

function Login({ onIniciarSesion }) {
  const { datos, errores, actualizarCampo, validarAlSalir, validarTodo } = useFormulario(inicial, validarLogin);
  const [errorApi, setErrorApi] = useState("");
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();
  const ubicacion = useLocation();

  async function enviar(evento) {
    evento.preventDefault();
    if (!validarTodo()) return;

    setEnviando(true);
    setErrorApi("");
    try {
      const usuario = await onIniciarSesion({ email: datos.email.trim(), contrasena: datos.contrasena });
      navigate(ubicacion.state?.desde ?? rutaInicioPorRol(usuario.rol), { replace: true });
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
              <Encabezado titulo="Iniciar Sesión"></Encabezado>
              {/* El aviso explica por qué se pidió iniciar sesión (carrito, página protegida) */}
              <AlertaResultado error={errorApi} aviso={ubicacion.state?.mensaje} />
              <Form onSubmit={enviar} onBlur={validarAlSalir} noValidate>
                <CampoEmail datos={datos} errores={errores} onChange={actualizarCampo} />
                <CampoContrasena datos={datos} errores={errores} onChange={actualizarCampo} />
                <Button type="submit" className="w-100" disabled={enviando}>
                  {enviando ? "Ingresando..." : "Ingresar"}
                </Button>
              </Form>
              <p className="text-center mt-3 mb-0 small">
                ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Login;
