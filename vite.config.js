import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev
export default defineConfig({
  plugins: [react()],
  // Sección oficial requerida para enlazar Vitest con la pauta de evaluación
  test: {
    environment: "jsdom",             // Simula window y document en memoria
    setupFiles: "./src/test/setup.js", // Enlaza el archivo de comparadores legibles
    globals: true,                    // Permite omitir imports repetidos de describe/it
    css: true,                        // Procesa las clases y estilos visuales
    testTimeout: 20000,
    coverage: {
      // Cuenta todos los archivos de src, también los que ningún test importa
      include: ["src/**/*.{js,jsx}"],
      exclude: ["src/**/*.spec.{js,jsx}", "src/test/**", "src/main.jsx"],
      // npm run coverage falla si alguna métrica baja del 80%
      thresholds: { lines: 80, statements: 80, branches: 80, functions: 80 },
    },
  }
})
