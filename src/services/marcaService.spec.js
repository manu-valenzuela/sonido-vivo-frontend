import { actualizarMarca, crearMarca, eliminarMarca, listarMarcas } from "./marcaService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_PRODUCTOS_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("marcaService", () => {
  test("lista las marcas", async () => {
    await listarMarcas();
    expect(solicitar).toHaveBeenCalledWith(URL, "/marcas");
  });

  test("crea una marca", async () => {
    await crearMarca({ nombre: "Ibanez" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/marcas", { method: "POST", body: { nombre: "Ibanez" } });
  });

  test("renombra una marca", async () => {
    await actualizarMarca(5, { nombre: "Ibanez" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/marcas/5", { method: "PUT", body: { nombre: "Ibanez" } });
  });

  test("elimina una marca", async () => {
    await eliminarMarca(5);
    expect(solicitar).toHaveBeenCalledWith(URL, "/marcas/5", { method: "DELETE" });
  });
});
