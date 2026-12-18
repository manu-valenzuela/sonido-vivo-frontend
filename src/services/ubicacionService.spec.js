import { listarComunas, listarRegiones } from "./ubicacionService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_USUARIOS_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("ubicacionService", () => {
  test("lista las regiones", async () => {
    await listarRegiones();
    expect(solicitar).toHaveBeenCalledWith(URL, "/ubicaciones/regiones");
  });

  test("lista las comunas de una región", async () => {
    await listarComunas(7);
    expect(solicitar).toHaveBeenCalledWith(URL, "/ubicaciones/regiones/7/comunas");
  });
});
