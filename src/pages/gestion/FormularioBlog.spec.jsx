import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import FormularioBlog from "./FormularioBlog";
import { actualizarBlog, crearBlog, obtenerBlog } from "../../services/blogService";

vi.mock("../../services/blogService", () => ({ obtenerBlog: vi.fn(), crearBlog: vi.fn(), actualizarBlog: vi.fn() }));

const articulo = {
  titulo: "Cuidar tus cuerdas", resumen: "Consejos simples.", imagen: "https://img/cuerdas.jpg",
  parrafo1: "Limpia después de tocar.", subtitulo1: "Limpieza", parrafo2: "Usa un paño seco.",
  cita: "Cuerdas limpias, sonido vivo.", subtitulo2: "Cambio", parrafo3: "Cámbialas a tiempo.",
};
const ETIQUETAS = {
  titulo: "Título", resumen: "Resumen", imagen: "URL de la imagen", parrafo1: "Párrafo 1", subtitulo1: "Subtítulo 1",
  parrafo2: "Párrafo 2", cita: "Cita destacada", subtitulo2: "Subtítulo 2", parrafo3: "Párrafo 3",
};

function renderizar(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/admin/blog/nuevo" element={<FormularioBlog base="/admin" />} />
        <Route path="/admin/blog/:id/editar" element={<FormularioBlog base="/admin" />} />
        <Route path="/admin/blog" element={<p>Lista del blog</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => vi.clearAllMocks());

describe("FormularioBlog", () => {
  test("publica un artículo completo y vuelve a la lista", async () => {
    const usuario = userEvent.setup();
    crearBlog.mockResolvedValue({ id: 4 });
    renderizar("/admin/blog/nuevo");

    Object.entries(ETIQUETAS).forEach(([campo, etiqueta]) => {
      fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: articulo[campo] } });
    });
    expect(screen.getByAltText("Vista previa")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(crearBlog).toHaveBeenCalledWith(articulo);
    expect(await screen.findByText("Lista del blog")).toBeInTheDocument();
  });

  test("exige todos los campos y una URL válida para la imagen", async () => {
    const usuario = userEvent.setup();
    renderizar("/admin/blog/nuevo");

    fireEvent.change(screen.getByLabelText("URL de la imagen"), { target: { value: "imagen.jpg" } });
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(screen.getByText("El título es obligatorio")).toBeInTheDocument();
    expect(screen.getByText("La imagen debe ser una URL (http, https o una ruta que empiece con /)")).toBeInTheDocument();
    expect(crearBlog).not.toHaveBeenCalled();
  });

  test("al editar carga el artículo y guarda los cambios", async () => {
    const usuario = userEvent.setup();
    obtenerBlog.mockResolvedValue({ id: 4, fecha: "2026-12-17T10:00:00", ...articulo });
    actualizarBlog.mockResolvedValue({});
    renderizar("/admin/blog/4/editar");

    await waitFor(() => expect(screen.getByLabelText("Título")).toHaveValue("Cuidar tus cuerdas"));
    fireEvent.change(screen.getByLabelText("Título"), { target: { value: "Cuida tus cuerdas" } });
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(actualizarBlog).toHaveBeenCalledWith("4", { ...articulo, titulo: "Cuida tus cuerdas" });
  });

  test("muestra el error si el artículo no existe o si el backend lo rechaza", async () => {
    obtenerBlog.mockRejectedValue(new Error("Artículo de blog no encontrado con ID: 99"));
    renderizar("/admin/blog/99/editar");
    expect(await screen.findByText("Artículo de blog no encontrado con ID: 99")).toBeInTheDocument();
  });

  test("si el backend rechaza la publicación, muestra su mensaje y no sale del formulario", async () => {
    const usuario = userEvent.setup();
    crearBlog.mockRejectedValue(new Error("No se poseen permisos para realizar esta operación"));
    renderizar("/admin/blog/nuevo");

    Object.entries(ETIQUETAS).forEach(([campo, etiqueta]) => {
      fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: articulo[campo] } });
    });
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("No se poseen permisos para realizar esta operación")).toBeInTheDocument();
  });

  test("al editar, los campos cargados no muestran alertas hasta que el usuario los cambia", async () => {
    obtenerBlog.mockResolvedValue({ id: 4, fecha: "2026-12-17T10:00:00", ...articulo });
    renderizar("/admin/blog/4/editar");
    await waitFor(() => expect(screen.getByLabelText("Título")).toHaveValue("Cuidar tus cuerdas"));

    fireEvent.blur(screen.getByLabelText("Título"));
    expect(screen.queryByText("El título es obligatorio")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("URL de la imagen"), { target: { value: "imagen.jpg" } });
    fireEvent.blur(screen.getByLabelText("URL de la imagen"));
    expect(screen.getByText("La imagen debe ser una URL (http, https o una ruta que empiece con /)")).toBeInTheDocument();
  });
});
