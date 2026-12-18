import { solicitar } from "./apiCliente";
import { EVENTO_SESION_EXPIRADA, guardarSesion, obtenerToken } from "../utils/sesion";

function respuesta(estado, cuerpo) {
  return {
    ok: estado >= 200 && estado < 300,
    status: estado,
    json: () => (cuerpo === undefined ? Promise.reject(new Error("sin cuerpo")) : Promise.resolve(cuerpo)),
    text: () => Promise.resolve(cuerpo === undefined ? "" : JSON.stringify(cuerpo)),
  };
}

beforeEach(() => {
  sessionStorage.clear();
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiCliente", () => {
  test("envía el token de la sesión en el encabezado Authorization", async () => {
    guardarSesion("token-123", { email: "camila@duoc.cl", rol: "CLIENTE" });
    fetch.mockResolvedValue(respuesta(200, { id: 1 }));

    await solicitar("/api/ventas-service", "/carrito");

    expect(fetch).toHaveBeenCalledWith("/api/ventas-service/carrito", expect.objectContaining({
      headers: { Authorization: "Bearer token-123" },
    }));
  });

  test("convierte el cuerpo a JSON y lo declara en Content-Type", async () => {
    fetch.mockResolvedValue(respuesta(201, { id: 9 }));

    const resultado = await solicitar("/api/contacto-service", "/contacto", { method: "POST", body: { nombre: "Ana" } });

    expect(resultado).toEqual({ id: 9 });
    expect(fetch).toHaveBeenCalledWith("/api/contacto-service/contacto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: "Ana" }),
    });
  });

  test("devuelve null cuando la respuesta no tiene cuerpo (204)", async () => {
    fetch.mockResolvedValue(respuesta(204));
    await expect(solicitar("/api/blog-service", "/blog/1", { method: "DELETE" })).resolves.toBeNull();
  });

  test("lanza un error con el mensaje y el código que devuelve el backend", async () => {
    fetch.mockResolvedValue(respuesta(409, { status: 409, mensaje: "El RUN ya se encuentra registrado" }));

    await expect(solicitar("/api/usuarios-service", "/usuarios/registro", { method: "POST", body: {} }))
      .rejects.toMatchObject({ message: "El RUN ya se encuentra registrado", estado: 409 });
  });

  test("une los mensajes de validación por campo en un solo texto", async () => {
    fetch.mockResolvedValue(respuesta(400, { mensaje: { nombre: "Obligatorio", precio: "No negativo" } }));
    await expect(solicitar("/api", "/productos")).rejects.toThrow("Obligatorio. No negativo");
  });

  test("usa un mensaje genérico si el error no trae cuerpo", async () => {
    fetch.mockResolvedValue(respuesta(502));
    await expect(solicitar("/api", "/ventas")).rejects.toThrow("La API respondió 502");
  });

  test("con un 401 y sesión iniciada, borra la sesión y avisa que expiró", async () => {
    guardarSesion("token-vencido", { email: "camila@duoc.cl", rol: "CLIENTE" });
    const alExpirar = vi.fn();
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    fetch.mockResolvedValue(respuesta(401, { mensaje: "No autorizado: token ausente o inválido" }));

    await expect(solicitar("/api", "/ventas/mis-compras")).rejects.toMatchObject({ estado: 401 });

    expect(obtenerToken()).toBeNull();
    expect(alExpirar).toHaveBeenCalledTimes(1);
    window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  });

  test("un 401 sin sesión (credenciales inválidas) no dispara el aviso de expiración", async () => {
    const alExpirar = vi.fn();
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    fetch.mockResolvedValue(respuesta(401, { mensaje: "Credenciales inválidas" }));

    await expect(solicitar("/api", "/auth/login", { method: "POST", body: {} })).rejects.toThrow("Credenciales inválidas");

    expect(alExpirar).not.toHaveBeenCalled();
    window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  });
});
