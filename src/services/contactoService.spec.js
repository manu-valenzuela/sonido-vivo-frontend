import { cambiarEstadoMensaje, eliminarMensaje, enviarMensaje, listarMensajes } from "./contactoService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_CONTACTO_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("contactoService", () => {
  test("envía un mensaje de contacto", async () => {
    await enviarMensaje({ nombre: "Camila" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/contacto", { method: "POST", body: { nombre: "Camila" } });
  });

  test("lista todos los mensajes", async () => {
    await listarMensajes();
    expect(solicitar).toHaveBeenCalledWith(URL, "/contacto");
  });

  test("filtra los mensajes por estado", async () => {
    await listarMensajes("PENDIENTE");
    expect(solicitar).toHaveBeenCalledWith(URL, "/contacto?estado=PENDIENTE");
  });

  test("cambia el estado de un mensaje", async () => {
    await cambiarEstadoMensaje(4, "RESPONDIDO");
    expect(solicitar).toHaveBeenCalledWith(URL, "/contacto/4/estado", { method: "PATCH", body: { estado: "RESPONDIDO" } });
  });

  test("elimina un mensaje", async () => {
    await eliminarMensaje(4);
    expect(solicitar).toHaveBeenCalledWith(URL, "/contacto/4", { method: "DELETE" });
  });
});
