import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import GestionReportes from "./GestionReportes";
import { eliminarReporte, generarReporte, listarReportes } from "../../services/reporteService";

vi.mock("../../services/reporteService", () => ({ generarReporte: vi.fn(), listarReportes: vi.fn(), eliminarReporte: vi.fn() }));

function renderizar() {
  render(
    <MemoryRouter initialEntries={["/admin/reportes"]}>
      <Routes>
        <Route path="/admin/reportes" element={<GestionReportes base="/admin" />} />
        <Route path="/admin/reportes/:id" element={<p>Detalle del reporte</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  listarReportes.mockResolvedValue([
    { id: 1, titulo: "Reporte general", fechaEmision: "2026-12-17T10:00:00", emitidoPor: "admin@duoc.cl", fechaInicio: null, fechaFin: null },
  ]);
});

describe("GestionReportes", () => {
  test("genera un reporte del período indicado y abre su detalle", async () => {
    const usuario = userEvent.setup();
    generarReporte.mockResolvedValue({ id: 2 });
    renderizar();

    await usuario.type(screen.getByLabelText("Título (opcional)"), "Noviembre");
    await usuario.type(screen.getByLabelText("Desde (opcional)"), "2026-11-01");
    await usuario.type(screen.getByLabelText("Hasta (opcional)"), "2026-11-30");
    await usuario.click(screen.getByRole("button", { name: "Generar reporte" }));

    expect(generarReporte).toHaveBeenCalledWith({ titulo: "Noviembre", fechaInicio: "2026-11-01", fechaFin: "2026-11-30" });
    expect(await screen.findByText("Detalle del reporte")).toBeInTheDocument();
  });

  test("sin fechas genera el reporte de todo el historial", async () => {
    const usuario = userEvent.setup();
    generarReporte.mockResolvedValue({ id: 3 });
    renderizar();

    await usuario.click(screen.getByRole("button", { name: "Generar reporte" }));

    expect(generarReporte).toHaveBeenCalledWith({ titulo: undefined, fechaInicio: undefined, fechaFin: undefined });
  });

  test("no genera un reporte si la fecha de término es anterior a la de inicio", async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.type(screen.getByLabelText("Desde (opcional)"), "2026-12-31");
    await usuario.type(screen.getByLabelText("Hasta (opcional)"), "2026-01-01");
    await usuario.click(screen.getByRole("button", { name: "Generar reporte" }));

    expect(screen.getByText("La fecha de término no puede ser anterior a la de inicio")).toBeInTheDocument();
    expect(generarReporte).not.toHaveBeenCalled();
  });

  test("si un servicio fuente falla, muestra el error del backend", async () => {
    const usuario = userEvent.setup();
    generarReporte.mockRejectedValue(new Error("No se pudo consultar servicio-ventas"));
    renderizar();

    await usuario.click(screen.getByRole("button", { name: "Generar reporte" }));

    expect(await screen.findByText("No se pudo consultar servicio-ventas")).toBeInTheDocument();
  });

  test("muestra el historial y elimina un reporte con confirmación", async () => {
    const usuario = userEvent.setup();
    eliminarReporte.mockResolvedValue(null);
    renderizar();

    expect(await screen.findByText("Todo el historial")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Eliminar" }));
    await usuario.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" }));

    expect(eliminarReporte).toHaveBeenCalledWith(1);
    expect(await screen.findByText("Reporte #1 eliminado.")).toBeInTheDocument();
  });

  test("avisa del rango invertido al salir del campo de término", async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.type(screen.getByLabelText("Desde (opcional)"), "2026-12-31");
    await usuario.type(screen.getByLabelText("Hasta (opcional)"), "2026-01-01");
    expect(screen.queryByText("La fecha de término no puede ser anterior a la de inicio")).not.toBeInTheDocument();
    await usuario.tab();

    expect(screen.getByText("La fecha de término no puede ser anterior a la de inicio")).toBeInTheDocument();
  });
});
