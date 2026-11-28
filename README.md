# AppSonia

App web para la Lic. en Psicología Sonia López Armenta: sitio público de presentación y contacto, venta de cursos con pago en línea y una zona de alumnos donde cada persona ve solo el curso que compró.

**Estado:** v0.1.0 en construcción: sitio público con Vite, publicado en GitHub Pages.

## Tecnología

| Pieza | Elección |
|---|---|
| Frontend | HTML, CSS y JavaScript sin framework, empaquetado con Vite |
| Hospedaje | GitHub Pages (workflow en `.github/workflows/pages.yml`) |
| Cuentas y base de datos | Supabase Auth + Postgres con RLS *(fase 2 y 3)* |
| Pagos | Mercado Pago Checkout Pro, modo de prueba *(fase 5)* |
| Videos | Google Drive compartido por correo del comprador *(fase 4)* |

Detalles en [docs/plan-arquitectura.md](docs/plan-arquitectura.md) y [docs/como-funciona.md](docs/como-funciona.md).

## Correrlo en tu computadora

Requiere Node.js 20 o más reciente.

```bash
npm install      # instala Vite
npm run dev      # abre http://localhost:5173 y recarga al guardar
npm run build    # genera la versión final en dist/
npm run preview  # sirve dist/ para revisarla antes de publicar
```

## Estructura

```
index.html            Página pública
src/estilos.css       Estilos (sistema de diseño "Calma Salvia")
src/paginas/inicio.js JavaScript de index.html (menú de celular)
public/img/           Imágenes que se copian tal cual
docs/                 Plan, estructura, guías
```

## Versiones

Ver [CHANGELOG.md](CHANGELOG.md).

