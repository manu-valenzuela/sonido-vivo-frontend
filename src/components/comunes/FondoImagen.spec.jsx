import { render, screen } from "@testing-library/react";
import FondoImagen from "./FondoImagen";

describe("FondoImagen", () => {
  test("muestra el contenido sobre el fondo y entrega la imagen como variable CSS", () => {
    render(
      <FondoImagen imagen="/img/fondo.jpg">
        <p>Contenido de la página</p>
      </FondoImagen>
    );
    const fondo = screen.getByText("Contenido de la página").parentElement;

    expect(fondo).toHaveClass("fondo-imagen", "fondo-completo");
    expect(fondo.style.getPropertyValue("--imagen-fondo")).toBe("url(/img/fondo.jpg)");
  });
});
