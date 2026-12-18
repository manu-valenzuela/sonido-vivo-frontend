import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import PagoExitoso from "./PagoExitoso";
import { obtenerBoletaPorVenta } from "../../services/boletaService";
import { formatearPrecio } from "../../utils/precio";

vi.mock("../../services/boletaService", () => ({ obtenerBoletaPorVenta: vi.fn() }));

function renderizar() {
  render(
    <MemoryRouter initialEntries={["/pago-exitoso/2"]}>
      <Routes>
        <Route path="/pago-exitoso/:ventaId" element={<PagoExitoso />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("PagoExitoso", () => {
  test("muestra la boleta emitida para la venta, con neto, IVA y total", async () => {
    obtenerBoletaPorVenta.mockResolvedValue({
      folio: 10000, estado: "EMITIDA", fechaEmision: "2026-12-17T10:00:00", compradorNombreCompleto: "Camila Rojas",
      compradorEmail: "camila@duoc.cl", metodoPago: "Pago simulado", montoNeto: 6714, iva: 1276, montoTotal: 7990,
      detalles: [{ id: 1, nombreProducto: "Afinador", precioUnitario: 7990, cantidad: 1, subtotal: 7990 }],
    });
    renderizar();

    expect(await screen.findByText("Boleta N° 10000")).toBeInTheDocument();
    expect(obtenerBoletaPorVenta).toHaveBeenCalledWith("2");
    expect(screen.getByText("Tu compra #2 fue procesada con éxito. Este es tu comprobante:")).toBeInTheDocument();
    expect(screen.getByText(formatearPrecio(6714))).toBeInTheDocument();
    expect(screen.getByText(formatearPrecio(1276))).toBeInTheDocument();
  });

  test("si la boleta no se puede obtener, muestra el error", async () => {
    obtenerBoletaPorVenta.mockRejectedValue(new Error("Boleta no encontrada"));
    renderizar();
    expect(await screen.findByText("Boleta no encontrada")).toBeInTheDocument();
  });
});
