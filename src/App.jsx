import Navegacion from "./components/Navegacion";
import VolverArriba from "./components/VolverArriba";
import PiePagina from "./components/PiePagina";
import RutasApp from "./routes/RutasApp";
import useSesion from "./hooks/useSesion";
import useCarrito from "./hooks/useCarrito";

function App() {
  const { sesion, iniciarSesion, cerrarSesion } = useSesion();
  const carrito = useCarrito(sesion);

  return (
    <>
      <VolverArriba />
      <Navegacion sesion={sesion} totalItemsCarrito={carrito.carrito.totalItems} onCerrarSesion={cerrarSesion} />
      <main className="">
        <RutasApp sesion={sesion} onIniciarSesion={iniciarSesion} carrito={carrito} />
      </main>
      <PiePagina />
    </>
  );
}

export default App;
