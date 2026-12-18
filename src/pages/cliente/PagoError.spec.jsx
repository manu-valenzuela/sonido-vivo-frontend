import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import PagoError from "./PagoError";

function CheckoutDestino() {
  const { state } = useLocation();
  return <p>Checkout destino: {state?.datosDespacho?.lugarDespacho}</p>;
}

function renderizar(state) {
  render(
    <MemoryRouter initialEntries={[{ pathname: "/pago-error", state }]}>
      <Routes>
        <Route path="/pago-error" element={<PagoError />} />
        <Route path="/checkout" element={<CheckoutDestino />} />
        <Route path="/carrito" element={<p>Carrito</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("PagoError", () => {
  test("muestra el mensaje por defecto si no recibe estado", () => {
    renderizar(null);
    expect(screen.getByText("Transacción no completada")).toBeInTheDocument();
    expect(screen.getByText("No pudimos procesar tu pago. Inténtalo nuevamente.")).toBeInTheDocument();
  });

  test("muestra el mensaje de error y precarga los datos de despacho recibidos", () => {
    renderizar({
      mensaje: "Fondos insuficientes",
      perfil: { nombre: "Camila", apellidos: "Fuentes", email: "camila@duoc.cl", direccion: "Av. Central 100" },
      datosDespacho: { tipoDespacho: "DOMICILIO", lugarDespacho: "Av. Prat 123" },
    });

    expect(screen.getByText("Fondos insuficientes")).toBeInTheDocument();
    expect(screen.getByText("Camila Fuentes")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Av. Prat 123")).toBeInTheDocument();
  });

  test("permite editar la dirección y reintentar el pago hacia checkout", () => {
    renderizar({
      mensaje: "Pago cancelado",
      datosDespacho: { tipoDespacho: "DOMICILIO", lugarDespacho: "Av. Prat 123" },
    });

    const campoDireccion = screen.getByDisplayValue("Av. Prat 123");
    fireEvent.change(campoDireccion, { target: { value: "Av. Providencia 456" } });
    fireEvent.click(screen.getByRole("button", { name: "Reintentar pago" }));

    expect(screen.getByText("Checkout destino: Av. Providencia 456")).toBeInTheDocument();
  });

  test("valida la dirección al salir del campo y no reintenta si es inválida", () => {
    renderizar({ datosDespacho: { tipoDespacho: "DOMICILIO", lugarDespacho: "" } });
    const direccion = screen.getByLabelText("Dirección de despacho (opcional):");

    fireEvent.change(direccion, { target: { value: "<b>" } });
    fireEvent.blur(direccion);
    expect(screen.getByText("La dirección contiene caracteres no permitidos")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reintentar pago" }));
    expect(screen.queryByText(/Checkout destino/)).not.toBeInTheDocument();

    fireEvent.change(direccion, { target: { value: "Av. Prat 123" } });
    expect(screen.queryByText("La dirección contiene caracteres no permitidos")).not.toBeInTheDocument();
  });
});
