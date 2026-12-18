import { actualizarCategoria, crearCategoria, eliminarCategoria, listarCategorias } from "./categoriaService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_PRODUCTOS_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("categoriaService", () => {
  test("lista las categorías", async () => {
    await listarCategorias();
    expect(solicitar).toHaveBeenCalledWith(URL, "/categorias");
  });

  test("crea una categoría", async () => {
    await crearCategoria({ nombre: "Ukeleles" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/categorias", { method: "POST", body: { nombre: "Ukeleles" } });
  });

  test("renombra una categoría", async () => {
    await actualizarCategoria(11, { nombre: "Ukeleles" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/categorias/11", { method: "PUT", body: { nombre: "Ukeleles" } });
  });

  test("elimina una categoría", async () => {
    await eliminarCategoria(11);
    expect(solicitar).toHaveBeenCalledWith(URL, "/categorias/11", { method: "DELETE" });
  });
});
