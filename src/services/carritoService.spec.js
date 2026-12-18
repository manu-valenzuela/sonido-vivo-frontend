import { actualizarCantidad, agregarItem, eliminarItem, obtenerCarrito, vaciarCarrito } from "./carritoService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_VENTAS_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("carritoService", () => {
  test("consulta el carrito", async () => {
    await obtenerCarrito();
    expect(solicitar).toHaveBeenCalledWith(URL, "/carrito");
  });

  test("agrega un producto con su cantidad", async () => {
    await agregarItem("GE006", 2);
    expect(solicitar).toHaveBeenCalledWith(URL, "/carrito/items", { method: "POST", body: { productoId: "GE006", cantidad: 2 } });
  });

  test("agrega una unidad si no se indica la cantidad", async () => {
    await agregarItem("GE006");
    expect(solicitar).toHaveBeenCalledWith(URL, "/carrito/items", { method: "POST", body: { productoId: "GE006", cantidad: 1 } });
  });

  test("cambia la cantidad de un producto", async () => {
    await actualizarCantidad("GE006", 3);
    expect(solicitar).toHaveBeenCalledWith(URL, "/carrito/items/GE006", { method: "PUT", body: { cantidad: 3 } });
  });

  test("quita un producto", async () => {
    await eliminarItem("GE006");
    expect(solicitar).toHaveBeenCalledWith(URL, "/carrito/items/GE006", { method: "DELETE" });
  });

  test("vacía el carrito", async () => {
    await vaciarCarrito();
    expect(solicitar).toHaveBeenCalledWith(URL, "/carrito", { method: "DELETE" });
  });
});
