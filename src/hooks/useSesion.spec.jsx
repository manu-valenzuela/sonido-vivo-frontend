import { act, renderHook } from "@testing-library/react";
import useSesion from "./useSesion";
import { iniciarSesion as solicitarLogin } from "../services/authService";
import { EVENTO_SESION_EXPIRADA, guardarSesion, obtenerSesion, obtenerToken } from "../utils/sesion";

vi.mock("../services/authService", () => ({ iniciarSesion: vi.fn() }));

beforeEach(() => {
  sessionStorage.clear();
});

describe("useSesion", () => {
  test("sin sesión guardada parte sin usuario", () => {
    const { result } = renderHook(() => useSesion());
    expect(result.current.sesion).toBeNull();
  });

  test("al iniciar sesión guarda el token y solo el email y el rol del usuario", async () => {
    solicitarLogin.mockResolvedValue({ token: "jwt-1", tipo: "Bearer", email: "admin@duoc.cl", rol: "ADMINISTRADOR" });
    const { result } = renderHook(() => useSesion());

    await act(() => result.current.iniciarSesion({ email: "admin@duoc.cl", contrasena: "Admin1234!" }));

    expect(result.current.sesion).toEqual({ email: "admin@duoc.cl", rol: "ADMINISTRADOR" });
    expect(obtenerToken()).toBe("jwt-1");
    expect(obtenerSesion()).toEqual({ email: "admin@duoc.cl", rol: "ADMINISTRADOR" });
  });

  test("si el login falla no guarda nada y propaga el error", async () => {
    solicitarLogin.mockRejectedValue(new Error("Credenciales inválidas"));
    const { result } = renderHook(() => useSesion());

    await expect(act(() => result.current.iniciarSesion({ email: "x@duoc.cl", contrasena: "mala" })))
      .rejects.toThrow("Credenciales inválidas");
    expect(result.current.sesion).toBeNull();
    expect(obtenerToken()).toBeNull();
  });

  test("recupera la sesión guardada al recargar la página", () => {
    guardarSesion("jwt-2", { email: "camila@duoc.cl", rol: "CLIENTE" });
    const { result } = renderHook(() => useSesion());
    expect(result.current.sesion).toEqual({ email: "camila@duoc.cl", rol: "CLIENTE" });
  });

  test("cerrar sesión borra el token y el usuario", () => {
    guardarSesion("jwt-3", { email: "camila@duoc.cl", rol: "CLIENTE" });
    const { result } = renderHook(() => useSesion());

    act(() => result.current.cerrarSesion());

    expect(result.current.sesion).toBeNull();
    expect(obtenerToken()).toBeNull();
  });

  test("cuando la API avisa que la sesión expiró, el usuario queda sin sesión", () => {
    guardarSesion("jwt-4", { email: "camila@duoc.cl", rol: "CLIENTE" });
    const { result } = renderHook(() => useSesion());

    act(() => window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA)));

    expect(result.current.sesion).toBeNull();
  });
});
