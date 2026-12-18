// Secciones del menú lateral de cada panel
export function seccionesGestion(base) {
  return [
    { ruta: base, texto: "Resumen", exacta: true },
    { ruta: `${base}/ventas`, texto: "Ventas" },
    { ruta: `${base}/boletas`, texto: "Boletas" },
    { ruta: `${base}/inventario`, texto: "Inventario" },
    { ruta: `${base}/mensajes`, texto: "Mensajes" },
    { ruta: `${base}/blog`, texto: "Blog" },
    { ruta: `${base}/usuarios`, texto: "Usuarios" },
  ];
}

// El administrador ve las mismas secciones más las exclusivas de su rol
export function seccionesAdministrador(base) {
  const secciones = seccionesGestion(base);
  secciones.splice(3, 0,
    { ruta: `${base}/productos`, texto: "Productos" },
    { ruta: `${base}/categorias-marcas`, texto: "Categorías y marcas" },
  );
  secciones.push({ ruta: `${base}/reportes`, texto: "Reportes" });
  return secciones;
}
