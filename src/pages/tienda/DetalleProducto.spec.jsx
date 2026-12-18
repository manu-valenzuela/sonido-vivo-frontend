import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import DetalleProducto from "./DetalleProducto";
import { obtenerProducto } from "../../services/productoService";
import { formatearPrecio } from "../../utils/precio";

vi.mock("../../services/productoService", () => ({ obtenerProducto: vi.fn() }));

function renderizar(id) {
  render(
    <MemoryRouter initialEntries={[`/productos/${id}`]}>
      <Routes>
        <Route path="/productos/:id" element={<DetalleProducto onAgregar={vi.fn()} />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("DetalleProducto", () => {
  test("muestra marca, descripción, precio, stock e insignia de oferta del producto", async () => {
    vi.mocked(obtenerProducto).mockResolvedValue({
      id: "GE009", nombre: "Fender American Professional II", categoriaNombre: "Guitarras Eléctricas",
      marcaNombre: "Fender", descripcion: "Fabricada en EE.UU.", precio: 1899990, stock: 9, enOferta: true,
    });
    renderizar("GE009");

    expect(await screen.findByText("Fender American Professional II")).toBeInTheDocument();
    expect(obtenerProducto).toHaveBeenCalledWith("GE009");
    expect(screen.getByText("Marca: Fender")).toBeInTheDocument();
    expect(screen.getByText(formatearPrecio(1899990))).toBeInTheDocument();
    expect(screen.getByText("Stock disponible: 9")).toBeInTheDocument();
    expect(screen.getByText("Oferta")).toBeInTheDocument();
  });

  test("muestra de forma segura una alerta controlada si el instrumento solicitado no existe", async () => {
    vi.mocked(obtenerProducto).mockRejectedValue(new Error("Producto no encontrado"));
    renderizar("XX999");

    expect(await screen.findByText(/el instrumento solicitado no existe/i)).toBeInTheDocument();
    expect(screen.getByText("Volver al catálogo")).toBeInTheDocument();
  });
});
