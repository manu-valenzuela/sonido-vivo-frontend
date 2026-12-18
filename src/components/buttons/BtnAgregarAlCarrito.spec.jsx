import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import BtnAgregarAlCarrito from "./BtnAgregarAlCarrito";

const guitarra = { id: "GE001", nombre: "Guitarra Eléctrica Squier", precio: 249990, stock: 5 };

function renderizar(producto, onAgregar) {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<BtnAgregarAlCarrito producto={producto} onAgregar={onAgregar} />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("BtnAgregarAlCarrito", () => {
  test("redirige al login si se intenta agregar al carrito sin sesión iniciada", async () => {
    const usuario = userEvent.setup();
    const onAgregar = vi.fn().mockRejectedValue(Object.assign(new Error("Debes iniciar sesión"), { estado: 401 }));
    renderizar(guitarra, onAgregar);

    await usuario.click(screen.getByRole("button", { name: /agregar al carrito/i }));

    expect(onAgregar).toHaveBeenCalledWith(guitarra);
    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
  });

  test("confirma cuando el producto se agregó", async () => {
    const usuario = userEvent.setup();
    renderizar(guitarra, vi.fn().mockResolvedValue({}));
    await usuario.click(screen.getByRole("button", { name: /agregar al carrito/i }));
    expect(await screen.findByRole("button", { name: "✓ Agregado" })).toBeInTheDocument();
  });

  test("avisa si la API rechaza el producto, por ejemplo por stock insuficiente", async () => {
    const usuario = userEvent.setup();
    renderizar(guitarra, vi.fn().mockRejectedValue(Object.assign(new Error("Stock insuficiente"), { estado: 400 })));
    await usuario.click(screen.getByRole("button", { name: /agregar al carrito/i }));
    expect(await screen.findByRole("button", { name: "No se pudo agregar" })).toBeInTheDocument();
  });

  test("un producto sin stock no se puede agregar", () => {
    renderizar({ ...guitarra, stock: 0 }, vi.fn());
    expect(screen.getByRole("button", { name: "Producto agotado" })).toBeDisabled();
  });
});
