import "@testing-library/jest-dom/vitest";

// jsdom no implementa el desplazamiento de la página: se simula para que los componentes que lo usan
// (VolverArriba, AlertaResultado, Paginacion) funcionen en los tests y se pueda verificar que lo llaman
window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();
