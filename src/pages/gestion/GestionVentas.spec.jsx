import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GestionVentas from "./GestionVentas";
import { anularVenta, cambiarEstadoVenta, listarVentas } from "../../services/ventaService";

vi.mock("../../services/ventaService", () => ({
  listarVentas: vi.fn(),
  cambiarEstadoVenta: vi.fn(),
  anularVenta: vi.fn(),
}));

const detalles = [{ id: 1, nombreProducto: "Afinador", precioUnitario: 7990, cantidad: 1, subtotal: 7990 }];
const venta = (id, estado, tipoDespacho = "DOMICILIO") => ({
  id, estado, tipoDespacho, total: 7990, fecha: "2026-12-17T10:00:00", lugarDespacho: "Av. Siempre Viva 742",
  compradorNombre: "Camila", compradorApellidos: "Rojas", compradorEmail: "camila@duoc.cl", detalles,
});

function fila(id) {
  return screen.getByRole("cell", { name: String(id) }).closest("tr");
}

beforeEach(() => {
  vi.clearAllMocks();
  listarVentas.mockResolvedValue([venta(3, "PAGADA"), venta(2, "EN_PREPARACION", "RETIRO_TIENDA"), venta(1, "RECHAZADA")]);
});

describe("GestionVentas", () => {
  test("ofrece avanzar cada venta solo al estado siguiente de su flujo", async () => {
    render(<GestionVentas />);
    await screen.findByRole("cell", { name: "3" });

    expect(within(fila(3)).getByRole("button", { name: "Avanzar a: En preparación" })).toBeInTheDocument();
    // El retiro en tienda pasa de En preparación directo a Entregada
    expect(within(fila(2)).getByRole("button", { name: "Avanzar a: Entregada" })).toBeInTheDocument();
    // Una venta rechazada no avanza
    expect(within(fila(1)).queryByRole("button", { name: /Avanzar/ })).not.toBeInTheDocument();
  });

  test("avanzar una venta llama al backend, informa el resultado y recarga la lista", async () => {
    const usuario = userEvent.setup();
    cambiarEstadoVenta.mockResolvedValue({});
    render(<GestionVentas />);

    await usuario.click(await screen.findByRole("button", { name: "Avanzar a: En preparación" }));

    expect(cambiarEstadoVenta).toHaveBeenCalledWith(3, "EN_PREPARACION");
    expect(await screen.findByText('La venta #3 pasó a "En preparación".')).toBeInTheDocument();
    expect(listarVentas).toHaveBeenCalledTimes(2);
  });

  test("si el backend rechaza el cambio de estado, muestra su mensaje", async () => {
    const usuario = userEvent.setup();
    cambiarEstadoVenta.mockRejectedValue(new Error("No se puede cambiar el estado de una venta anulada"));
    render(<GestionVentas />);

    await usuario.click(await screen.findByRole("button", { name: "Avanzar a: En preparación" }));

    expect(await screen.findByText("No se puede cambiar el estado de una venta anulada")).toBeInTheDocument();
  });

  test("el trabajador no ve el botón Anular", async () => {
    render(<GestionVentas />);
    await screen.findByRole("cell", { name: "3" });
    expect(screen.queryByRole("button", { name: "Anular" })).not.toBeInTheDocument();
  });

  test("el administrador anula con confirmación; las ventas rechazadas no se pueden anular", async () => {
    const usuario = userEvent.setup();
    anularVenta.mockResolvedValue({});
    render(<GestionVentas esAdmin />);
    await screen.findByRole("cell", { name: "3" });

    expect(within(fila(1)).queryByRole("button", { name: "Anular" })).not.toBeInTheDocument();

    await usuario.click(within(fila(3)).getByRole("button", { name: "Anular" }));
    expect(anularVenta).not.toHaveBeenCalled();
    await usuario.click(await screen.findByRole("button", { name: "Anular venta" }));

    expect(anularVenta).toHaveBeenCalledWith(3);
    expect(await screen.findByText("La venta #3 fue anulada: se repuso el stock y se anuló su boleta.")).toBeInTheDocument();
  });

  test("filtra por estado y muestra el detalle de una venta", async () => {
    const usuario = userEvent.setup();
    render(<GestionVentas />);
    await screen.findByRole("cell", { name: "3" });

    await usuario.selectOptions(screen.getByLabelText("Estado"), "PAGADA");
    expect(listarVentas).toHaveBeenLastCalledWith("PAGADA");

    await screen.findByRole("cell", { name: "3" });
    await usuario.click(within(fila(3)).getByRole("button", { name: "Ver" }));
    expect(await screen.findByText("Venta #3")).toBeInTheDocument();
  });
});
