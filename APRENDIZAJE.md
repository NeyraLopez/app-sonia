# Bitácora de aprendizaje

Lo que voy aprendiendo en AppSonia, con mis palabras. La entrada más reciente va arriba.

Plantilla para cada entrada:

```
## AAAA-MM-DD · Tema
**Qué hice:**
**Qué aprendí:**
**Dudas o errores:**
**Siguiente paso:**
```

---

## 2026-11-19 · Diseño de la página de curso

**Qué hice:**
- Claude diseñó `curso.html` estilo Udemy: contenido a la izquierda y tarjeta de compra fija a la derecha; en celular, una barra fija abajo.
- La registré en `vite.config.js` para que entre en el build.

**Qué aprendí:**
- `position:sticky` dentro de una rejilla necesita `align-self:start`, si no la tarjeta se estira y no se pega.
- `grid-row:1/span 2` hace que un elemento ocupe dos filas de la rejilla.
- `<details>` y `<summary>` crean un acordeón accesible sin JavaScript.
- Si un selector necesita ganar, lo hago más específico en vez de usar `!important`.
- Vite solo construye las páginas que están en `rollupOptions.input`.

**Dudas o errores:**

**Siguiente paso:**
- `curso.js`: menú compartido y datos del curso desde Supabase.

---

## 2026-11-19 · Mensajes cuando no hay cursos o falla la carga

**Qué hice:**
- Cambié "Cargando cursos..." por un `<p class="mensaje-cursos">` que reutilizo para los avisos.
- Si la lista llega vacía, muestro "Sin cursos disponibles" y salgo con `return`.
- En el `catch` muestro "No pudimos cargar los cursos. Intenta más tarde" y dejo el `console.error` para mí.
- Decidí que `$0.00` significa curso gratis, y puse `precio` como `not null` en la base para que un precio olvidado no se vea como gratis.

**Qué aprendí:**
- `replaceChildren()` saca de la página todo lo que hay dentro; si cambio el texto de un elemento ya quitado, nadie lo ve.
- Importa el orden: primero reviso los casos especiales y salgo con `return`, después vacío el contenedor.
- `===` compara sin convertir tipos; `==` sí convierte (`'0' == 0` da `true`).
- La persona ve un mensaje amable; los detalles técnicos van a la consola.
- Las reglas importantes (precio obligatorio, slug único) van en la base, no solo en el JavaScript.

**Dudas o errores:**
- Escribí el mensaje de lista vacía después de `replaceChildren()`, sobre un párrafo que ya no estaba en la página.

**Siguiente paso:**
- Hacer commit del trabajo de mostrar cursos.

---

## 2026-11-19 · Enlace "Ver" con el slug del curso

**Qué hice:**
- En cada tarjeta busco el botón "Ver" y le pongo `href` = `curso.html?c=<slug>`.

**Qué aprendí:**
- `setAttribute('nombre', 'valor')` recibe dos argumentos; el `=` del HTML no se escribe en JS.
- Para atributos comunes también existe la propiedad directa: `enlace.href = '...'`.
- `encodeURIComponent()` convierte espacios, `&`, `?` o acentos en caracteres seguros para la URL.
- Todo se llena antes de `appendChild`: al agregar el fragmento, sus elementos se mueven a la página.
- Si `querySelector` no encuentra nada regresa `null`, y usar `null` lanza un `TypeError` que cae en el `catch`.

**Dudas o errores:**
- Busqué `#ver-precio` pero el HTML decía `ver-curso`: el enlace era `null` y no salía ninguna tarjeta.
- Volví a poner un `id` dentro de la plantilla.
- Escribí `setAttribute('href=...')` con un solo argumento.

**Siguiente paso:**
- Paso 4: mensaje cuando no hay cursos y cuando falla la carga.

---

## 2026-11-19 · Precio con formato de pesos y columna slug

**Qué hice:**
- Creé `formatoMexico` con `Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })` y lo uso en cada tarjeta con `.format(curso.precio)`.
- Agregué la columna `slug` a `cursos` (no nula y única), le puse slug al curso y la pedí en `listarCursos()`.

**Qué aprendí:**
- `Intl` es un objeto global, como `Math`: no se escribe `precio.Intl`.
- `new Intl.NumberFormat(...)` crea un formateador ya configurado; `.format(numero)` es lo que convierte `499` en `$499.00`.
- El formateador se crea una sola vez fuera del ciclo y se reutiliza.
- Si pido en el `select` una columna que no existe, Supabase regresa un error y no llega ningún dato.
- `unique` en el slug evita que dos cursos tengan la misma URL; `not null` evita cursos sin URL.

**Dudas o errores:**
- Escribí `precio.Intl.NumberFormat(...)` sin `.format`: el `TypeError` cayó en el `catch` y no se veía ninguna tarjeta.

**Siguiente paso:**
- Darle `href` al botón "Ver" con el slug (Paso 3b).

---

## 2026-11-19 · Mostrar los cursos en la página

**Qué hice:**
- En `mostrarCursos()` cambié el `console.log` por tarjetas: copio `<template id="plantilla-curso">` una vez por curso y lleno `h3` y `p`.
- Antes de agregar las tarjetas, vacío `#lista-cursos` con `replaceChildren()` para quitar el "Cargando cursos...".

**Qué aprendí:**
- `plantilla.content.cloneNode(true)` hace una copia de la plantilla con todo lo que tiene dentro (`true` = copia también los hijos).
- Busco dentro de la copia (`tarjeta.querySelector`), no en todo el `document`. Así cada curso llena su propia tarjeta.
- `textContent` pone el texto tal cual, sin interpretarlo como HTML. Es más seguro que `innerHTML` con datos de la base.

