import { render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ResumenGestion from "./ResumenGestion";
import { listarVentas } from "../../services/ventaService";
import { listarMensajes } from "../../services/contactoService";
import { listarProductos } from "../../services/productoService";

vi.mock("../../services/ventaService", () => ({ listarVentas: vi.fn() }));
vi.mock("../../services/contactoService", () => ({ listarMensajes: vi.fn() }));
vi.mock("../../services/productoService", () => ({ listarProductos: vi.fn() }));

const tarjeta = (titulo) => within(screen.getByText(titulo).closest("a"));

function renderizar() {
  render(
    <MemoryRouter>
      <ResumenGestion base="/trabajador" />
    </MemoryRouter>
  );
}

describe("ResumenGestion", () => {
  test("cuenta las ventas por preparar, los mensajes pendientes y los productos con stock crítico", async () => {
    listarVentas.mockResolvedValue([{ id: 1 }, { id: 2 }]);
    listarMensajes.mockResolvedValue([{ id: 4 }]);
    listarProductos.mockResolvedValue([{ stock: 0 }, { stock: 3 }, { stock: 4 }, { stock: 35 }]);
    renderizar();

    await waitFor(() => expect(tarjeta("Ventas por preparar").getByText("2")).toBeInTheDocument());
    expect(tarjeta("Mensajes pendientes").getByText("1")).toBeInTheDocument();
    // Stock crítico: 3 unidades o menos (0 y 3)
    expect(tarjeta("Productos con stock crítico").getByText("2")).toBeInTheDocument();
    expect(listarVentas).toHaveBeenCalledWith("PAGADA");
    expect(listarMensajes).toHaveBeenCalledWith("PENDIENTE");
    expect(screen.getByText("Productos con stock crítico").closest("a")).toHaveAttribute("href", "/trabajador/inventario");
  });

  test("si un indicador no se puede cargar, lo marca sin afectar a los demás", async () => {
    listarVentas.mockRejectedValue(new Error("servicio-ventas no responde"));
    listarMensajes.mockResolvedValue([]);
    listarProductos.mockResolvedValue([]);
    renderizar();

    expect(await screen.findByText("servicio-ventas no responde")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
  });
});
