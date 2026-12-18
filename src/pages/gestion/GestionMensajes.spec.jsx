import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GestionMensajes from "./GestionMensajes";
import { cambiarEstadoMensaje, eliminarMensaje, listarMensajes } from "../../services/contactoService";

vi.mock("../../services/contactoService", () => ({ listarMensajes: vi.fn(), cambiarEstadoMensaje: vi.fn(), eliminarMensaje: vi.fn() }));

const mensajes = [
  { id: 4, nombre: "Camila", apellidos: "Rojas", email: "camila@correo.cl", estado: "PENDIENTE", fecha: "2026-12-17T10:00:00", mensaje: "¿Hacen despacho a regiones?" },
];

beforeEach(() => {
  vi.clearAllMocks();
  listarMensajes.mockResolvedValue(mensajes);
});

describe("GestionMensajes", () => {
  test("cambiar el estado de un mensaje lo envía al backend y confirma el cambio", async () => {
    const usuario = userEvent.setup();
    cambiarEstadoMensaje.mockResolvedValue({});
    render(<GestionMensajes />);

    await usuario.selectOptions(await screen.findByLabelText("Estado del mensaje de Camila"), "RESPONDIDO");

    expect(cambiarEstadoMensaje).toHaveBeenCalledWith(4, "RESPONDIDO");
    expect(await screen.findByText('El mensaje de Camila quedó como "Respondido".')).toBeInTheDocument();
  });

  test("filtra los mensajes por estado", async () => {
    const usuario = userEvent.setup();
    render(<GestionMensajes />);
    await screen.findByText("camila@correo.cl");

    await usuario.selectOptions(screen.getByLabelText("Estado"), "PENDIENTE");

    expect(listarMensajes).toHaveBeenLastCalledWith("PENDIENTE");
  });

  test("permite leer el mensaje completo", async () => {
    const usuario = userEvent.setup();
    render(<GestionMensajes />);

    await usuario.click(await screen.findByRole("button", { name: "Leer" }));

    expect(within(screen.getByRole("dialog")).getByText("¿Hacen despacho a regiones?")).toBeInTheDocument();
  });

  test("el trabajador no puede eliminar mensajes", async () => {
    render(<GestionMensajes />);
    await screen.findByText("camila@correo.cl");
    expect(screen.queryByRole("button", { name: "Eliminar" })).not.toBeInTheDocument();
  });

  test("el administrador elimina un mensaje con confirmación", async () => {
    const usuario = userEvent.setup();
    eliminarMensaje.mockResolvedValue(null);
    render(<GestionMensajes esAdmin />);

    await usuario.click(await screen.findByRole("button", { name: "Eliminar" }));
    await usuario.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" }));

    expect(eliminarMensaje).toHaveBeenCalledWith(4);
    expect(await screen.findByText("Mensaje de Camila eliminado.")).toBeInTheDocument();
  });

  test("si el backend rechaza el cambio, muestra su mensaje", async () => {
    const usuario = userEvent.setup();
    cambiarEstadoMensaje.mockRejectedValue(new Error("Mensaje de contacto no encontrado con ID: 4"));
    render(<GestionMensajes />);

    await usuario.selectOptions(await screen.findByLabelText("Estado del mensaje de Camila"), "LEIDO");

    expect(await screen.findByText("Mensaje de contacto no encontrado con ID: 4")).toBeInTheDocument();
  });
});
