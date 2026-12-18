import { actualizarUsuario, cambiarEstadoUsuario, crearUsuario, listarUsuarios, obtenerPerfil, obtenerUsuario, registrarCliente } from "./usuarioService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_USUARIOS_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("usuarioService", () => {
  test("registra un cliente con POST /usuarios/registro", async () => {
    await registrarCliente({ run: "123456785" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/usuarios/registro", { method: "POST", body: { run: "123456785" } });
  });

  test("consulta el perfil propio", async () => {
    await obtenerPerfil();
    expect(solicitar).toHaveBeenCalledWith(URL, "/usuarios/perfil");
  });

  test("lista los usuarios", async () => {
    await listarUsuarios();
    expect(solicitar).toHaveBeenCalledWith(URL, "/usuarios");
  });

  test("consulta un usuario por id", async () => {
    await obtenerUsuario(3);
    expect(solicitar).toHaveBeenCalledWith(URL, "/usuarios/3");
  });

  test("crea un usuario con rol", async () => {
    await crearUsuario({ rol: "TRABAJADOR" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/usuarios", { method: "POST", body: { rol: "TRABAJADOR" } });
  });

  test("actualiza un usuario", async () => {
    await actualizarUsuario(3, { nombre: "Tomás" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/usuarios/3", { method: "PUT", body: { nombre: "Tomás" } });
  });

  test("desactiva una cuenta con PATCH y el parámetro activo", async () => {
    await cambiarEstadoUsuario(3, false);
    expect(solicitar).toHaveBeenCalledWith(URL, "/usuarios/3/estado?activo=false", { method: "PATCH" });
  });
});