**Dudas o errores:**

**Siguiente paso:**
- Precio con formato de pesos y enlace del botón "Ver" (Paso 3).

---

## 2026-11-19 · Plantilla HTML para las tarjetas de cursos

**Qué hice:**
- En `index.html` quité las 3 tarjetas escritas a mano y dejé `#lista-cursos` con un "Cargando cursos...".
- Creé `<template id="plantilla-curso">` con una tarjeta vacía: `h3`, `p`, `.precio` y el botón "Ver".

**Qué aprendí:**
- `<template>` guarda HTML sin mostrarlo; JS lo copia una vez por cada dato.
- Dentro de una plantilla se usan clases, no `id`: el `id` debe ser único y la plantilla se repite.
- Las clases del HTML deben coincidir con las del CSS o el estilo no se aplica.
- Patrón de botones: clase base (`.boton` = forma) + variante (`.boton-principal` = color).
- `target="_blank"` + `rel="noopener"` solo para enlaces a otros sitios; dentro de mi sitio, misma pestaña.
- Un **slug** es el nombre del curso apto para URL (`manejo-ansiedad`): legible, único y no debe cambiar.

**Dudas o errores:**
- Puse `id` dentro de la plantilla y nombres de clase que no existían en el CSS.
- Puse `target="_blank"` en "Ver", pero ese botón va a mi propia página (`curso.html`).

**Siguiente paso:**
- Llenar las tarjetas con JS (Paso 2).

---

## 2026-11-19 · Leer los cursos desde la página

**Qué hice:**
- Creé `src/servicios/cursos.js` con `listarCursos()`, que pide `nombre, descripcion, precio` a la tabla `cursos`.
- En `src/paginas/inicio.js` creé `mostrarCursos()`, que llama al servicio dentro de un `try/catch`.
- Comprobé en la consola del navegador (F12) que llegan los cursos.

**Qué aprendí:**
- Supabase no lanza errores: los regresa en `{ data, error }`. El servicio los revisa con `if (error)` y hace `throw` para avisar.
- `const` y `let` solo existen dentro de las llaves `{ }` donde se crean (alcance de bloque).
- Cada capa tiene su trabajo: el servicio habla con la base y avisa si falla; la página atrapa el error con `try/catch` y decide qué ve la persona.
- Meter el `await` en una función evita que todo el módulo se quede esperando a Supabase.

**Dudas o errores:**
- Primero puse el `try/catch` en el servicio: `data` quedó encerrado dentro del `try` y el `catch` nunca veía los errores de Supabase.

**Siguiente paso:**
- Mostrar los cursos en el HTML en lugar de `console.log`.

---

## 2026-11-18 · Tabla cursos y mi primera política RLS

**Qué hice:**
- Creé la tabla `cursos` en el Table Editor con RLS activado: `id`, `created_at`, `nombre` (obligatorio), `descripcion` y `precio`.
- Cambié `precio` a `numeric(10,2)` desde el SQL Editor.
- Agregué el primer curso: *Manejo de la ansiedad*, 499.00.
- Creé la política "Todos pueden ver los cursos": `SELECT` para `anon` y `authenticated`, con `using (true)`.

**Qué aprendí:**
- **RLS** es un portero dentro de la base: revisa quién pregunta y entrega solo las filas permitidas. Activado y sin políticas, nadie ve nada (falla del lado seguro).
- Cada **política** abre una puerta: un comando (`SELECT`, `INSERT`, `UPDATE`, `DELETE`), para unos roles (`anon` = visitante, `authenticated` = con sesión), con una condición `using (…)` que se revisa fila por fila. `true` = todas las filas.
- Como solo abrí `SELECT`, nadie puede crear, cambiar ni borrar cursos desde la página.
- Para dinero se usa `numeric`, no `float`: float guarda aproximado (`0.1 + 0.2` da `0.30000000000000004`). `numeric(10,2)` = hasta 10 dígitos, siempre 2 decimales.
- `alter table cursos alter column precio type numeric(10,2);` cambia el tipo de una columna. "No rows returned" es normal: pedí un cambio, no datos.

**Dudas o errores:**

**Siguiente paso:**
- Leer los cursos desde la página con supabase-js.

---

## 2026-11-18 · Conectar la app con Supabase (fase 2)

**Qué hice:**
- Probé Supabase local con Docker, migraciones SQL, RLS y pruebas pgTAP. Funcionó, pero decidí empezar más simple y lo revertí.
- Creé el proyecto `appsonia` en supabase.com.
- Guardé la URL y la clave publishable en `.env`.
- Rama `feat/conexion-supabase`: instalé `@supabase/supabase-js` y creé `src/supabase.js`.

**Qué aprendí:**
- Supabase tiene dos tipos de clave:
  - **Publishable / anon** (`sb_publishable_…`): pública, puede ir en el navegador.
  - **Secret / service_role** (`sb_secret_…`): se salta toda la seguridad; nunca va en el frontend ni en `.env`.
- Lo que protege los datos no es esconder la clave pública, es **RLS** (Row Level Security) en la base.
- `.env` está en `.gitignore`: las claves no se suben a GitHub. `.env.example` sí se sube, como plantilla sin valores.
- Vite solo pasa al navegador las variables que empiezan con `VITE_`.
- Revertir cambios sin commit: `git restore <archivo>` regresa un archivo a su última versión guardada.

**Dudas o errores:**
- Renombré `.env.example` a `.env` en vez de copiarlo; la plantilla desapareció del repositorio.

**Siguiente paso:**
- Crear la tabla `cursos` desde el Table Editor y leerla desde la app.
