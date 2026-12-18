import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Registro from "./Registro";
import { registrarCliente } from "../../services/usuarioService";

vi.mock("../../services/ubicacionService", () => ({
  listarRegiones: vi.fn().mockResolvedValue([{ id: 7, nombre: "Región Metropolitana" }]),
  listarComunas: vi.fn().mockResolvedValue([{ id: 83, nombre: "Cerrillos" }]),
}));
vi.mock("../../services/usuarioService", () => ({ registrarCliente: vi.fn() }));

function renderizar() {
  render(
    <MemoryRouter>
      <Registro />
    </MemoryRouter>
  );
}

async function completarFormulario(usuario) {
  await usuario.type(screen.getByLabelText("Nombre:"), "Camila");
  await usuario.type(screen.getByLabelText("Apellidos:"), "Rojas Muñoz");
  await usuario.type(screen.getByLabelText("RUN:"), "10000013k");
  await screen.findByRole("option", { name: "Región Metropolitana" });
  await usuario.selectOptions(screen.getByLabelText("Región:"), "7");
  await screen.findByRole("option", { name: "Cerrillos" });
  await usuario.selectOptions(screen.getByLabelText("Comuna:"), "83");
  await usuario.type(screen.getByLabelText("Dirección:"), "Av. Siempre Viva 742");
  await usuario.type(screen.getByLabelText("Email:"), "camila@duoc.cl");
  await usuario.type(screen.getByLabelText("Contraseña:"), "Cliente123");
}

beforeEach(() => {
  vi.mocked(registrarCliente).mockReset();
});

describe("Registro", () => {
  test("no muestra alertas si el usuario sale de un campo sin modificarlo", () => {
    renderizar();
    const nombre = screen.getByLabelText("Nombre:");
    fireEvent.focus(nombre);
    fireEvent.blur(nombre);
    expect(screen.queryByText("El nombre es obligatorio")).not.toBeInTheDocument();
  });

  test("valida el RUN al salir del campo, no mientras se escribe", () => {
    renderizar();
    const run = screen.getByLabelText("RUN:");
    fireEvent.change(run, { target: { value: "123456789" } });
    expect(screen.queryByText("El RUN ingresado no es válido")).not.toBeInTheDocument();
    fireEvent.blur(run);
    expect(screen.getByText("El RUN ingresado no es válido")).toBeInTheDocument();
  });

  test("quita la alerta del RUN en cuanto el valor corregido es válido", () => {
    renderizar();
    const run = screen.getByLabelText("RUN:");
    fireEvent.change(run, { target: { value: "123456789" } });
    fireEvent.blur(run);
    fireEvent.change(run, { target: { value: "123456785" } });
    expect(screen.queryByText("El RUN ingresado no es válido")).not.toBeInTheDocument();
  });

  test("al enviar vacío muestra todas las alertas y completar un campo quita la suya", () => {
    renderizar();
    fireEvent.click(screen.getByRole("button", { name: "Registrarme" }));
    expect(screen.getByText("El nombre es obligatorio")).toBeInTheDocument();
    expect(screen.getByText("La región es obligatoria")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Nombre:"), { target: { value: "Camila" } });
    expect(screen.queryByText("El nombre es obligatorio")).not.toBeInTheDocument();
  });

  test("permite elegir región y luego comuna", async () => {
    renderizar();
    await screen.findByRole("option", { name: "Región Metropolitana" });
    fireEvent.change(screen.getByLabelText("Región:"), { target: { value: "7" } });
    await screen.findByRole("option", { name: "Cerrillos" });
    fireEvent.change(screen.getByLabelText("Comuna:"), { target: { value: "83" } });
    expect(screen.getByLabelText("Comuna:")).toHaveValue("83");
  });

  test("envía la solicitud con el RUN en mayúsculas y la región y comuna como números", async () => {
    const usuario = userEvent.setup();
    vi.mocked(registrarCliente).mockResolvedValue({ id: 2, rol: "CLIENTE" });
    renderizar();

    await completarFormulario(usuario);
    await usuario.click(screen.getByRole("button", { name: "Registrarme" }));

    expect(registrarCliente).toHaveBeenCalledWith(expect.objectContaining({
      run: "10000013K", regionId: 7, comunaId: 83, email: "camila@duoc.cl",
    }));
    expect(await screen.findByText(/Cuenta creada correctamente/)).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre:")).toHaveValue("");
  });

  test("si el RUN ya está registrado, muestra el mensaje del backend", async () => {
    const usuario = userEvent.setup();
    vi.mocked(registrarCliente).mockRejectedValue(new Error("El RUN ya se encuentra registrado"));
    renderizar();

    await completarFormulario(usuario);
    await usuario.click(screen.getByRole("button", { name: "Registrarme" }));

    expect(await screen.findByText("El RUN ya se encuentra registrado")).toBeInTheDocument();
  });
});
