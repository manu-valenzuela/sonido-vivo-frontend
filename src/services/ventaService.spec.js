import { anularVenta, cambiarEstadoVenta, crearVenta, listarMisCompras, listarVentas, obtenerVenta, registrarVentaRechazada } from "./ventaService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_VENTAS_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("ventaService", () => {
  test("registra la venta pagada con POST /ventas", async () => {
    await crearVenta({ tipoDespacho: "DOMICILIO" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/ventas", { method: "POST", body: { tipoDespacho: "DOMICILIO" } });
  });

  test("registra la compra cancelada con POST /ventas/rechazadas", async () => {
    await registrarVentaRechazada({ tipoDespacho: "DOMICILIO" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/ventas/rechazadas", { method: "POST", body: { tipoDespacho: "DOMICILIO" } });
  });

  test("consulta el historial del cliente", async () => {
    await listarMisCompras();
    expect(solicitar).toHaveBeenCalledWith(URL, "/ventas/mis-compras");
  });

  test("consulta una venta", async () => {
    await obtenerVenta(2);
    expect(solicitar).toHaveBeenCalledWith(URL, "/ventas/2");
  });

  test("lista todas las ventas", async () => {
    await listarVentas();
    expect(solicitar).toHaveBeenCalledWith(URL, "/ventas");
  });

  test("filtra las ventas por estado", async () => {
    await listarVentas("PAGADA");
    expect(solicitar).toHaveBeenCalledWith(URL, "/ventas?estado=PAGADA");
  });

  test("cambia el estado de una venta", async () => {
    await cambiarEstadoVenta(2, "EN_PREPARACION");
    expect(solicitar).toHaveBeenCalledWith(URL, "/ventas/2/estado", { method: "PATCH", body: { estado: "EN_PREPARACION" } });
  });

  test("anula una venta", async () => {
    await anularVenta(2);
    expect(solicitar).toHaveBeenCalledWith(URL, "/ventas/2/anular", { method: "PATCH" });
  });
});
