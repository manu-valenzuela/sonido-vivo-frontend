import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Contacto from "./Contacto";
import { enviarMensaje } from "../../services/contactoService";

vi.mock("../../services/contactoService", () => ({ enviarMensaje: vi.fn() }));

async function completar(usuario) {
  await usuario.type(screen.getByLabelText("Nombre:"), "Camila");
  await usuario.type(screen.getByLabelText("Apellidos:"), "Rojas");
  await usuario.type(screen.getByLabelText("Email:"), "camila@correo.cl ");
  await usuario.type(screen.getByLabelText("Mensaje:"), "¿Hacen despacho a regiones?");
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Contacto", () => {
  test("un mensaje incompleto no se envía y muestra qué falta", async () => {
    const usuario = userEvent.setup();
    render(<Contacto />);

    await usuario.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(screen.getByText("Nombre obligatorio")).toBeInTheDocument();
    expect(screen.getByText("Mensaje obligatorio")).toBeInTheDocument();
    expect(enviarMensaje).not.toHaveBeenCalled();
  });

  test("un mensaje válido se envía al backend, se confirma y el formulario queda vacío", async () => {
    const usuario = userEvent.setup();
    enviarMensaje.mockResolvedValue({ id: 4, estado: "PENDIENTE" });
    render(<Contacto />);

    await completar(usuario);
    await usuario.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(enviarMensaje).toHaveBeenCalledWith({
      nombre: "Camila", apellidos: "Rojas", email: "camila@correo.cl", mensaje: "¿Hacen despacho a regiones?",
    });
    expect(await screen.findByText("Mensaje enviado. Te responderemos a la brevedad.")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre:")).toHaveValue("");
  });

  test("si el backend rechaza el mensaje, muestra su respuesta", async () => {
    const usuario = userEvent.setup();
    enviarMensaje.mockRejectedValue(new Error("El formato del correo electrónico no es válido"));
    render(<Contacto />);

    await completar(usuario);
    await usuario.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(await screen.findByText("El formato del correo electrónico no es válido")).toBeInTheDocument();
  });

  test("valida cada campo al salir de él y quita la alerta al corregirlo", async () => {
    const usuario = userEvent.setup();
    render(<Contacto />);

    await usuario.type(screen.getByLabelText("Nombre:"), "Camila123");
    await usuario.tab();
    expect(screen.getByText("El nombre solo puede contener letras")).toBeInTheDocument();
    // Los campos que el usuario no tocó no muestran alertas
    expect(screen.queryByText("Mensaje obligatorio")).not.toBeInTheDocument();

    await usuario.clear(screen.getByLabelText("Nombre:"));
    await usuario.type(screen.getByLabelText("Nombre:"), "Camila");
    expect(screen.queryByText("El nombre solo puede contener letras")).not.toBeInTheDocument();
  });
});
