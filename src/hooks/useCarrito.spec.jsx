import { act, renderHook, waitFor } from "@testing-library/react";
import useCarrito from "./useCarrito";
import * as carritoService from "../services/carritoService";

vi.mock("../services/carritoService", () => ({
  obtenerCarrito: vi.fn(),
  agregarItem: vi.fn(),
  actualizarCantidad: vi.fn(),
  eliminarItem: vi.fn(),
  vaciarCarrito: vi.fn(),
}));

const CLIENTE = { email: "camila@duoc.cl", rol: "CLIENTE" };
const conItem = (cantidad) => ({
  items: [{ productoId: "GE006", nombreProducto: "Fender Player", precioUnitario: 799990, cantidad, subtotal: 799990 * cantidad }],
  total: 799990 * cantidad,
  totalItems: cantidad,
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useCarrito", () => {
  test("carga el carrito guardado en el servidor para el cliente", async () => {
    carritoService.obtenerCarrito.mockResolvedValue(conItem(1));
    const { result } = renderHook(() => useCarrito(CLIENTE));
    await waitFor(() => expect(result.current.carrito.totalItems).toBe(1));
  });

  test("el personal no tiene carrito ni consulta la API", () => {
    const { result } = renderHook(() => useCarrito({ email: "admin@duoc.cl", rol: "ADMINISTRADOR" }));
    expect(result.current.carrito).toEqual({ items: [], total: 0, totalItems: 0 });
    expect(carritoService.obtenerCarrito).not.toHaveBeenCalled();
  });

  test("sin sesión no permite agregar productos (exige iniciar sesión)", async () => {
    const { result } = renderHook(() => useCarrito(null));
    await expect(result.current.agregarProducto({ id: "GE006" })).rejects.toMatchObject({ estado: 401 });
    expect(carritoService.agregarItem).not.toHaveBeenCalled();
  });

  test("agregar, cambiar cantidad, quitar y vaciar usan el carrito que devuelve la API", async () => {
    carritoService.obtenerCarrito.mockResolvedValue(conItem(0));
    carritoService.agregarItem.mockResolvedValue(conItem(1));
    carritoService.actualizarCantidad.mockResolvedValue(conItem(3));
    carritoService.eliminarItem.mockResolvedValue(conItem(0));
    carritoService.vaciarCarrito.mockResolvedValue(conItem(0));
    const { result } = renderHook(() => useCarrito(CLIENTE));

    await act(() => result.current.agregarProducto({ id: "GE006" }));
    expect(carritoService.agregarItem).toHaveBeenCalledWith("GE006", 1);
    expect(result.current.carrito.totalItems).toBe(1);

    await act(() => result.current.cambiarCantidad("GE006", 3));
    expect(result.current.carrito.total).toBe(799990 * 3);

    await act(() => result.current.eliminarProducto("GE006"));
    expect(carritoService.eliminarItem).toHaveBeenCalledWith("GE006");

    await act(() => result.current.vaciar());
    await act(() => result.current.recargar());
    expect(carritoService.vaciarCarrito).toHaveBeenCalled();
    expect(result.current.carrito.totalItems).toBe(0);
  });

  test("muestra el error si no se puede cargar el carrito", async () => {
    carritoService.obtenerCarrito.mockRejectedValue(new Error("servicio-ventas no responde"));
    const { result } = renderHook(() => useCarrito(CLIENTE));
    await waitFor(() => expect(result.current.error).toBe("servicio-ventas no responde"));
  });
});
