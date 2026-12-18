import { render, screen } from "@testing-library/react";
import MiPerfil from "./MiPerfil";
import { obtenerPerfil } from "../../services/usuarioService";

vi.mock("../../services/usuarioService", () => ({ obtenerPerfil: vi.fn() }));

describe("MiPerfil", () => {
  test("muestra los datos del perfil en modo solo lectura; los vacíos aparecen como —", async () => {
    obtenerPerfil.mockResolvedValue({
      nombre: "Camila", apellidos: "Rojas", run: "123456785", email: "camila@duoc.cl", telefono: "",
      direccion: "Av. Siempre Viva 742", comunaNombre: "Cerrillos", regionNombre: "Región Metropolitana",
      rol: "CLIENTE", fechaRegistro: "2026-12-17T10:00:00",
    });
    render(<MiPerfil />);

    expect(await screen.findByText("Camila Rojas")).toBeInTheDocument();
    expect(screen.getByText("123456785")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  test("si el perfil no existe, muestra el error de la API", async () => {
    obtenerPerfil.mockRejectedValue(new Error("Perfil no encontrado"));
    render(<MiPerfil />);
    expect(await screen.findByText("Perfil no encontrado")).toBeInTheDocument();
  });
});
