import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GestionInventario from "./GestionInventario";
import { actualizarInventario, listarProductos } from "../../services/productoService";

vi.mock("../../services/productoService", () => ({ listarProductos: vi.fn(), actualizarInventario: vi.fn() }));
vi.mock("../../services/categoriaService", () => ({ listarCategorias: vi.fn().mockResolvedValue([]) }));
vi.mock("../../services/marcaService", () => ({ listarMarcas: vi.fn().mockResolvedValue([]) }));

const productos = [
  { id: "AC030", nombre: "Cable de parcheo", precio: 12990, stock: 0 },
  { id: "AC033", nombre: "Soporte de teclado", precio: 49990, stock: 2 },
  { id: "AC034", nombre: "Kit de limpieza", precio: 24990, stock: 35 },
];
const fila = (nombre) => screen.getByText(nombre).closest("tr");

beforeEach(() => {
  vi.clearAllMocks();
  listarProductos.mockResolvedValue(productos);
});

describe("GestionInventario", () => {
  test("marca los productos sin stock y los de stock crítico (3 o menos)", async () => {
    render(<GestionInventario />);
    await screen.findByText("Cable de parcheo");

    expect(within(fila("Cable de parcheo")).getByText("Sin stock")).toBeInTheDocument();
    expect(within(fila("Soporte de teclado")).getByText("Crítico")).toBeInTheDocument();
    expect(within(fila("Kit de limpieza")).queryByText(/Sin stock|Crítico/)).not.toBeInTheDocument();
  });

  test("guardar solo se habilita si el stock cambió y es un entero válido", async () => {
    const usuario = userEvent.setup();
    render(<GestionInventario />);
    await screen.findByText("Kit de limpieza");
    const campo = screen.getByLabelText("Stock de Kit de limpieza");
    const guardar = within(fila("Kit de limpieza")).getByRole("button", { name: "Guardar" });

    expect(guardar).toBeDisabled();
    await usuario.clear(campo);
    await usuario.type(campo, "-1");
    expect(guardar).toBeDisabled();
  });

  test("ajusta el stock en el backend y confirma el cambio", async () => {
    const usuario = userEvent.setup();
    actualizarInventario.mockResolvedValue({});
    render(<GestionInventario />);
    await screen.findByText("Kit de limpieza");

    const campo = screen.getByLabelText("Stock de Kit de limpieza");
    await usuario.clear(campo);
    await usuario.type(campo, "40");
    await usuario.click(within(fila("Kit de limpieza")).getByRole("button", { name: "Guardar" }));

    expect(actualizarInventario).toHaveBeenCalledWith("AC034", 40);
    expect(await screen.findByText('Stock de "Kit de limpieza" actualizado a 40.')).toBeInTheDocument();
  });
});
