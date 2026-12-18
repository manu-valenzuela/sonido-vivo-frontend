import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GestionCategoriasMarcas from "./GestionCategoriasMarcas";
import { actualizarCategoria, crearCategoria, eliminarCategoria, listarCategorias } from "../../services/categoriaService";
import { crearMarca, listarMarcas } from "../../services/marcaService";

vi.mock("../../services/categoriaService", () => ({
  listarCategorias: vi.fn(), crearCategoria: vi.fn(), actualizarCategoria: vi.fn(), eliminarCategoria: vi.fn(),
}));
vi.mock("../../services/marcaService", () => ({
  listarMarcas: vi.fn(), crearMarca: vi.fn(), actualizarMarca: vi.fn(), eliminarMarca: vi.fn(),
}));

const tarjeta = (titulo) => screen.getByText(new RegExp(`^${titulo} \\(`)).closest(".card");

beforeEach(() => {
  vi.clearAllMocks();
  listarCategorias.mockResolvedValue([{ id: 9, nombre: "Accesorios" }]);
  listarMarcas.mockResolvedValue([{ id: 1, nombre: "Admira" }]);
});

describe("GestionCategoriasMarcas", () => {
  test("muestra las categorías y las marcas en listas separadas", async () => {
    render(<GestionCategoriasMarcas />);
    expect(await screen.findByText("Accesorios")).toBeInTheDocument();
    expect(await screen.findByText("Admira")).toBeInTheDocument();
    expect(screen.getByText("Categorías (1)")).toBeInTheDocument();
  });

  test("agrega una categoría con el nombre sin espacios sobrantes; vacío no se puede agregar", async () => {
    const usuario = userEvent.setup();
    crearCategoria.mockResolvedValue({ id: 11 });
    render(<GestionCategoriasMarcas />);
    await screen.findByText("Accesorios");
    const categorias = within(tarjeta("Categorías"));

    expect(categorias.getByRole("button", { name: "Agregar" })).toBeDisabled();
    await usuario.type(screen.getByLabelText("Nuevo elemento de Categorías"), "  Ukeleles ");
    await usuario.click(categorias.getByRole("button", { name: "Agregar" }));

    expect(crearCategoria).toHaveBeenCalledWith({ nombre: "Ukeleles" });
    expect(await screen.findByText('"Ukeleles" agregado.')).toBeInTheDocument();
  });

  test("renombra una categoría", async () => {
    const usuario = userEvent.setup();
    actualizarCategoria.mockResolvedValue({});
    render(<GestionCategoriasMarcas />);
    await screen.findByText("Accesorios");

    await usuario.click(within(tarjeta("Categorías")).getByRole("button", { name: "Renombrar" }));
    const campo = screen.getByLabelText("Nuevo nombre");
    await usuario.clear(campo);
    await usuario.type(campo, "Accesorios y repuestos");
    await usuario.click(within(tarjeta("Categorías")).getByRole("button", { name: "Guardar" }));

    expect(actualizarCategoria).toHaveBeenCalledWith(9, { nombre: "Accesorios y repuestos" });
    expect(await screen.findByText("Nombre actualizado.")).toBeInTheDocument();
  });

  test("no se puede eliminar una categoría con productos: se muestra el motivo del backend", async () => {
    const usuario = userEvent.setup();
    eliminarCategoria.mockRejectedValue(new Error("No se puede eliminar la categoría porque tiene productos asociados"));
    render(<GestionCategoriasMarcas />);
    await screen.findByText("Accesorios");

    await usuario.click(within(tarjeta("Categorías")).getByRole("button", { name: "Eliminar" }));
    await usuario.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" }));

    expect(eliminarCategoria).toHaveBeenCalledWith(9);
    expect(await screen.findByText("No se puede eliminar la categoría porque tiene productos asociados")).toBeInTheDocument();
  });

  test("cancelar el renombre deja el nombre como estaba; agregar una marca usa su propio servicio", async () => {
    const usuario = userEvent.setup();
    crearMarca.mockResolvedValue({ id: 87 });
    render(<GestionCategoriasMarcas />);
    await screen.findByText("Admira");

    await usuario.click(within(tarjeta("Marcas")).getByRole("button", { name: "Renombrar" }));
    await usuario.click(within(tarjeta("Marcas")).getByRole("button", { name: "Cancelar" }));
    expect(screen.getByText("Admira")).toBeInTheDocument();

    await usuario.type(screen.getByLabelText("Nuevo elemento de Marcas"), "Ibanez");
    await usuario.click(within(tarjeta("Marcas")).getByRole("button", { name: "Agregar" }));
    expect(crearMarca).toHaveBeenCalledWith({ nombre: "Ibanez" });
  });
});
