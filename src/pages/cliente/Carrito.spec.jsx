import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Carrito from "./Carrito";
import { formatearPrecio } from "../../utils/precio";

const item = { productoId: "GE006", nombreProducto: "Fender Player Stratocaster", precioUnitario: 799990, cantidad: 2, subtotal: 1599980 };

function crearCarrito(cambios = {}) {
  return {
    carrito: { items: [item], total: 1599980, totalItems: 2 },
    error: "",
    cambiarCantidad: vi.fn().mockResolvedValue({}),
    eliminarProducto: vi.fn().mockResolvedValue({}),
    vaciar: vi.fn().mockResolvedValue({}),
    ...cambios,
  };
}

function renderizar(carrito) {
  render(
    <MemoryRouter>
      <Carrito carrito={carrito} />
    </MemoryRouter>
  );
}

describe("Carrito", () => {
  test("sin productos invita a volver al catálogo", () => {
    renderizar(crearCarrito({ carrito: { items: [], total: 0, totalItems: 0 } }));
    expect(screen.getByText("Tu carrito está vacío :(")).toBeInTheDocument();
  });

  test("muestra cada producto con su subtotal y el total a pagar", () => {
    renderizar(crearCarrito());
    expect(screen.getByText("Fender Player Stratocaster")).toBeInTheDocument();
    expect(screen.getByText(`Total: ${formatearPrecio(1599980)}`)).toBeInTheDocument();
  });

  test("los botones + y − cambian la cantidad de a una unidad", async () => {
    const usuario = userEvent.setup();
    const carrito = crearCarrito();
    renderizar(carrito);

    await usuario.click(screen.getByRole("button", { name: "+" }));
    expect(carrito.cambiarCantidad).toHaveBeenCalledWith("GE006", 3);
    await usuario.click(screen.getByRole("button", { name: "−" }));
    expect(carrito.cambiarCantidad).toHaveBeenCalledWith("GE006", 1);
  });

  test("con una sola unidad no se puede bajar la cantidad (se usa Eliminar)", () => {
    renderizar(crearCarrito({ carrito: { items: [{ ...item, cantidad: 1 }], total: 799990, totalItems: 1 } }));
    expect(screen.getByRole("button", { name: "−" })).toBeDisabled();
  });

  test("permite quitar un producto y vaciar el carrito", async () => {
    const usuario = userEvent.setup();
    const carrito = crearCarrito();
    renderizar(carrito);

    await usuario.click(screen.getByRole("button", { name: "Eliminar" }));
    expect(carrito.eliminarProducto).toHaveBeenCalledWith("GE006");
    await usuario.click(screen.getByRole("button", { name: "Vaciar carrito" }));
    expect(carrito.vaciar).toHaveBeenCalled();
  });

  test("si la API rechaza el cambio (por ejemplo, sin stock), muestra el motivo", async () => {
    const usuario = userEvent.setup();
    renderizar(crearCarrito({ cambiarCantidad: vi.fn().mockRejectedValue(new Error("Stock insuficiente para 'Fender Player'")) }));

    await usuario.click(screen.getByRole("button", { name: "+" }));

    expect(await screen.findByText("Stock insuficiente para 'Fender Player'")).toBeInTheDocument();
  });
});
