import { act, renderHook } from "@testing-library/react";
import useFormulario from "./useFormulario";

const inicial = { nombre: "", activo: true };
const validar = (datos) => (datos.nombre.trim() ? {} : { nombre: "El nombre es obligatorio" });
const evento = (name, value, extra = {}) => ({ target: { name, value, type: "text", ...extra } });

describe("useFormulario", () => {
  test("no muestra errores de campos que el usuario no ha modificado", () => {
    const { result } = renderHook(() => useFormulario(inicial, validar));
    act(() => result.current.validarAlSalir(evento("nombre", "")));
    expect(result.current.errores).toEqual({});
  });

  test("muestra el error al salir de un campo modificado y lo quita al corregirlo", () => {
    const { result } = renderHook(() => useFormulario(inicial, validar));

    act(() => result.current.actualizarCampo(evento("nombre", " ")));
    act(() => result.current.validarAlSalir(evento("nombre", " ")));
    expect(result.current.errores).toEqual({ nombre: "El nombre es obligatorio" });

    act(() => result.current.actualizarCampo(evento("nombre", "Camila")));
    expect(result.current.errores).toEqual({});
  });

  test("en las casillas de verificación guarda checked (true o false)", () => {
    const { result } = renderHook(() => useFormulario(inicial, validar));
    act(() => result.current.actualizarCampo(evento("activo", "on", { type: "checkbox", checked: false })));
    expect(result.current.datos.activo).toBe(false);
  });

  test("validarTodo marca todos los campos y responde si el formulario es válido", () => {
    const { result } = renderHook(() => useFormulario(inicial, validar));
    let valido;
    act(() => { valido = result.current.validarTodo(); });
    expect(valido).toBe(false);
    expect(result.current.errores).toEqual({ nombre: "El nombre es obligatorio" });
  });

  test("cargarDatos muestra los datos de la API sin marcarlos como modificados", () => {
    const { result } = renderHook(() => useFormulario(inicial, validar));

    act(() => result.current.cargarDatos({ nombre: "Tomás", activo: false }));
    expect(result.current.datos).toEqual({ nombre: "Tomás", activo: false });

    // Salir del campo con el mismo valor cargado no lo marca como modificado
    act(() => result.current.validarAlSalir(evento("nombre", "Tomás")));
    act(() => result.current.actualizarCampo(evento("nombre", "")));
    expect(result.current.errores).toEqual({});
  });

  test("reiniciar vuelve a los datos iniciales y borra los errores visibles", () => {
    const { result } = renderHook(() => useFormulario(inicial, validar));
    act(() => { result.current.validarTodo(); });
    act(() => result.current.reiniciar());
    expect(result.current.datos).toEqual(inicial);
    expect(result.current.errores).toEqual({});
  });
});
