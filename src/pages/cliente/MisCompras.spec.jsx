import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MisCompras from "./MisCompras";
import { listarMisCompras } from "../../services/ventaService";
import { obtenerBoletaPorVenta } from "../../services/boletaService";

vi.mock("../../services/ventaService", () => ({ listarMisCompras: vi.fn() }));
vi.mock("../../services/boletaService", () => ({ obtenerBoletaPorVenta: vi.fn() }));

const detalle = [{ id: 1, nombreProducto: "Afinador", precioUnitario: 7990, cantidad: 1, subtotal: 7990 }];

describe("MisCompras", () => {
  test("muestra cada compra con su estado; las rechazadas no tienen boleta", async () => {
    const usuario = userEvent.setup();
    listarMisCompras.mockResolvedValue([
      { id: 2, estado: "PAGADA", total: 7990, fecha: "2026-12-17T10:00:00", tipoDespacho: "DOMICILIO", lugarDespacho: "Av. Siempre Viva 742", detalles: detalle },
      { id: 1, estado: "RECHAZADA", total: 7990, fecha: "2026-12-17T09:00:00", tipoDespacho: "DOMICILIO", lugarDespacho: "Av. Siempre Viva 742", detalles: detalle },
    ]);
    render(<MisCompras />);

    expect(await screen.findByText("Pagada")).toBeInTheDocument();
    expect(screen.getByText("Rechazada")).toBeInTheDocument();

    await usuario.click(screen.getByText("Compra #1"));
    expect(screen.getAllByRole("button", { name: "Ver boleta" })).toHaveLength(1);
  });

  test("abre la boleta de una compra pagada", async () => {
    const usuario = userEvent.setup();
    listarMisCompras.mockResolvedValue([
      { id: 2, estado: "PAGADA", total: 7990, fecha: "2026-12-17T10:00:00", tipoDespacho: "RETIRO_TIENDA", lugarDespacho: "Tienda", detalles: detalle },
    ]);
    obtenerBoletaPorVenta.mockResolvedValue({
      folio: 10000, estado: "EMITIDA", fechaEmision: "2026-12-17T10:00:00", compradorNombreCompleto: "Camila Rojas",
      compradorEmail: "camila@duoc.cl", metodoPago: "Pago simulado", montoNeto: 6714, iva: 1276, montoTotal: 7990, detalles: detalle,
    });
    render(<MisCompras />);

    await usuario.click(await screen.findByText("Compra #2"));
    await usuario.click(screen.getByRole("button", { name: "Ver boleta" }));

    expect(await screen.findByText("Boleta N° 10000")).toBeInTheDocument();
    expect(obtenerBoletaPorVenta).toHaveBeenCalledWith(2);
  });

  test("avisa cuando el cliente aún no tiene compras", async () => {
    listarMisCompras.mockResolvedValue([]);
    render(<MisCompras />);
    expect(await screen.findByText("Aún no has realizado compras.")).toBeInTheDocument();
  });
});
