import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import FormularioUsuario from "./FormularioUsuario";
import { actualizarUsuario, crearUsuario, obtenerUsuario } from "../../services/usuarioService";

vi.mock("../../services/usuarioService", () => ({ obtenerUsuario: vi.fn(), crearUsuario: vi.fn(), actualizarUsuario: vi.fn() }));
vi.mock("../../services/ubicacionService", () => ({
  listarRegiones: vi.fn().mockResolvedValue([{ id: 7, nombre: "Región Metropolitana" }]),
  listarComunas: vi.fn().mockResolvedValue([{ id: 84, nombre: "Cerro Navia" }]),
}));

function renderizar(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/admin/usuarios/nuevo" element={<FormularioUsuario base="/admin" />} />
        <Route path="/admin/usuarios/:id/editar" element={<FormularioUsuario base="/admin" />} />
        <Route path="/admin/usuarios" element={<p>Lista de usuarios</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => vi.clearAllMocks());

describe("FormularioUsuario", () => {
  test("crea un trabajador con los datos normalizados y vuelve a la lista", async () => {
    const usuario = userEvent.setup();
    crearUsuario.mockResolvedValue({ id: 3 });
    renderizar("/admin/usuarios/nuevo");

    await usuario.type(screen.getByLabelText("Nombre:"), "Tomás");
    await usuario.type(screen.getByLabelText("Apellidos:"), "Pérez");
    await usuario.type(screen.getByLabelText("RUN:"), "222222222");
    await usuario.type(screen.getByLabelText("Email:"), "tomas@duoc.cl");
    await usuario.type(screen.getByLabelText("Contraseña:"), "Trabajador123");
    await screen.findByRole("option", { name: "Región Metropolitana" });
    await usuario.selectOptions(screen.getByLabelText("Región:"), "7");
    await screen.findByRole("option", { name: "Cerro Navia" });
    await usuario.selectOptions(screen.getByLabelText("Comuna:"), "84");
    await usuario.type(screen.getByLabelText("Dirección:"), "Los Aromos 55");
    await usuario.selectOptions(screen.getByLabelText("Rol:"), "TRABAJADOR");
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(crearUsuario).toHaveBeenCalledWith(expect.objectContaining({
      run: "222222222", rol: "TRABAJADOR", regionId: 7, comunaId: 84, telefono: null, activo: true,
    }));
    expect(await screen.findByText("Lista de usuarios")).toBeInTheDocument();
  });

  test("al crear, la contraseña es obligatoria", async () => {
    const usuario = userEvent.setup();
    renderizar("/admin/usuarios/nuevo");
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByText("La contraseña es obligatoria")).toBeInTheDocument();
    expect(crearUsuario).not.toHaveBeenCalled();
  });

  test("al editar carga el usuario y, con la contraseña vacía, la envía como null para mantenerla", async () => {
    const usuario = userEvent.setup();
    obtenerUsuario.mockResolvedValue({
      id: 3, nombre: "Tomás", apellidos: "Pérez", run: "222222222", email: "tomas@duoc.cl", telefono: null,
      regionId: 7, comunaId: 84, direccion: "Los Aromos 55", rol: "TRABAJADOR", activo: true,
    });
    actualizarUsuario.mockResolvedValue({});
    renderizar("/admin/usuarios/3/editar");

    await waitFor(() => expect(screen.getByLabelText("Nombre:")).toHaveValue("Tomás"));
    expect(screen.getByText("Déjala vacía para mantener la contraseña actual.")).toBeInTheDocument();
    await usuario.click(screen.getByLabelText("Cuenta activa"));
    await screen.findByRole("option", { name: "Cerro Navia" });
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(actualizarUsuario).toHaveBeenCalledWith("3", expect.objectContaining({ contrasena: null, activo: false }));
  });

  test("si el backend rechaza el usuario, muestra su mensaje y no sale del formulario", async () => {
    const usuario = userEvent.setup();
    obtenerUsuario.mockResolvedValue({
      id: 3, nombre: "Tomás", apellidos: "Pérez", run: "222222222", email: "tomas@duoc.cl", telefono: "",
      regionId: 7, comunaId: 84, direccion: "Los Aromos 55", rol: "TRABAJADOR", activo: true,
    });
    actualizarUsuario.mockRejectedValue(new Error("El email ya se encuentra registrado"));
    renderizar("/admin/usuarios/3/editar");

    await waitFor(() => expect(screen.getByLabelText("Nombre:")).toHaveValue("Tomás"));
    await screen.findByRole("option", { name: "Cerro Navia" });
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("El email ya se encuentra registrado")).toBeInTheDocument();
  });

  test("si el usuario a editar no existe, muestra el error", async () => {
    obtenerUsuario.mockRejectedValue(new Error("Usuario no encontrado"));
    renderizar("/admin/usuarios/99/editar");
    expect(await screen.findByText("Usuario no encontrado")).toBeInTheDocument();
  });

  test("al editar, abrir el usuario no muestra alertas; aparecen al modificar un campo y salir", async () => {
    const usuario = userEvent.setup();
    obtenerUsuario.mockResolvedValue({
      id: 3, nombre: "Tomás", apellidos: "Pérez", run: "222222222", email: "tomas@duoc.cl", telefono: "",
      regionId: 7, comunaId: 84, direccion: "Los Aromos 55", rol: "TRABAJADOR", activo: true,
    });
    renderizar("/admin/usuarios/3/editar");
    await waitFor(() => expect(screen.getByLabelText("RUN:")).toHaveValue("222222222"));

    await usuario.click(screen.getByLabelText("RUN:"));
    await usuario.tab();
    expect(screen.queryByText("El RUN ingresado no es válido")).not.toBeInTheDocument();

    await usuario.clear(screen.getByLabelText("RUN:"));
    await usuario.type(screen.getByLabelText("RUN:"), "222222223");
    await usuario.tab();
    expect(screen.getByText("El RUN ingresado no es válido")).toBeInTheDocument();
  });
});
