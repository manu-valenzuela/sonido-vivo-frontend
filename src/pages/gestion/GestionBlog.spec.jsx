import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import GestionBlog from "./GestionBlog";
import { eliminarBlog, listarBlogs } from "../../services/blogService";

vi.mock("../../services/blogService", () => ({ listarBlogs: vi.fn(), eliminarBlog: vi.fn() }));

function renderizar(esAdmin) {
  render(
    <MemoryRouter>
      <GestionBlog base="/trabajador" esAdmin={esAdmin} />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  listarBlogs.mockResolvedValue([{ id: 3, titulo: "Home studio", fecha: "2026-11-10T10:00:00" }]);
});

describe("GestionBlog", () => {
  test("el trabajador puede crear y editar artículos, pero no eliminarlos", async () => {
    renderizar(false);
    await screen.findByText("Home studio");

    expect(screen.getByRole("button", { name: /Nuevo artículo/ })).toHaveAttribute("href", "/trabajador/blog/nuevo");
    expect(screen.getByRole("button", { name: "Editar" })).toHaveAttribute("href", "/trabajador/blog/3/editar");
    expect(screen.queryByRole("button", { name: "Eliminar" })).not.toBeInTheDocument();
  });

  test("el administrador elimina un artículo con confirmación", async () => {
    const usuario = userEvent.setup();
    eliminarBlog.mockResolvedValue(null);
    renderizar(true);

    await usuario.click(await screen.findByRole("button", { name: "Eliminar" }));
    await usuario.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" }));

    expect(eliminarBlog).toHaveBeenCalledWith(3);
    expect(await screen.findByText('Artículo "Home studio" eliminado.')).toBeInTheDocument();
  });

  test("avisa cuando aún no hay artículos", async () => {
    listarBlogs.mockResolvedValue([]);
    renderizar(false);
    expect(await screen.findByText("Aún no hay artículos.")).toBeInTheDocument();
  });
});
