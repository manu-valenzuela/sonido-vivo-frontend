import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Blog from "./Blog";
import { listarBlogs } from "../../services/blogService";

vi.mock("../../services/blogService", () => ({ listarBlogs: vi.fn() }));

function renderizar() {
  render(
    <MemoryRouter>
      <Blog />
    </MemoryRouter>
  );
}

describe("Blog", () => {
  test("lista los artículos publicados con un enlace a cada uno", async () => {
    listarBlogs.mockResolvedValue([
      { id: 3, titulo: "Home studio", resumen: "Lo básico", fecha: "2026-11-10T10:00:00", imagen: "" },
      { id: 2, titulo: "Cuidar tu guitarra", resumen: "Consejos", fecha: "2026-11-05T10:00:00", imagen: "" },
    ]);
    renderizar();

    expect(await screen.findByText("Home studio")).toBeInTheDocument();
    expect(screen.getByText("Cuidar tu guitarra")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "LEER ARTÍCULO" })[0]).toHaveAttribute("href", "/blog/3");
  });

  test("avisa cuando aún no hay artículos", async () => {
    listarBlogs.mockResolvedValue([]);
    renderizar();
    expect(await screen.findByText("Aún no hay artículos publicados.")).toBeInTheDocument();
  });
});
