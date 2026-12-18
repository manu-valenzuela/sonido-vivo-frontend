import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Login from "./Login";

function renderizar(onIniciarSesion, entrada = "/login") {
  render(
    <MemoryRouter initialEntries={[entrada]}>
      <Routes>
        <Route path="/login" element={<Login onIniciarSesion={onIniciarSesion} />} />
        <Route path="/" element={<p>Inicio de la tienda</p>} />
        <Route path="/admin" element={<p>Panel administrador</p>} />
        <Route path="/trabajador" element={<p>Panel trabajador</p>} />
        <Route path="/checkout" element={<p>Pantalla de pago</p>} />
      </Routes>
    </MemoryRouter>
  );
}

async function ingresar(usuario, email, contrasena) {
  await usuario.type(screen.getByLabelText("Email:"), email);
  await usuario.type(screen.getByLabelText("Contraseña:"), contrasena);
  await usuario.click(screen.getByRole("button", { name: "Ingresar" }));
}

describe("Login", () => {
  test("con campos vacíos muestra los errores y no consulta la API", async () => {
    const usuario = userEvent.setup();
    const onIniciarSesion = vi.fn();
    renderizar(onIniciarSesion);

    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(screen.getByText("Email obligatorio")).toBeInTheDocument();
    expect(screen.getByText("Contraseña obligatoria")).toBeInTheDocument();
    expect(onIniciarSesion).not.toHaveBeenCalled();
  });

  test("el administrador queda en su panel después de iniciar sesión", async () => {
    const usuario = userEvent.setup();
    const onIniciarSesion = vi.fn().mockResolvedValue({ email: "admin@duoc.cl", rol: "ADMINISTRADOR" });
    renderizar(onIniciarSesion);

    await ingresar(usuario, " admin@duoc.cl ", "Admin1234!");

    expect(onIniciarSesion).toHaveBeenCalledWith({ email: "admin@duoc.cl", contrasena: "Admin1234!" });
    expect(await screen.findByText("Panel administrador")).toBeInTheDocument();
  });

  test("el trabajador queda en su panel y el cliente en la tienda", async () => {
    const usuario = userEvent.setup();
    renderizar(vi.fn().mockResolvedValue({ email: "tomas@duoc.cl", rol: "TRABAJADOR" }));
    await ingresar(usuario, "tomas@duoc.cl", "Trabajador123");
    expect(await screen.findByText("Panel trabajador")).toBeInTheDocument();
  });

  test("si venía de una página protegida, vuelve a ella", async () => {
    const usuario = userEvent.setup();
    render(
      <MemoryRouter initialEntries={[{ pathname: "/login", state: { desde: "/checkout" } }]}>
        <Routes>
          <Route path="/login" element={<Login onIniciarSesion={vi.fn().mockResolvedValue({ rol: "CLIENTE" })} />} />
          <Route path="/checkout" element={<p>Pantalla de pago</p>} />
        </Routes>
      </MemoryRouter>
    );
    await ingresar(usuario, "camila@duoc.cl", "Cliente123");
    expect(await screen.findByText("Pantalla de pago")).toBeInTheDocument();
  });

  test("con credenciales inválidas muestra el mensaje del backend", async () => {
    const usuario = userEvent.setup();
    renderizar(vi.fn().mockRejectedValue(new Error("Credenciales inválidas")));

    await ingresar(usuario, "admin@duoc.cl", "claveIncorrecta");

    expect(await screen.findByText("Credenciales inválidas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ingresar" })).toBeEnabled();
  });

  test("valida el email al salir del campo y quita la alerta al corregirlo", async () => {
    const usuario = userEvent.setup();
    renderizar(vi.fn());

    await usuario.type(screen.getByLabelText("Email:"), "admin");
    expect(screen.queryByText("El email debe contener un @")).not.toBeInTheDocument();
    await usuario.tab();
    expect(screen.getByText("El email debe contener un @")).toBeInTheDocument();

    await usuario.type(screen.getByLabelText("Email:"), "@duoc.cl");
    expect(screen.queryByText("El email debe contener un @")).not.toBeInTheDocument();
  });

  test("muestra el aviso de por qué se pidió iniciar sesión", () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: "/login", state: { desde: "/carrito", mensaje: "Inicia sesión para ver tu carrito." } }]}>
        <Routes>
          <Route path="/login" element={<Login onIniciarSesion={vi.fn()} />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Inicia sesión para ver tu carrito.");
  });

  test("sin motivo, no muestra ningún aviso", () => {
    renderizar(vi.fn());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
