import { render, screen } from "@testing-library/react";
import TituloPanel from "./TituloPanel";

describe("TituloPanel", () => {
  test("muestra el título como encabezado principal de la página", () => {
    render(<TituloPanel titulo="Ventas" />);
    expect(screen.getByRole("heading", { level: 1, name: "Ventas" })).toBeInTheDocument();
  });

  test("muestra el subtítulo y las acciones cuando se indican", () => {
    render(
      <TituloPanel titulo="Usuarios" subtitulo="3 cuentas registradas">
        <button>Nuevo usuario</button>
      </TituloPanel>
    );
    expect(screen.getByText("3 cuentas registradas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nuevo usuario" })).toBeInTheDocument();
  });
});
