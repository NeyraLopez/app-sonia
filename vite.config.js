import { defineConfig } from 'vite';

export default defineConfig({
  // Rutas relativas: el sitio funciona igual en usuario.github.io/repositorio
  // que en un dominio propio, sin cambiar esta línea.
  base: './',
  build: {
    rollupOptions: {
      // Una entrada por página HTML. Se agregan aquí conforme se crean
      // (curso.html, entrar.html, mis-cursos.html...).
      input: {
        inicio: 'index.html',
        curso: 'curso.html',
      },
    },
  },
});
