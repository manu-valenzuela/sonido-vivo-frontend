import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AlertaResultado from "./AlertaResultado";

beforeEach(() => {
  vi.mocked(Element.prototype.scrollIntoView).mockClear();
});

describe("AlertaResultado", () => {
  test("sin mensaje no muestra nada ni mueve la página", () => {
    const { container } = render(<AlertaResultado />);
    expect(container).toBeEmptyDOMElement();
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
  });

  test("muestra el error con prioridad sobre el éxito y el aviso", () => {
    render(<AlertaResultado error="Stock insuficiente" exito="Guardado" aviso="Inicia sesión" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Stock insuficiente");
    expect(screen.getByRole("alert")).toHaveClass("alert-danger");
  });

  test("muestra el éxito en verde y el aviso en azul", () => {
    const { rerender } = render(<AlertaResultado exito="Mensaje enviado" />);
    expect(screen.getByRole("alert")).toHaveClass("alert-success");
    rerender(<AlertaResultado aviso="Inicia sesión para ver tu carrito." />);
    expect(screen.getByRole("alert")).toHaveClass("alert-info");
  });

  test("desplaza la página hasta la alerta cada vez que aparece un mensaje nuevo", () => {
    const { rerender } = render(<AlertaResultado />);
    rerender(<AlertaResultado exito="Usuario creado" />);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "nearest" });

    rerender(<AlertaResultado error="El RUN ya se encuentra registrado" />);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(2);
  });

  test("solo se puede cerrar si se indica qué hacer al cerrarla", async () => {
    const usuario = userEvent.setup();
    const onCerrar = vi.fn();
    const { rerender } = render(<AlertaResultado error="Falla" />);
    expect(screen.queryByRole("button", { name: /close/i })).not.toBeInTheDocument();

    rerender(<AlertaResultado error="Falla" onCerrar={onCerrar} />);
    await usuario.click(screen.getByRole("button", { name: /close/i }));
    expect(onCerrar).toHaveBeenCalled();
  });
});
