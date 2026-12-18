import { iniciarSesion } from "./authService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_AUTH_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("authService", () => {
  test("inicia sesión con POST /auth/login", async () => {
    await iniciarSesion({ email: "admin@duoc.cl", contrasena: "Admin1234!" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/auth/login", { method: "POST", body: { email: "admin@duoc.cl", contrasena: "Admin1234!" } });
  });
});
