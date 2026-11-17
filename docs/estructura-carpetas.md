# Estructura de carpetas de AppSonia

**Fecha:** 11 de noviembre de 2026 (versión simplificada) · Complementa el [plan de arquitectura](plan-arquitectura.md)

Principio: **empezar con lo mínimo y crear una carpeta solo cuando haga falta** (cuando un archivo crece demasiado o se repite código).

## 1. El árbol

```
appsonia/
├── index.html          Página pública (inicio, sobre mí, servicios, cursos, contacto)
├── curso.html          Ficha de un curso → curso.html?c=manejo-ansiedad
├── entrar.html         Registro e inicio de sesión
├── mis-cursos.html     Cursos comprados
├── ver.html            Lecciones y videos de un curso
├── pago.html           Regreso desde Mercado Pago
├── privacidad.html     Aviso de privacidad
├── admin.html          Panel con pestañas: sitio, cursos, alumnos, ventas
│
├── src/
│   ├── estilos.css     Todos los estilos (se divide si crece mucho)
│   ├── supabase.js     Conexión única con Supabase
│   ├── servicios/      Los ÚNICOS archivos que hablan con Supabase
│   │   ├── auth.js     entrar, salir, sesión, rol
│   │   ├── cursos.js   catálogo, curso, lecciones
│   │   ├── pagos.js    llamar a crear-pago
│   │   └── admin.js    acciones del panel
│   └── paginas/        Un archivo JS por página HTML
│       └── inicio.js, curso.js, entrar.js, mis-cursos.js, ver.js, pago.js, admin.js
│
├── public/img/         Fotos y logo (se copian tal cual)
│
├── supabase/           Backend (esta forma la exige la herramienta de Supabase)
│   ├── migrations/     Cambios a la base, en orden
│   ├── functions/      La API en TypeScript
│   │   ├── _shared/    Código común (Mercado Pago, Drive, roles)
│   │   ├── crear-pago/index.ts
│   │   ├── webhook-mp/index.ts
│   │   └── admin/index.ts
│   └── seed.sql        Datos de ejemplo
│
├── tests/              Pruebas (Playwright)
├── docs/               Explicaciones para aprender (empieza con como-funciona.md)
├── .github/workflows/  Publicar en Pages y desplegar funciones
├── .env.example
├── package.json
├── vite.config.js
├── CHANGELOG.md
└── README.md
```

## 2. Qué se quitó respecto a la primera versión y por qué

| Antes | Ahora | Motivo |
|---|---|---|
| Una carpeta por página (`curso/index.html`) | Archivos sueltos (`curso.html`) | Solo daba direcciones más bonitas; no vale la complejidad. |
| `admin/` con 5 páginas | `admin.html` con pestañas | Un solo usuario lo usa; menos archivos. |
| `css/` con 3 archivos | `estilos.css` | Se divide cuando pase de ~500 líneas. |
| `lib/`, `componentes/`, `utils/` | `supabase.js` y funciones dentro de cada página | Se crea `componentes/` cuando algo se repita en 2 o 3 páginas (por ejemplo, el menú). |
| 4 funciones de admin | 1 función `admin/` | Una sola API para el panel. |
| `docs/` con 5 archivos y `decisiones/` | `docs/como-funciona.md` | Se agregan archivos conforme avanza cada fase. |

## 3. La regla que se mantiene

```
ver.html → paginas/ver.js → servicios/cursos.js → supabase.js → Supabase
```

Las páginas no hablan directo con Supabase; solo los servicios. Es una sola regla, pero mantiene el código ordenado y es lo que muestra en el portafolio que sabes separar responsabilidades. La seguridad real sigue estando en RLS, dentro de `supabase/migrations/`.

## 4. Comandos que usarás

| Comando | Qué hace |
|---|---|
| `npm run dev` | Abre la app en tu computadora y se recarga al guardar |
| `npx supabase start` | Levanta Supabase local para practicar sin tocar el real |
| `npx supabase db reset` | Recrea la base local con las migraciones y `seed.sql` |
| `npx supabase functions serve` | Corre la API en tu computadora |
| `npm run build` | Genera la versión final en `dist/` |
| `npm test` | Corre las pruebas |

## 5. Cómo trabajaremos para que aprendas

- Fases pequeñas, una por PR, cada una con explicación de qué, por qué y cómo probarlo.
- `docs/` crece con el proyecto.
- Comentarios en español donde algo no sea obvio.
- Un ejercicio opcional por fase, que yo reviso.
- Todo se prueba primero en local y con Mercado Pago de prueba.
