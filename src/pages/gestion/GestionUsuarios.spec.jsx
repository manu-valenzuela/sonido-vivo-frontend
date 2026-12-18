import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import GestionUsuarios from "./GestionUsuarios";
import { cambiarEstadoUsuario, listarUsuarios } from "../../services/usuarioService";

vi.mock("../../services/usuarioService", () => ({ listarUsuarios: vi.fn(), cambiarEstadoUsuario: vi.fn() }));

const usuarios = [
  { id: 1, nombre: "Administrador", apellidos: "Sonido Vivo", run: "111111111", email: "admin@duoc.cl", rol: "ADMINISTRADOR", activo: true },
  { id: 2, nombre: "Camila", apellidos: "Rojas", run: "123456785", email: "camila@duoc.cl", rol: "CLIENTE", activo: true },
  { id: 3, nombre: "Tomás", apellidos: "Pérez", run: "222222222", email: "tomas@duoc.cl", rol: "TRABAJADOR", activo: false },
];

function renderizar(props) {
  render(
    <MemoryRouter>
      <GestionUsuarios base="/admin" emailSesion="admin@duoc.cl" {...props} />
    </MemoryRouter>
  );
}

const fila = (email) => screen.getByText(email).closest("tr");

beforeEach(() => {
  vi.clearAllMocks();
  listarUsuarios.mockResolvedValue(usuarios);
});

describe("GestionUsuarios", () => {
  test("el trabajador solo consulta: no puede crear, editar ni desactivar", async () => {
    renderizar({ esAdmin: false });
    await screen.findByText("camila@duoc.cl");
    expect(screen.queryByRole("button", { name: /Nuevo usuario/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Desactivar" })).not.toBeInTheDocument();
  });

  test("el administrador no puede desactivar su propia cuenta", async () => {
    renderizar({ esAdmin: true });
    await screen.findByText("camila@duoc.cl");
    expect(within(fila("admin@duoc.cl")).queryByRole("button", { name: "Desactivar" })).not.toBeInTheDocument();
    expect(within(fila("camila@duoc.cl")).getByRole("button", { name: "Desactivar" })).toBeInTheDocument();
  });

  test("desactivar una cuenta pide confirmación y la envía al backend", async () => {
    const usuario = userEvent.setup();
    cambiarEstadoUsuario.mockResolvedValue({});
    renderizar({ esAdmin: true });

    await screen.findByText("camila@duoc.cl");
    await usuario.click(within(fila("camila@duoc.cl")).getByRole("button", { name: "Desactivar" }));
    expect(screen.getByText("camila@duoc.cl no podrá iniciar sesión mientras su cuenta esté desactivada.")).toBeInTheDocument();
    await usuario.click(screen.getAllByRole("button", { name: "Desactivar" }).at(-1));

    expect(cambiarEstadoUsuario).toHaveBeenCalledWith(2, false);
    expect(await screen.findByText("La cuenta de camila@duoc.cl quedó desactivada.")).toBeInTheDocument();
  });

  test("una cuenta inactiva se puede volver a activar", async () => {
    const usuario = userEvent.setup();
    cambiarEstadoUsuario.mockResolvedValue({});
    renderizar({ esAdmin: true });

    await screen.findByText("tomas@duoc.cl");
    await usuario.click(within(fila("tomas@duoc.cl")).getByRole("button", { name: "Activar" }));
    await usuario.click(screen.getAllByRole("button", { name: "Activar" }).at(-1));

    expect(cambiarEstadoUsuario).toHaveBeenCalledWith(3, true);
  });

  test("busca por texto y filtra por rol", async () => {
    const usuario = userEvent.setup();
    renderizar({ esAdmin: true });
    await screen.findByText("camila@duoc.cl");

    await usuario.type(screen.getByLabelText("Buscar usuario"), "123456785");
    expect(screen.queryByText("tomas@duoc.cl")).not.toBeInTheDocument();
    expect(screen.getByText("camila@duoc.cl")).toBeInTheDocument();

    await usuario.clear(screen.getByLabelText("Buscar usuario"));
    await usuario.selectOptions(screen.getByLabelText("Filtrar por rol"), "TRABAJADOR");
    expect(screen.getByText("tomas@duoc.cl")).toBeInTheDocument();
    expect(screen.queryByText("camila@duoc.cl")).not.toBeInTheDocument();
  });
});
