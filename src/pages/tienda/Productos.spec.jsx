import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Productos from "./Productos";
import { listarProductos } from "../../services/productoService";

// Se simulan los servicios para no depender de que el backend esté corriendo
vi.mock("../../services/productoService", () => ({ listarProductos: vi.fn() }));
vi.mock("../../services/categoriaService", () => ({
  listarCategorias: vi.fn().mockResolvedValue([
    { id: 1, nombre: "Guitarras Eléctricas" },
    { id: 3, nombre: "Bajos Eléctricos" },
  ]),
}));
vi.mock("../../services/marcaService", () => ({ listarMarcas: vi.fn().mockResolvedValue([]) }));

const guitarra = { id: "GE001", nombre: "Guitarra Eléctrica Squier", categoriaNombre: "Guitarras Eléctricas", precio: 249990, stock: 5 };
const bajo = { id: "BA001", nombre: "Bajo Eléctrico Squier", categoriaNombre: "Bajos Eléctricos", precio: 299990, stock: 3 };

function renderizar(onAgregar = vi.fn()) {
  render(
    <MemoryRouter>
      <Productos onAgregar={onAgregar} />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(listarProductos).mockImplementation(async (filtros = {}) => {
    if (filtros.enOferta) return [];
    if (filtros.categoriaId === "3") return [bajo];
    if (filtros.busqueda === "zzz") return [];
    return [guitarra, bajo];
  });
});

describe("Productos", () => {
  test("cambia los resultados de la grilla al seleccionar una categoría en el filtro", async () => {
    const usuario = userEvent.setup();
    renderizar();

    expect(await screen.findByText("Guitarra Eléctrica Squier")).toBeInTheDocument();
    expect(screen.getByText("Bajo Eléctrico Squier")).toBeInTheDocument();

    await screen.findByRole("option", { name: "Bajos Eléctricos" });
    await usuario.selectOptions(screen.getByLabelText("Categoría"), "Bajos Eléctricos");

    expect(await screen.findByText("1 productos encontrados")).toBeInTheDocument();
    expect(screen.queryByText("Guitarra Eléctrica Squier")).not.toBeInTheDocument();
    expect(listarProductos).toHaveBeenLastCalledWith(expect.objectContaining({ categoriaId: "3" }));
  });

  test("avisa cuando ningún producto coincide con los filtros", async () => {
    const usuario = userEvent.setup();
    renderizar();
    await screen.findByText("Guitarra Eléctrica Squier");

    await usuario.type(screen.getByLabelText("Buscar"), "zzz");

    expect(await screen.findByText("No hay productos que coincidan con los filtros.")).toBeInTheDocument();
  });

  test("muestra el error si el catálogo no se puede cargar", async () => {
    vi.mocked(listarProductos).mockRejectedValue(new Error("servicio-productos no responde"));
    renderizar();
    expect(await screen.findAllByText("servicio-productos no responde")).not.toHaveLength(0);
  });

  test("agregar al carrito envía el producto elegido", async () => {
    const usuario = userEvent.setup();
    const onAgregar = vi.fn().mockResolvedValue({});
    renderizar(onAgregar);

    await screen.findByText("Guitarra Eléctrica Squier");
    await usuario.click(screen.getAllByRole("button", { name: /agregar al carrito/i })[0]);

    expect(onAgregar).toHaveBeenCalledWith(guitarra);
  });
});
