import { actualizarBlog, crearBlog, eliminarBlog, listarBlogs, obtenerBlog } from "./blogService";
import { solicitar } from "./apiCliente";

vi.mock("./apiCliente", () => ({ solicitar: vi.fn().mockResolvedValue({}) }));

const URL = import.meta.env.VITE_BLOG_API_URL;

beforeEach(() => {
  solicitar.mockClear();
});

describe("blogService", () => {
  test("lista los artículos", async () => {
    await listarBlogs();
    expect(solicitar).toHaveBeenCalledWith(URL, "/blog");
  });

  test("consulta un artículo", async () => {
    await obtenerBlog(4);
    expect(solicitar).toHaveBeenCalledWith(URL, "/blog/4");
  });

  test("crea un artículo", async () => {
    await crearBlog({ titulo: "Cuerdas" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/blog", { method: "POST", body: { titulo: "Cuerdas" } });
  });

  test("actualiza un artículo", async () => {
    await actualizarBlog(4, { titulo: "Cuerdas" });
    expect(solicitar).toHaveBeenCalledWith(URL, "/blog/4", { method: "PUT", body: { titulo: "Cuerdas" } });
  });

  test("elimina un artículo", async () => {
    await eliminarBlog(4);
    expect(solicitar).toHaveBeenCalledWith(URL, "/blog/4", { method: "DELETE" });
  });
});
