import EstadoBadge from "./EstadoBadge";
import { ESTADOS_VENTA } from "../../utils/estados";

function EstadoVentaBadge({ estado }) {
  return <EstadoBadge estado={estado} catalogo={ESTADOS_VENTA} />;
}

export default EstadoVentaBadge;
