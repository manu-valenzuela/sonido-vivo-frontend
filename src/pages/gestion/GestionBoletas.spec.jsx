import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GestionBoletas from "./GestionBoletas";
import { listarBoletas } from "../../services/boletaService";

vi.mock("../../services/boletaService", () => ({ listarBoletas: vi.fn() }));

const boleta = (folio, ventaId, estado) => ({
  folio, ventaId, estado, fechaEmision: "2026-12-17T10:00:00", compradorNombreCompleto: "Camila Rojas",
  compradorEmail: "camila@duoc.cl", metodoPago: "Pago simulado", montoNeto: 6714, iva: 1276, montoTotal: 7990,
  detalles: [{ id: 1, nombreProducto: "Afinador", precioUnitario: 7990, cantidad: 1, subtotal: 7990 }],
});

beforeEach(() => listarBoletas.mockResolvedValue([boleta(10001, 3, "EMITIDA"), boleta(10000, 2, "ANULADA")]));

describe("GestionBoletas", () => {
  test("lista las boletas y las filtra por estado", async () => {
    const usuario = userEvent.setup();
    render(<GestionBoletas />);
    expect(await screen.findByText("10001")).toBeInTheDocument();
    expect(screen.getByText("10000")).toBeInTheDocument();

    await usuario.selectOptions(screen.getByLabelText("Estado"), "ANULADA");

    expect(screen.queryByText("10001")).not.toBeInTheDocument();
    expect(screen.getByText("10000")).toBeInTheDocument();
  });

  test("muestra el detalle de una boleta con su desglose", async () => {
    const usuario = userEvent.setup();
    render(<GestionBoletas />);

    await usuario.click(within((await screen.findByText("10001")).closest("tr")).getByRole("button", { name: "Ver" }));

    expect(within(screen.getByRole("dialog")).getByText("Boleta N° 10001", { selector: "span" })).toBeInTheDocument();
    expect(within(screen.getByRole("dialog")).getByText("IVA (19%)")).toBeInTheDocument();
  });
});
