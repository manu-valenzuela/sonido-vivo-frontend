import { useState } from "react";
import { Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import CampoNombreYApellido from "../../components/comunes/form/CampoNombreYApellido";
import CampoRun from "../../components/comunes/form/CampoRun";
import CampoRegionYComuna from "../../components/comunes/form/CampoRegionYComuna";
import CampoDireccion from "../../components/comunes/form/CampoDireccion";
import CampoEmail from "../../components/comunes/form/CampoEmail";
import CampoContrasena from "../../components/comunes/form/CampoContrasena";
import { validarRegistro } from "../../utils/validaciones/validarRegistro";
import { registrarCliente } from "../../services/usuarioService";
import Encabezado from "../../components/tienda/Encabezado";
import AlertaResultado from "../../components/comunes/AlertaResultado";
import useFormulario from "../../hooks/useFormulario";

const inicial = {
  nombre: "",
  apellidos: "",
  run: "",
  regionId: "",
  comunaId: "",
  direccion: "",
  email: "",
  contrasena: "",
};

function Registro() {
  const { datos, errores, actualizarCampo, validarAlSalir, validarTodo, reiniciar } = useFormulario(
    inicial,
    validarRegistro
  );
  const [errorApi, setErrorApi] = useState("");
  const [registrado, setRegistrado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    if (!validarTodo()) return;

    setEnviando(true);
    setErrorApi("");
    try {
      await registrarCliente({
        ...datos,
        run: datos.run.trim().toUpperCase(),
        email: datos.email.trim(),
        regionId: Number(datos.regionId),
        comunaId: Number(datos.comunaId),
      });
      setRegistrado(true);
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
              <Encabezado titulo="Registro de Usuario"></Encabezado>
              <AlertaResultado
                error={errorApi}
                exito={registrado && <>Cuenta creada correctamente. Ya puedes <Link to="/login">iniciar sesión</Link>.</>}
              />
              <Form onSubmit={enviar} onBlur={validarAlSalir} noValidate>
                <CampoNombreYApellido datos={datos} errores={errores} onChange={actualizarCampo} />
                <CampoRun datos={datos} errores={errores} onChange={actualizarCampo} />
                <CampoRegionYComuna datos={datos} errores={errores} onChange={actualizarCampo} />
                <CampoDireccion datos={datos} errores={errores} onChange={actualizarCampo} />
                <CampoEmail datos={datos} errores={errores} onChange={actualizarCampo} />
                <CampoContrasena datos={datos} errores={errores} onChange={actualizarCampo} />
                <Button type="submit" className="w-100" disabled={enviando}>
                  {enviando ? "Registrando..." : "Registrarme"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Registro;
