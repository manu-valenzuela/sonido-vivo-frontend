import { act, renderHook } from "@testing-library/react";
import useCuentaRegresiva from "./useCuentaRegresiva";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("useCuentaRegresiva", () => {
  test("descuenta un segundo por segundo y al llegar a cero ejecuta la acción final", () => {
    const alTerminar = vi.fn();
    const { result } = renderHook(() => useCuentaRegresiva(true, 3, alTerminar));

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.segundos).toBe(2);
    act(() => vi.advanceTimersByTime(1000));
    act(() => vi.advanceTimersByTime(1000));

    expect(alTerminar).toHaveBeenCalledTimes(1);
  });

  test("no avanza mientras no esté activa", () => {
    const alTerminar = vi.fn();
    const { result } = renderHook(() => useCuentaRegresiva(false, 3, alTerminar));
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.segundos).toBe(3);
    expect(alTerminar).not.toHaveBeenCalled();
  });

  test("reiniciar vuelve a los segundos iniciales", () => {
    const { result } = renderHook(() => useCuentaRegresiva(true, 5, vi.fn()));
    act(() => vi.advanceTimersByTime(2000));
    act(() => result.current.reiniciar());
    expect(result.current.segundos).toBe(5);
  });
});
