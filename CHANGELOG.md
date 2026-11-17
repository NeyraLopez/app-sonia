# Cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); versiones con [SemVer](https://semver.org/lang/es/).

## [0.1.0] - sin publicar

### Agregado
- Proyecto con Vite: `npm run dev`, `npm run build`, `npm run preview`.
- Workflow de GitHub Actions que construye cada PR y publica `main` en GitHub Pages.
- Menú desplegable en celular, accesible con teclado (Escape lo cierra).
- README, `docs/como-funciona.md` y `.env.example`.

### Cambiado
- Estilos movidos de `index.html` a `src/estilos.css`.
- Botones de cursos: "Inscribirme" (sin destino) pasa a "Pedir informes" por WhatsApp hasta que existan los pagos.

### Corregido
- En celular el menú desaparecía y no había forma de navegar.
- El enlace de WhatsApp no llevaba a ningún lado; ahora abre el chat.
- El enlace de correo apuntaba a `correo@ejemplo.com` aunque mostraba otra dirección.
- Se quitaron datos de prueba: cédula `0000000`, precios `$000 MXN`, "4 cursos" (había 3), "10+ años", dirección de ejemplo y redes sin enlace.
- Se quitaron estudios que Sonia no tiene (maestría, diplomado y certificación).
- En las tarjetas de formación el título y el texto quedaban en la misma fila.
