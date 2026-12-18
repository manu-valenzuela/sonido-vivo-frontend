import { useEffect, useRef } from "react";
import { Alert } from "react-bootstrap";

// Muestra el resultado de una acción (error, éxito) o un aviso. Si el mensaje queda fuera de la vista,
// desplaza la página hasta él para que el usuario lo vea aunque esté al final de un formulario.
function AlertaResultado({ error, exito, aviso, onCerrar }) {
  const referencia = useRef(null);
  const mensaje = error || exito || aviso;
  const variante = error ? "danger" : exito ? "success" : "info";

  useEffect(() => {
    // "nearest" no mueve la página si la alerta ya está a la vista
    if (mensaje) referencia.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [mensaje]);

  if (!mensaje) return null;
  return (
    <Alert ref={referencia} variant={variante} dismissible={Boolean(onCerrar)} onClose={onCerrar}>
      {mensaje}
    </Alert>
  );
}

export default AlertaResultado;
