# Cómo funciona AppSonia

Este archivo crece con cada fase. Explica qué hace cada pieza y por qué.

## Fase 1: el sitio público y su publicación

### Qué es Vite y por qué lo usamos
Vite es una herramienta que hace dos cosas:

1. **En desarrollo** (`npm run dev`): sirve los archivos en `http://localhost:5173` y recarga el navegador cada vez que guardas.
2. **Para publicar** (`npm run build`): junta y comprime CSS y JavaScript en la carpeta `dist/`, y les pone un nombre con un código (`estilos-a1b2c3.css`). Ese código cambia cuando cambia el archivo, así el navegador de la visitante nunca se queda con una versión vieja.

En fases siguientes Vite también leerá las variables de `.env` (la dirección de Supabase) y las meterá en el JavaScript.

### Cómo viaja un cambio hasta internet

```
tu rama ──PR──► GitHub Actions corre "build" ──✔──► fusionas a main
                                                       │
                       GitHub Actions corre "build" + "deploy"
                                                       │
                                                       ▼
                                usuario.github.io/repositorio
```

El archivo `.github/workflows/pages.yml` define esos pasos. En un PR solo construye (para avisarte si algo se rompió); en `main` además publica.

### Por qué `base: './'` en `vite.config.js`
GitHub Pages publica en `usuario.github.io/NOMBRE-DEL-REPO/`, no en la raíz del dominio. Con rutas relativas el sitio funciona en esa dirección, en tu computadora y en un dominio propio sin tocar nada.

### El menú de celular
En pantallas de 820 px o menos se oculta la lista de enlaces y aparece un botón (☰). `src/paginas/inicio.js` le pone o quita la clase `menu-abierto` a `<nav>`, y el CSS muestra la lista solo con esa clase. El atributo `aria-expanded` le dice a los lectores de pantalla si el menú está abierto.

### Datos pendientes de confirmar con Sonia
Están marcados con comentarios `Pendiente:` en `index.html`:
- Cédula profesional y universidad.
- Correo público (por ahora aparece el de Neyra).
- Enlaces de Instagram y Facebook.
- Fotos reales (las actuales son provisionales de picsum.photos).
- Precios de los cursos.

## Ejercicio opcional
Cambia el número de WhatsApp de los botones de los cursos por una sola constante en `inicio.js` que arme los enlaces. Pista: `encodeURIComponent` convierte el texto del mensaje al formato de URL.
