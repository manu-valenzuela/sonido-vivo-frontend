import { eliminarReporte, generarReporte, listarReportes, obtenerReporte } from "./reporteService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_REPORTES_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("reporteService", () => {
  test("genera un reporte", async () => {
    await generarReporte({ titulo: "Noviembre" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/reportes/generar", { method: "POST", body: { titulo: "Noviembre" } });
  });

  test("lista los reportes", async () => {
    await listarReportes();
    expect(solicitar).toHaveBeenCalledWith(URL, "/reportes");
  });

  test("consulta un reporte", async () => {
    await obtenerReporte(1);
    expect(solicitar).toHaveBeenCalledWith(URL, "/reportes/1");
  });

  test("elimina un reporte", async () => {
    await eliminarReporte(1);
    expect(solicitar).toHaveBeenCalledWith(URL, "/reportes/1", { method: "DELETE" });
  });
});
