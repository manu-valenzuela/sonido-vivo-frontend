import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import RutaProtegida from "./RutaProtegida";

function PantallaLogin() {
  const { state } = useLocation();
  return (
    <>
      <p>Volver a: {state?.desde}</p>
      <p>Aviso: {state?.mensaje}</p>
    </>
  );
}

function renderizar(sesion, login = <p>Pantalla de login</p>, mensaje) {
  render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route element={<RutaProtegida sesion={sesion} roles={["ADMINISTRADOR"]} mensaje={mensaje} />}>
          <Route path="/admin" element={<p>Panel administrador</p>} />
        </Route>
        <Route path="/login" element={login} />
        <Route path="/" element={<p>Inicio</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("RutaProtegida", () => {
  test("sin sesión redirige al login", () => {
    renderizar(null);
    expect(screen.getByText("Pantalla de login")).toBeInTheDocument();
  });
  test("con un rol no permitido redirige al inicio", () => {
    renderizar({ email: "ana@gmail.com", rol: "CLIENTE" });
    expect(screen.getByText("Inicio")).toBeInTheDocument();
  });
  test("con el rol permitido muestra la página", () => {
    renderizar({ email: "admin@duoc.cl", rol: "ADMINISTRADOR" });
    expect(screen.getByText("Panel administrador")).toBeInTheDocument();
  });

  test("sin sesión envía al login la página de origen y un aviso genérico", () => {
    renderizar(null, <PantallaLogin />);
    expect(screen.getByText("Volver a: /admin")).toBeInTheDocument();
    expect(screen.getByText("Aviso: Inicia sesión para continuar.")).toBeInTheDocument();
  });

  test("puede enviar un aviso propio de la página", () => {
    renderizar(null, <PantallaLogin />, "Inicia sesión para ver tu carrito.");
    expect(screen.getByText("Aviso: Inicia sesión para ver tu carrito.")).toBeInTheDocument();
  });
});
