import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import Checkout from "./Checkout";
import { obtenerPerfil } from "../../services/usuarioService";
import { crearVenta, registrarVentaRechazada } from "../../services/ventaService";

vi.mock("../../services/usuarioService", () => ({ obtenerPerfil: vi.fn() }));
vi.mock("../../services/ventaService", () => ({ crearVenta: vi.fn(), registrarVentaRechazada: vi.fn() }));

const perfil = {
  nombre: "Camila", apellidos: "Rojas", email: "camila@duoc.cl",
  direccion: "Av. Siempre Viva 742", comunaNombre: "Cerrillos", regionNombre: "Región Metropolitana",
};
const item = { productoId: "GE006", nombreProducto: "Fender Player", precioUnitario: 799990, cantidad: 1, subtotal: 799990 };

function PaginaDestino() {
  const { pathname, state } = useLocation();
  return <p>Destino: {pathname} {state?.mensaje}</p>;
}

function renderizar(items = [item]) {
  const carrito = { carrito: { items, total: 799990, totalItems: items.length }, recargar: vi.fn().mockResolvedValue({}) };
  render(
    <MemoryRouter initialEntries={["/checkout"]}>
      <Routes>
        <Route path="/checkout" element={<Checkout carrito={carrito} />} />
        <Route path="*" element={<PaginaDestino />} />
      </Routes>
    </MemoryRouter>
  );
  return carrito;
}

// Espera a que cargue el perfil, presiona "Pagar" y deja correr la cuenta regresiva de 5 segundos
async function pagarYEsperar() {
  await screen.findByText("Camila Rojas");
  vi.useFakeTimers();
  fireEvent.click(screen.getByRole("button", { name: /Pagar/ }));
  for (let i = 0; i < 5; i++) {
    await act(async () => vi.advanceTimersByTime(1000));
  }
  vi.useRealTimers();
}

beforeEach(() => {
  vi.clearAllMocks();
  obtenerPerfil.mockResolvedValue(perfil);
});

describe("Checkout", () => {
  test("sin productos en el carrito no permite pagar", () => {
    renderizar([]);
    expect(screen.getByText("No hay productos en tu carrito para pagar.")).toBeInTheDocument();
  });

  test("muestra el resumen del pedido y los datos de despacho del perfil", async () => {
    renderizar();
    expect(await screen.findByText("Camila Rojas")).toBeInTheDocument();
    expect(screen.getByText("Fender Player")).toBeInTheDocument();
    expect(screen.getByText("Av. Siempre Viva 742, Cerrillos, Región Metropolitana")).toBeInTheDocument();
  });

  test("al terminar la cuenta regresiva registra la venta y muestra la boleta", async () => {
    crearVenta.mockResolvedValue({ id: 2, estado: "PAGADA" });
    const carrito = renderizar();

    await pagarYEsperar();

    expect(crearVenta).toHaveBeenCalledWith({ tipoDespacho: "DOMICILIO", lugarDespacho: undefined, metodoPago: "Pago simulado" });
    expect(carrito.recargar).toHaveBeenCalled();
    expect(await screen.findByText(/Destino: \/pago-exitoso\/2/)).toBeInTheDocument();
  });

  test("envía la dirección alternativa si el cliente la escribe", async () => {
    crearVenta.mockResolvedValue({ id: 3 });
    renderizar();
    await screen.findByText("Camila Rojas");
    fireEvent.change(screen.getByLabelText("Dirección de despacho (opcional):"), { target: { value: "Los Aromos 55" } });

    await pagarYEsperar();

    expect(crearVenta).toHaveBeenCalledWith(expect.objectContaining({ lugarDespacho: "Los Aromos 55" }));
  });

  test("con retiro en tienda no envía dirección de despacho", async () => {
    crearVenta.mockResolvedValue({ id: 4 });
    renderizar();
    await screen.findByText("Camila Rojas");
    fireEvent.click(screen.getByLabelText("Retiro en tienda"));

    await pagarYEsperar();

    expect(crearVenta).toHaveBeenCalledWith({ tipoDespacho: "RETIRO_TIENDA", lugarDespacho: undefined, metodoPago: "Pago simulado" });
  });

  test("si el cliente cancela el pago, la compra se registra como rechazada", async () => {
    registrarVentaRechazada.mockResolvedValue({ id: 5, estado: "RECHAZADA" });
    renderizar();
    await screen.findByText("Camila Rojas");

    fireEvent.click(screen.getByRole("button", { name: /Pagar/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Cancelar pago" }));

    expect(await screen.findByText(/Destino: \/pago-error .*registrada como rechazada/)).toBeInTheDocument();
    expect(registrarVentaRechazada).toHaveBeenCalledWith(expect.objectContaining({ tipoDespacho: "DOMICILIO" }));
    expect(crearVenta).not.toHaveBeenCalled();
  });

  test("si no se puede registrar la cancelación, lo informa", async () => {
    registrarVentaRechazada.mockRejectedValue(new Error("servicio-ventas no responde"));
    renderizar();
    await screen.findByText("Camila Rojas");

    fireEvent.click(screen.getByRole("button", { name: /Pagar/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Cancelar pago" }));

    expect(await screen.findByText(/no se pudo registrar la compra rechazada: servicio-ventas no responde/)).toBeInTheDocument();
  });

  test("si el backend rechaza la venta (stock insuficiente), lleva a la página de error con el motivo", async () => {
    crearVenta.mockRejectedValue(new Error("Stock insuficiente para 'Fender Player'"));
    renderizar();

    await pagarYEsperar();

    expect(await screen.findByText(/Destino: \/pago-error Stock insuficiente/)).toBeInTheDocument();
  });

  test("una dirección alternativa inválida no inicia el pago", async () => {
    renderizar();
    await screen.findByText("Camila Rojas");
    fireEvent.change(screen.getByLabelText("Dirección de despacho (opcional):"), { target: { value: "<script>" } });
    fireEvent.click(screen.getByRole("button", { name: /Pagar/ }));
    expect(screen.queryByText(/Procesando pago/)).not.toBeInTheDocument();
  });

  test("valida la dirección alternativa al salir del campo y quita la alerta al corregirla", async () => {
    renderizar();
    await screen.findByText("Camila Rojas");
    const direccion = screen.getByLabelText("Dirección de despacho (opcional):");

    fireEvent.change(direccion, { target: { value: "<script>" } });
    expect(screen.queryByText("La dirección contiene caracteres no permitidos")).not.toBeInTheDocument();
    fireEvent.blur(direccion);
    expect(screen.getByText("La dirección contiene caracteres no permitidos")).toBeInTheDocument();

    fireEvent.change(direccion, { target: { value: "Los Aromos 55" } });
    expect(screen.queryByText("La dirección contiene caracteres no permitidos")).not.toBeInTheDocument();
  });
});
