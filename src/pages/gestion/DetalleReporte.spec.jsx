import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import DetalleReporte from "./DetalleReporte";
import { obtenerReporte } from "../../services/reporteService";
import { formatearMonto } from "../../utils/precio";

vi.mock("../../services/reporteService", () => ({ obtenerReporte: vi.fn() }));

function renderizar() {
  render(
    <MemoryRouter initialEntries={["/admin/reportes/1"]}>
      <Routes>
        <Route path="/admin/reportes/:id" element={<DetalleReporte base="/admin" />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("DetalleReporte", () => {
  test("muestra las métricas de ventas, inventario y usuarios del reporte", async () => {
    obtenerReporte.mockResolvedValue({
      id: 1, titulo: "Reporte general", fechaEmision: "2026-12-17T10:00:00", emitidoPor: "admin@duoc.cl",
      fechaInicio: null, fechaFin: null, montoTotalVentas: 799990, cantidadVentasValidas: 1,
      cantidadVentasAnuladas: 1, cantidadVentasRechazadas: 1, ventasDespachoCantidad: 0, ventasDespachoMonto: 0,
      ventasRetiroCantidad: 1, ventasRetiroMonto: 799990, totalProductosCatalogo: 341, totalUnidadesStock: 5000,
      valorTotalInventario: 123456789, cantidadBajoStock: 1, cantidadSinStock: 1, totalUsuarios: 3,
      usuariosPorRol: { ADMINISTRADOR: 1, TRABAJADOR: 1, CLIENTE: 1 },
      productosBajoStock: [{ id: "AC033", nombre: "Soporte de teclado", precio: 49990, stock: 1 }],
      productosSinStock: [{ id: "AC030", nombre: "Cable de parcheo", precio: 12990, stock: 0 }],
    });
    renderizar();

    expect(await screen.findByRole("heading", { name: "Reporte general" })).toBeInTheDocument();
    expect(obtenerReporte).toHaveBeenCalledWith("1");
    expect(screen.getAllByText(formatearMonto(799990)).length).toBeGreaterThan(0);
    expect(screen.getByText("1 / 1")).toBeInTheDocument();
    expect(screen.getByText("Soporte de teclado")).toBeInTheDocument();
    expect(screen.getByText("Cable de parcheo")).toBeInTheDocument();
    expect(screen.getByText("TRABAJADOR")).toBeInTheDocument();
  });

  test("si el reporte no existe, muestra el error", async () => {
    obtenerReporte.mockRejectedValue(new Error("Reporte no encontrado con ID: 1"));
    renderizar();
    expect(await screen.findByText("Reporte no encontrado con ID: 1")).toBeInTheDocument();
  });
});
