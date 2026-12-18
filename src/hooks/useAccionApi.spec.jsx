import { act, renderHook } from "@testing-library/react";
import useAccionApi from "./useAccionApi";

describe("useAccionApi", () => {
  test("si la acción termina bien, muestra el mensaje de éxito y devuelve true", async () => {
    const { result } = renderHook(() => useAccionApi());
    let resultado;
    await act(async () => {
      resultado = await result.current.ejecutar(() => Promise.resolve(), "Venta anulada");
    });
    expect(resultado).toBe(true);
    expect(result.current.exito).toBe("Venta anulada");
    expect(result.current.procesando).toBe(false);
  });

  test("si la acción falla, muestra el mensaje del backend y devuelve false", async () => {
    const { result } = renderHook(() => useAccionApi());
    let resultado;
    await act(async () => {
      resultado = await result.current.ejecutar(() => Promise.reject(new Error("No se puede anular una venta rechazada")));
    });
    expect(resultado).toBe(false);
    expect(result.current.error).toBe("No se puede anular una venta rechazada");
  });

  test("limpiar borra los mensajes", async () => {
    const { result } = renderHook(() => useAccionApi());
    await act(() => result.current.ejecutar(() => Promise.reject(new Error("Falla"))));
    act(() => result.current.limpiar());
    expect(result.current.error).toBe("");
    expect(result.current.exito).toBe("");
  });
});
