import { listarProductos, actualizarInventario, actualizarProducto, crearProducto, eliminarProducto, obtenerProducto } from "./productoService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_PRODUCTOS_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("productoService", () => {
  test("lista el catálogo sin filtros", async () => {
    await listarProductos();
    expect(solicitar).toHaveBeenCalledWith(URL, "/productos");
  });

  test("envía solo los filtros con valor, combinados en la consulta", async () => {
    await listarProductos({ categoriaId: 2, marcaId: "", enOferta: false, busqueda: "fender" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/productos?categoriaId=2&busqueda=fender");
  });

  test("consulta un producto por id", async () => {
    await obtenerProducto("GE009");
    expect(solicitar).toHaveBeenCalledWith(URL, "/productos/GE009");
  });

  test("fija el stock con PATCH /inventario", async () => {
    await actualizarInventario("AC035", 5);
    expect(solicitar).toHaveBeenCalledWith(URL, "/productos/AC035/inventario", { method: "PATCH", body: { stock: 5 } });
  });

  test("crea un producto", async () => {
    await crearProducto({ id: "AC035" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/productos", { method: "POST", body: { id: "AC035" } });
  });

  test("actualiza un producto", async () => {
    await actualizarProducto("AC035", { precio: 7990 });
    expect(solicitar).toHaveBeenCalledWith(URL, "/productos/AC035", { method: "PUT", body: { precio: 7990 } });
  });

  test("elimina un producto", async () => {
    await eliminarProducto("AC035");
    expect(solicitar).toHaveBeenCalledWith(URL, "/productos/AC035", { method: "DELETE" });
  });
});
