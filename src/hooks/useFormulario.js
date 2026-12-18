import { useCallback, useState } from "react";

// Lee el valor de un campo: en las casillas de verificación es "checked" (true o false)
function valorDelCampo({ type, value, checked }) {
  return type === "checkbox" ? checked : value;
}

// Maneja los datos de un formulario y los errores de los campos que el usuario ya modificó.
// "validar" recibe los datos y devuelve { campo: mensaje }; así el hook sirve para cualquier formulario.
function useFormulario(inicial, validar) {
  const [datos, setDatos] = useState(inicial);
  // Valores con los que se compara para saber si un campo cambió: los iniciales o los cargados al editar
  const [referencia, setReferencia] = useState(inicial);
  const [camposModificados, setCamposModificados] = useState({});

  // Los errores se calculan en cada render a partir de los datos actuales,
  // pero solo se muestran los de los campos modificados.
  const todosLosErrores = validar(datos);
  const errores = Object.fromEntries(
    Object.entries(todosLosErrores).filter(([campo]) => camposModificados[campo])
  );

  function actualizarCampo(evento) {
    const { name } = evento.target;
    const valor = valorDelCampo(evento.target);
    setDatos((actual) => ({ ...actual, [name]: valor }));
  }

  // Se usa en el onBlur del <Form>: en React ese evento sube desde el campo que se abandonó.
  // El campo queda como modificado si el usuario lo deja con un valor distinto al de referencia.
  function validarAlSalir(evento) {
    const { name } = evento.target;
    if (!name || String(valorDelCampo(evento.target)) === String(referencia[name] ?? "")) return;
    setCamposModificados((actual) => ({ ...actual, [name]: true }));
  }

  // Marca todos los campos para mostrar sus errores y responde si el formulario es válido.
  function validarTodo() {
    const campos = [...Object.keys(referencia), ...Object.keys(todosLosErrores)];
    setCamposModificados(Object.fromEntries(campos.map((campo) => [campo, true])));
    return Object.keys(todosLosErrores).length === 0;
  }

  // Modo edición: muestra los datos que llegan de la API sin marcarlos como modificados.
  // useCallback la mantiene igual entre renders, para usarla como dependencia de useEffect.
  const cargarDatos = useCallback((nuevosDatos) => {
    setDatos(nuevosDatos);
    setReferencia(nuevosDatos);
    setCamposModificados({});
  }, []);

  function reiniciar() {
    setDatos(inicial);
    setReferencia(inicial);
    setCamposModificados({});
  }

  return { datos, errores, actualizarCampo, validarAlSalir, validarTodo, cargarDatos, reiniciar };
}

export default useFormulario;
