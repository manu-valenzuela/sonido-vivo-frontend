import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Paginacion from "./Paginacion";

beforeEach(() => {
  vi.mocked(Element.prototype.scrollIntoView).mockClear();
});

describe("Paginacion", () => {
  test("con una sola página muestra los datos sin controles", () => {
    render(<Paginacion paginaActual={1} totalPaginas={1} onCambiar={vi.fn()}><p>Lista</p></Paginacion>);
    expect(screen.getByText("Lista")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "2" })).not.toBeInTheDocument();
  });

  test("al cambiar de página avisa la página elegida y lleva la vista al inicio de los datos", async () => {
    const usuario = userEvent.setup();
    const onCambiar = vi.fn();
    render(<Paginacion paginaActual={1} totalPaginas={3} onCambiar={onCambiar}><p>Lista</p></Paginacion>);

    await usuario.click(screen.getByRole("button", { name: "2" }));

    expect(onCambiar).toHaveBeenCalledWith(2);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
  });
});
