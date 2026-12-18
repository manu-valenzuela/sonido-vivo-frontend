import { textoMinimo, textoMaximo, letras, letrasYSimbolos } from "./validacionesTexto";
import { validacionFormatoRut, validacionRut } from "./validacionesRut";
import { arrobaEmail, dominioEmail } from "./validacionesEmail";

// Reglas y mensajes alineados con RegistroClienteRequest, UsuarioAdminRequest y @RunValido de servicio-usuarios.
// Con contrasenaOpcional (edición de usuario) la contraseña vacía significa "no cambiarla".
export function validarRegistro(datos, { contrasenaOpcional = false } = {}) {
  const nuevosErrores = {};

  // Nombre
  if (!textoMinimo(datos.nombre, 0)) nuevosErrores.nombre = "El nombre es obligatorio";
  else if (!letras(datos.nombre)) nuevosErrores.nombre = "El nombre solo puede contener letras";
  else if (!textoMaximo(datos.nombre, 50)) nuevosErrores.nombre = "El nombre no puede superar los 50 caracteres";

  // Apellidos
  if (!textoMinimo(datos.apellidos, 0)) nuevosErrores.apellidos = "Los apellidos son obligatorios";
  else if (!letras(datos.apellidos)) nuevosErrores.apellidos = "Los apellidos solo pueden contener letras";
  else if (!textoMaximo(datos.apellidos, 100)) nuevosErrores.apellidos = "Los apellidos no pueden superar los 100 caracteres";

  // RUN
  if (!textoMinimo(datos.run, 0)) nuevosErrores.run = "El RUN es obligatorio";
  else if (!textoMinimo(datos.run, 6) || !textoMaximo(datos.run, 9))
    nuevosErrores.run = "El RUN debe tener entre 7 y 9 caracteres sin puntos ni guion";
  else if (!validacionFormatoRut(datos.run)) nuevosErrores.run = "El RUN debe ingresarse sin puntos ni guion";
  else if (!validacionRut(datos.run)) nuevosErrores.run = "El RUN ingresado no es válido";

  // Región y comuna
  if (!datos.regionId) nuevosErrores.regionId = "La región es obligatoria";
  if (!datos.comunaId) nuevosErrores.comunaId = "La comuna es obligatoria";

  // Email
  if (!textoMinimo(datos.email, 0)) nuevosErrores.email = "El email es obligatorio";
  else if (!arrobaEmail(datos.email)) nuevosErrores.email = "El formato del email no es válido";
  else if (!dominioEmail(datos.email))
    nuevosErrores.email = "Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com";
  else if (!textoMaximo(datos.email, 100)) nuevosErrores.email = "El email no puede superar los 100 caracteres";

  // Teléfono (opcional)
  if (datos.telefono && !textoMaximo(datos.telefono, 30)) {
    nuevosErrores.telefono = "El teléfono no puede superar los 30 caracteres";
  }

  // Dirección
  if (!textoMinimo(datos.direccion, 0)) nuevosErrores.direccion = "La dirección es obligatoria";
  else if (!letrasYSimbolos(datos.direccion)) nuevosErrores.direccion = "La dirección contiene caracteres no permitidos";
  else if (!textoMaximo(datos.direccion, 300)) nuevosErrores.direccion = "La dirección no puede superar los 300 caracteres";

  // Contraseña
  if (!textoMinimo(datos.contrasena, 0)) {
    if (!contrasenaOpcional) nuevosErrores.contrasena = "La contraseña es obligatoria";
  } else if (!textoMinimo(datos.contrasena, 5) || !textoMaximo(datos.contrasena, 100)) {
    nuevosErrores.contrasena = "La contraseña debe tener entre 6 y 100 caracteres";
  }

  return nuevosErrores;
}

export default validarRegistro;