import { useState } from "react";

// Maneja los datos de un formulario y los errores de los campos que el usuario ya modificó.
// "validar" recibe los datos y devuelve { campo: mensaje }; así el hook sirve para cualquier formulario.
function useFormulario(inicial, validar) {
  const [datos, setDatos] = useState(inicial);
  const [camposModificados, setCamposModificados] = useState({});

  // Los errores se calculan en cada render a partir de los datos actuales,
  // pero solo se muestran los de los campos modificados.
  const todosLosErrores = validar(datos);
  const errores = Object.fromEntries(
    Object.entries(todosLosErrores).filter(([campo]) => camposModificados[campo])
  );

  function actualizarCampo(evento) {
    const { name, value } = evento.target;
    setDatos((actual) => ({ ...actual, [name]: value }));
  }

  // Se usa en el onBlur del <Form>: en React ese evento sube desde el campo que se abandonó.
  // El campo queda como modificado si el usuario lo deja con un valor distinto al inicial.
  function validarAlSalir(evento) {
    const { name, value } = evento.target;
    if (!name || value === (inicial[name] ?? "")) return;
    setCamposModificados((actual) => ({ ...actual, [name]: true }));
  }

  // Marca todos los campos para mostrar sus errores y responde si el formulario es válido.
  function validarTodo() {
    const campos = [...Object.keys(inicial), ...Object.keys(todosLosErrores)];
    setCamposModificados(Object.fromEntries(campos.map((campo) => [campo, true])));
    return Object.keys(todosLosErrores).length === 0;
  }

  function reiniciar() {
    setDatos(inicial);
    setCamposModificados({});
  }

  return { datos, errores, actualizarCampo, validarAlSalir, validarTodo, reiniciar };
}

export default useFormulario;