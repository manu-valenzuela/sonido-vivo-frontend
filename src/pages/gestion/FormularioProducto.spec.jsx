import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import FormularioProducto from "./FormularioProducto";
import { actualizarProducto, crearProducto, obtenerProducto } from "../../services/productoService";

vi.mock("../../services/productoService", () => ({ obtenerProducto: vi.fn(), crearProducto: vi.fn(), actualizarProducto: vi.fn() }));
vi.mock("../../services/categoriaService", () => ({ listarCategorias: vi.fn().mockResolvedValue([{ id: 9, nombre: "Accesorios" }]) }));
vi.mock("../../services/marcaService", () => ({ listarMarcas: vi.fn().mockResolvedValue([{ id: 1, nombre: "Admira" }]) }));

function renderizar(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/admin/productos/nuevo" element={<FormularioProducto base="/admin" />} />
        <Route path="/admin/productos/:id/editar" element={<FormularioProducto base="/admin" />} />
        <Route path="/admin/productos" element={<p>Lista de productos</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => vi.clearAllMocks());

describe("FormularioProducto", () => {
  test("crea un producto con el ID en mayúsculas y los números convertidos", async () => {
    const usuario = userEvent.setup();
    crearProducto.mockResolvedValue({ id: "AC035" });
    renderizar("/admin/productos/nuevo");

    await usuario.type(screen.getByLabelText("ID"), "ac035");
    await usuario.type(screen.getByLabelText("Nombre"), "Afinador de pinza");
    await screen.findByRole("option", { name: "Accesorios" });
    await usuario.selectOptions(screen.getByLabelText("Categoría"), "9");
    await screen.findByRole("option", { name: "Admira" });
    await usuario.selectOptions(screen.getByLabelText("Marca"), "1");
    await usuario.type(screen.getByLabelText("Precio"), "9990");
    await usuario.type(screen.getByLabelText("Stock"), "10");
    await usuario.click(screen.getByLabelText("Producto en oferta"));
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(crearProducto).toHaveBeenCalledWith({
      id: "AC035", nombre: "Afinador de pinza", categoriaId: 9, marcaId: 1, precio: 9990, stock: 10,
      descripcion: null, imagen: null, enOferta: true,
    });
    expect(await screen.findByText("Lista de productos")).toBeInTheDocument();
  });

  test("no guarda un producto sin datos obligatorios o con precio negativo", async () => {
    const usuario = userEvent.setup();
    renderizar("/admin/productos/nuevo");

    await usuario.type(screen.getByLabelText("Precio"), "-5");
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(screen.getByText("El ID es obligatorio")).toBeInTheDocument();
    expect(screen.getByText("La categoría es obligatoria")).toBeInTheDocument();
    expect(screen.getByText("El precio debe ser un número entero mayor o igual a 0")).toBeInTheDocument();
    expect(crearProducto).not.toHaveBeenCalled();
  });

  test("al editar carga el producto, no permite cambiar el ID y guarda los cambios", async () => {
    const usuario = userEvent.setup();
    obtenerProducto.mockResolvedValue({
      id: "AC035", nombre: "Afinador de pinza", categoriaId: 9, marcaId: 1, precio: 9990, stock: 10,
      descripcion: null, imagen: "https://img/afinador.jpg", enOferta: false,
    });
    actualizarProducto.mockResolvedValue({});
    renderizar("/admin/productos/AC035/editar");

    await waitFor(() => expect(screen.getByLabelText("Nombre")).toHaveValue("Afinador de pinza"));
    expect(screen.queryByLabelText("ID")).not.toBeInTheDocument();
    expect(screen.getByAltText("Vista previa")).toBeInTheDocument();

    await usuario.clear(screen.getByLabelText("Precio"));
    await usuario.type(screen.getByLabelText("Precio"), "7990");
    await screen.findByRole("option", { name: "Admira" });
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(actualizarProducto).toHaveBeenCalledWith("AC035", expect.objectContaining({ precio: 7990, imagen: "https://img/afinador.jpg" }));
  });

  test("si el producto a editar no existe, muestra el error", async () => {
    obtenerProducto.mockRejectedValue(new Error("Producto no encontrado con ID: ZZ999"));
    renderizar("/admin/productos/ZZ999/editar");
    expect(await screen.findByText("Producto no encontrado con ID: ZZ999")).toBeInTheDocument();
  });

  test("si el backend rechaza el producto, muestra su mensaje", async () => {
    const usuario = userEvent.setup();
    obtenerProducto.mockResolvedValue({ id: "AC035", nombre: "Afinador", categoriaId: 9, marcaId: 1, precio: 9990, stock: 10, enOferta: false });
    actualizarProducto.mockRejectedValue(new Error("No tienes permisos para realizar esta operación"));
    renderizar("/admin/productos/AC035/editar");

    await waitFor(() => expect(screen.getByLabelText("Nombre")).toHaveValue("Afinador"));
    await screen.findByRole("option", { name: "Admira" });
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("No tienes permisos para realizar esta operación")).toBeInTheDocument();
  });

  test("valida el precio al salir del campo y quita la alerta al corregirlo", async () => {
    const usuario = userEvent.setup();
    renderizar("/admin/productos/nuevo");

    await usuario.type(screen.getByLabelText("Precio"), "-5");
    await usuario.tab();
    expect(screen.getByText("El precio debe ser un número entero mayor o igual a 0")).toBeInTheDocument();
    expect(screen.queryByText("El ID es obligatorio")).not.toBeInTheDocument();

    await usuario.clear(screen.getByLabelText("Precio"));
    await usuario.type(screen.getByLabelText("Precio"), "9990");
    expect(screen.queryByText("El precio debe ser un número entero mayor o igual a 0")).not.toBeInTheDocument();
  });
});
