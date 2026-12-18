import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ModalVideo from "./ModalVideo";

const URL_VIDEO = "https://www.youtube-nocookie.com/embed/abc123";

describe("ModalVideo", () => {
  test("abierto muestra el título y el video", () => {
    render(<ModalVideo mostrar titulo="Cómo afinar tu guitarra" urlVideo={URL_VIDEO} onCerrar={() => {}} />);
    expect(screen.getByText("Cómo afinar tu guitarra", { selector: ".modal-title" })).toBeInTheDocument();
    expect(screen.getByTitle("Cómo afinar tu guitarra")).toHaveAttribute("src", URL_VIDEO);
  });

  test("cerrado no muestra el video", () => {
    render(<ModalVideo mostrar={false} titulo="Cómo afinar tu guitarra" urlVideo={URL_VIDEO} onCerrar={() => {}} />);
    expect(screen.queryByTitle("Cómo afinar tu guitarra")).not.toBeInTheDocument();
  });

  test("el botón cerrar avisa al componente padre", async () => {
    const onCerrar = vi.fn();
    render(<ModalVideo mostrar titulo="Cómo afinar tu guitarra" urlVideo={URL_VIDEO} onCerrar={onCerrar} />);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onCerrar).toHaveBeenCalledTimes(1);
  });
});
