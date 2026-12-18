import { listarBoletas, obtenerBoletaPorVenta } from "./boletaService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_BOLETAS_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("boletaService", () => {
  test("consulta la boleta de una venta", async () => {
    await obtenerBoletaPorVenta(2);
    expect(solicitar).toHaveBeenCalledWith(URL, "/boletas/venta/2");
  });

  test("lista las boletas", async () => {
    await listarBoletas();
    expect(solicitar).toHaveBeenCalledWith(URL, "/boletas");
  });
});
