import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import DetalleBlog from "./DetalleBlog";
import { obtenerBlog } from "../../services/blogService";

vi.mock("../../services/blogService", () => ({ obtenerBlog: vi.fn() }));

function renderizar(id) {
  render(
    <MemoryRouter initialEntries={[`/blog/${id}`]}>
      <Routes>
        <Route path="/blog/:id" element={<DetalleBlog />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("DetalleBlog", () => {
  test("muestra el artículo completo: título, párrafos, subtítulos y cita", async () => {
    obtenerBlog.mockResolvedValue({
      id: 3, titulo: "Home studio", fecha: "2026-11-10T10:00:00", imagen: "", cita: "Conoce tus equipos.",
      parrafo1: "Primer párrafo.", subtitulo1: "Interfaz de audio", parrafo2: "Segundo párrafo.",
      subtitulo2: "Monitores", parrafo3: "Tercer párrafo.",
    });
    renderizar(3);

    expect(await screen.findByRole("heading", { name: "Home studio" })).toBeInTheDocument();
    expect(obtenerBlog).toHaveBeenCalledWith("3");
    expect(screen.getByText("Interfaz de audio")).toBeInTheDocument();
    expect(screen.getByText("Conoce tus equipos.")).toBeInTheDocument();
    expect(screen.getByText("Tercer párrafo.")).toBeInTheDocument();
  });

  test("si el artículo no existe, lo informa y ofrece volver al blog", async () => {
    obtenerBlog.mockRejectedValue(new Error("Artículo de blog no encontrado con ID: 99"));
    renderizar(99);

    expect(await screen.findByText("Artículo no encontrado.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "← Volver al blog" })).toHaveAttribute("href", "/blog");
  });
});
