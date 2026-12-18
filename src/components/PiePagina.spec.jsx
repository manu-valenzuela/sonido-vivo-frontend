import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import PiePagina from "./PiePagina";
import { VIDEO_AFINAR_GUITARRA } from "../utils/enlaces";

describe("PiePagina", () => {
  test("el enlace del video abre el modal con el video de afinación", async () => {
    render(<MemoryRouter><PiePagina /></MemoryRouter>);
    expect(screen.queryByTitle("Cómo afinar tu guitarra")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Cómo afinar tu guitarra" }));

    expect(screen.getByTitle("Cómo afinar tu guitarra")).toHaveAttribute("src", VIDEO_AFINAR_GUITARRA);
  });
});
