// Título de las páginas del panel. Las acciones (por ejemplo, "Nuevo usuario") van a la derecha.
function TituloPanel({ titulo, subtitulo, children }) {
  return (
    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
      <div>
        <h1 className="h3 fw-bold mb-0">{titulo}</h1>
        {subtitulo && <p className="text-muted mb-0 mt-1">{subtitulo}</p>}
      </div>
      {children}
    </div>
  );
}

export default TituloPanel;
