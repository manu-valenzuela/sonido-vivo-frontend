// Fondo de página con una imagen oscurecida, que toca la navegación y el pie de página.
// La página solo indica la imagen; el aspecto (capa oscura, encuadre, fondo fijo) está en index.css.
function FondoImagen({ imagen, children }) {
  return (
    <div className="fondo-imagen fondo-completo py-4" style={{ "--imagen-fondo": `url(${imagen})` }}>
      {children}
    </div>
  );
}

export default FondoImagen;
