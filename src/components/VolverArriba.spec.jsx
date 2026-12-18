import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link, MemoryRouter, Route, Routes, useSearchParams } from "react-router-dom";
import VolverArriba from "./VolverArriba";

function Catalogo() {
  const [, setParametros] = useSearchParams();
  return (
    <>
      <Link to="/login">Ir al login</Link>
      <button onClick={() => setParametros({ pagina: "2" })}>Página 2</button>
    </>
  );
}

function renderizar() {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <VolverArriba />
      <Routes>
        <Route path="/" element={<Catalogo />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(window.scrollTo).mockClear();
});

describe("VolverArriba", () => {
  test("lleva la página al inicio al cambiar de ruta", async () => {
    const usuario = userEvent.setup();
    renderizar();
    vi.mocked(window.scrollTo).mockClear();

    await usuario.click(screen.getByRole("link", { name: "Ir al login" }));

    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  test("no mueve la página si solo cambian los parámetros de la misma ruta", async () => {
    const usuario = userEvent.setup();
    renderizar();
    vi.mocked(window.scrollTo).mockClear();

    await usuario.click(screen.getByRole("button", { name: "Página 2" }));

    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
