import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import GestionProductos from "./GestionProductos";
import { eliminarProducto, listarProductos } from "../../services/productoService";

vi.mock("../../services/productoService", () => ({ listarProductos: vi.fn(), eliminarProducto: vi.fn() }));
vi.mock("../../services/categoriaService", () => ({ listarCategorias: vi.fn().mockResolvedValue([]) }));
vi.mock("../../services/marcaService", () => ({ listarMarcas: vi.fn().mockResolvedValue([]) }));

const productos = [
  { id: "GE009", nombre: "Fender American Professional II", categoriaNombre: "Guitarras Eléctricas", marcaNombre: "Fender", precio: 1899990, stock: 9, enOferta: true },
  { id: "AC035", nombre: "Afinador de pinza", categoriaNombre: "Accesorios", marcaNombre: "Admira", precio: 9990, stock: 10, enOferta: false },
];

function renderizar() {
  render(
    <MemoryRouter>
      <GestionProductos base="/admin" />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  listarProductos.mockResolvedValue(productos);
});

describe("GestionProductos", () => {
  test("lista los productos con enlaces para crear y editar", async () => {
    renderizar();
    expect(await screen.findByText("Fender American Professional II")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Nuevo producto/ })).toHaveAttribute("href", "/admin/productos/nuevo");
    const fila = screen.getByText("AC035").closest("tr");
    expect(within(fila).getByRole("button", { name: "Editar" })).toHaveAttribute("href", "/admin/productos/AC035/editar");
  });

  test("eliminar un producto pide confirmación, lo elimina y recarga la lista", async () => {
    const usuario = userEvent.setup();
    eliminarProducto.mockResolvedValue(null);
    renderizar();
    await screen.findByText("AC035");

    await usuario.click(within(screen.getByText("AC035").closest("tr")).getByRole("button", { name: "Eliminar" }));
    expect(screen.getByText('¿Eliminar "Afinador de pinza" del catálogo? Esta acción no se puede deshacer.')).toBeInTheDocument();
    await usuario.click(screen.getAllByRole("button", { name: "Eliminar" }).at(-1));

    expect(eliminarProducto).toHaveBeenCalledWith("AC035");
    expect(await screen.findByText('Producto "Afinador de pinza" eliminado.')).toBeInTheDocument();
    expect(listarProductos).toHaveBeenCalledTimes(2);
  });

  test("si el backend no permite eliminar, muestra el motivo", async () => {
    const usuario = userEvent.setup();
    eliminarProducto.mockRejectedValue(new Error("El producto tiene ventas asociadas"));
    renderizar();
    await screen.findByText("AC035");

    await usuario.click(within(screen.getByText("AC035").closest("tr")).getByRole("button", { name: "Eliminar" }));
    await usuario.click(screen.getAllByRole("button", { name: "Eliminar" }).at(-1));

    expect(await screen.findByText("El producto tiene ventas asociadas")).toBeInTheDocument();
  });
});
