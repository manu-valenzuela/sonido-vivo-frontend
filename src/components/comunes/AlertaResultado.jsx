import { useEffect } from "react";
import { Alert } from "react-bootstrap";

// Muestra el resultado de una acción (error, éxito) o un aviso. Cada mensaje nuevo lleva la página al inicio,
// donde están las alertas, para que el usuario lo vea aunque esté al final de un formulario.
function AlertaResultado({ error, exito, aviso, onCerrar }) {
  const mensaje = error || exito || aviso;
  const variante = error ? "danger" : exito ? "success" : "info";

  useEffect(() => {
    if (mensaje) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [mensaje]);

  if (!mensaje) return null;
  return (
    <Alert variant={variante} dismissible={Boolean(onCerrar)} onClose={onCerrar}>
      {mensaje}
    </Alert>
  );
}

export default AlertaResultado;
