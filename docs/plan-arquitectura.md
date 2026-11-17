# Plan de arquitectura: app web de la Lic. Sonia López Armenta

**Proyecto:** AppSonia · **Fecha:** 11 de noviembre de 2026 · **Estado:** borrador para revisar

Este plan reemplaza el de Google Sites ([plan anterior](/mnt/project-files/plan/plan-sitio-google-sites.md)). El objetivo es una app web funcional para el portafolio de Neyra y útil para Sonia: sitio público de presentación y contacto, venta de cursos con pago en línea, y una zona de alumnos donde **cada comprador ve solo el curso que pagó**.

## 1. Resumen de decisiones

| Pieza | Elección | Por qué |
|---|---|---|
| Frontend | HTML, CSS y JavaScript sin framework (módulos ES) | Reutiliza el diseño actual ([index.html](/mnt/project-files/sitio/index.html)); GitHub Pages solo sirve archivos estáticos. |
| Hospedaje | GitHub Pages | Gratis, despliegue automático desde el repositorio, se ve bien en el portafolio. |
| Cuentas | Supabase Auth (correo + contraseña, o enlace mágico) | Ya resuelve registro, sesión y recuperación de contraseña. |
| Base de datos | Supabase Postgres con RLS (Row Level Security) | La regla "solo ves el curso que compraste" la aplica la base de datos, no el navegador. |
| Videos y materiales | **Google Drive** en una cuenta dedicada, compartido por correo (ver sección 11) | Gratis o barato con mucho espacio; el acceso por curso lo da la API de Drive al confirmarse el pago. Materiales ligeros (PDF) pueden ir en Supabase Storage. |
| API | Supabase Edge Functions en **TypeScript** (Deno) | Mismo lenguaje que el frontend, corre dentro de Supabase y no hay que pagar ni mantener otro servidor. |
| Pagos | **Mercado Pago, Checkout Pro** (recomendado) | Ver sección 6. |

## 2. Cómo se conectan las piezas

```
 Navegador (GitHub Pages)
   │  supabase-js con la clave pública "anon"
   ├──────────────► Supabase Auth ......... inicio de sesión
   ├──────────────► Postgres + RLS ........ cursos, lecciones, mis compras
   ├──────────────► Storage (privado) ..... videos con enlace firmado
   └──────────────► Edge Function crear-pago ──► Mercado Pago (crea la orden)
                                                     │
 Alumno paga en Mercado Pago ◄───────────────────────┘
                                                     │ aviso (webhook)
                       Edge Function webhook-mp ◄────┘
                         └─ confirma el pago con la API de Mercado Pago
                         └─ registra la inscripción (alumno ↔ curso)
```

La inscripción **solo la crea el webhook**, con la clave de servicio que vive en el servidor. El navegador nunca puede inscribirse a sí mismo.

## 3. Páginas del frontend

| Página | Acceso | Contenido |
|---|---|---|
| `index.html` | Pública | El diseño actual: inicio, sobre mí, servicios, formación, cursos, contacto. |
| `curso.html?c=slug` | Pública | Ficha del curso: temario, precio, botón "Comprar" (pide iniciar sesión). |
| `entrar.html` | Pública | Registro e inicio de sesión. |
| `mis-cursos.html` | Con sesión | Solo los cursos comprados. |
| `ver.html?c=slug` | Con sesión e inscripción | Lecciones y videos del curso. |
| `pago.html` | Con sesión | Regreso desde Mercado Pago: "pago aprobado", "pendiente" (OXXO/SPEI) o "rechazado". |
| `admin.html` | Solo admin | Panel de Sonia: sus datos, cursos (crear, activar, desactivar), lecciones, alumnos y ventas. Ver sección 13. |
| `privacidad.html` | Pública | Aviso de privacidad. |

Antes de pasar el diseño se corrigen los puntos de la [revisión](/mnt/project-files/sitio/revision.md): menú en celular, enlaces de WhatsApp y correo, datos de prueba y estudios que Sonia no tiene.

## 4. Base de datos

| Tabla | Columnas principales | Quién puede leer | Quién puede escribir |
|---|---|---|---|
| `perfiles` | id (= usuario), nombre, es_admin | El propio usuario; admin | El propio usuario (sin tocar `es_admin`) |
| `cursos` | id, slug, titulo, descripcion, temario, precio_centavos, publicado | Todos, si `publicado` | Admin |
| `lecciones` | id, curso_id, orden, titulo, ruta_video, material | **Solo inscritos en ese curso**; admin | Admin |
| `inscripciones` | usuario_id, curso_id, origen (mercadopago / manual), fecha | El propio usuario; admin | Solo el servidor (webhook) y admin |
| `ordenes` | id, usuario_id, curso_id, monto, estado, mp_preference_id, mp_payment_id | El propio usuario; admin | Solo el servidor |

Regla clave en SQL (resumen):

```sql
create policy "solo inscritos ven lecciones" on lecciones for select
using (
  exists (select 1 from inscripciones i
          where i.curso_id = lecciones.curso_id
            and i.usuario_id = auth.uid())
  or es_admin()
);
```

Storage usa la misma idea: los videos se guardan como `cursos/<curso_id>/<archivo>` y la política del bucket revisa que el usuario esté inscrito en `<curso_id>`. El reproductor pide un enlace firmado que dura poco (por ejemplo 1 hora).

Todo el esquema vive en archivos de migración dentro del repositorio (`supabase/migrations/`), así el proyecto se puede recrear desde cero.

## 5. API (Edge Functions en TypeScript)

1. **`crear-pago`**: requiere sesión. Recibe solo el `curso_id`. Lee el precio **desde la base** (nunca desde el navegador), crea una fila en `ordenes` y una preferencia de Checkout Pro con `external_reference = orden.id`, las URL de regreso a `pago.html` y la URL del webhook. Devuelve el enlace de pago.
2. **`webhook-mp`**: la llama Mercado Pago. Valida la firma `x-signature` con la clave secreta del webhook, consulta el pago en la API de Mercado Pago, comprueba que esté `approved` y que el monto coincida con la orden, y entonces crea la inscripción. Es idempotente: si el aviso llega dos veces, no duplica nada.
3. **(Después) `admin-*`**: acciones de Sonia que necesiten la clave de servicio, por ejemplo dar acceso a quien pagó por transferencia o WhatsApp.

Secretos (`MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, clave de servicio de Supabase) se guardan con `supabase secrets set`, nunca en el repositorio. La clave `anon` sí puede ir en el frontend: sin RLS no da acceso a nada.

## 6. Pagos: recomiendo Mercado Pago

| | Mercado Pago (Checkout Pro) | Stripe (Checkout) |
|---|---|---|
| Medios en México | Tarjeta, OXXO, SPEI, saldo de Mercado Pago, meses sin intereses | Tarjeta, OXXO; SPEI limitado |
| Familiaridad del público en Guasave | Alta | Baja |
| Alta de la cuenta | Funciona con cuenta personal | Pide datos de negocio y verificación más estricta |
| Documentación y modo de prueba | Buena; cuentas y tarjetas de prueba | Excelente |

**Recomendación: Mercado Pago**, porque las alumnas de Sonia lo conocen y pueden pagar en OXXO o por SPEI sin tarjeta. Para el portafolio se usa el **modo de prueba** (credenciales y tarjetas de prueba), así la demo cobra en falso y nadie paga de verdad. Pasar a cobros reales es solo cambiar las credenciales, y eso se hace cuando Sonia lo confirme.

Los pagos en OXXO y SPEI quedan "pendientes" hasta que se acreditan; la inscripción se crea cuando llega el webhook de aprobado, aunque sea horas después. Las comisiones se cobran por venta; hay que revisar las tarifas vigentes antes de fijar precios.

## 7. Estructura del repositorio

```
/                       → sitio (lo que publica GitHub Pages)
  index.html, curso.html, entrar.html, mis-cursos.html, ver.html, pago.html, admin.html, privacidad.html
  css/estilos.css
  js/supabase.js        → cliente con URL y clave anon
  js/auth.js, js/cursos.js, js/pago.js, js/admin.js
  img/
supabase/
  migrations/           → tablas, RLS, políticas de Storage
  functions/crear-pago/index.ts
  functions/webhook-mp/index.ts
  seed.sql              → cursos de ejemplo para la demo
.github/workflows/      → despliegue de Pages y de las Edge Functions
README.md               → descripción, capturas, arquitectura, cómo correrlo
```

## 8. Fases de trabajo

1. **Repositorio y base**: crear el repositorio, subir el diseño corregido, activar GitHub Pages.
2. **Supabase**: crear el proyecto, migraciones (tablas + RLS), bucket privado, cursos de ejemplo.
3. **Cuentas**: registro, inicio de sesión, `mis-cursos.html`.
4. **Zona de alumnos**: `ver.html` con lecciones y videos firmados.
5. **Pagos (modo de prueba)**: `crear-pago`, `webhook-mp`, `pago.html`.
6. **Panel de Sonia**: ventas, alumnos, acceso manual.
7. **Pruebas de seguridad**: un usuario sin compra no puede leer lecciones ni videos, ni por la app ni llamando a la API directamente; un pago duplicado no duplica la inscripción; un precio alterado en el navegador no cambia el cobro.
8. **Portafolio**: README con capturas, diagrama, cuentas de demo y enlace a la app publicada.

## 9. Límites que conviene saber

- **Videos:** el plan gratuito de Supabase tiene poco espacio (1 GB) y un tope por archivo de 50 MB. Alcanza para la demo con videos cortos; para los cursos reales de Sonia habría que pasar al plan Pro (25 USD al mes) o usar un servicio de video (Bunny Stream, Cloudflare Stream, Vimeo con privacidad por dominio).
- **Proyecto en pausa:** Supabase pausa los proyectos gratuitos tras una semana sin uso. Para un portafolio basta con reactivarlo, o programar una consulta periódica.
- **Copias:** un alumno con acceso puede grabar la pantalla. Los enlaces firmados evitan que el enlace se comparta, no que el contenido se copie.
- **Privacidad:** se piden solo nombre y correo, nada clínico. Hace falta aviso de privacidad (LFPDPPP) y el consentimiento de Sonia para mostrar sus datos reales en el portafolio.

## 10. Preguntas abiertas

1. **Repositorio:** ¿qué nombre quieres y en qué cuenta de GitHub? Desde aquí no puedo crearlo: lo creas tú (vacío y público, para GitHub Pages gratis) y me dices el nombre.
2. **Demo o ventas reales:** ¿empezamos solo en modo de prueba para el portafolio? (recomendado)
3. **Inicio de sesión:** ¿correo y contraseña, o enlace mágico al correo?
4. **Ventas por WhatsApp:** ¿se mantienen además del pago en línea? El panel de Sonia permitiría dar acceso a mano.
5. **Dominio:** ¿basta con `usuario.github.io/repositorio` o se quiere dominio propio?
6. **Correo de contacto:** el diseño muestra un Gmail que parece tuyo; ¿cuál es el correo público de Sonia?

## 11. Videos en Google Drive (decisión del 11 nov 2026)

Neyra propuso guardar los videos en una cuenta de Google dedicada. Es viable **si cada video se comparte solo con el correo del comprador**, no con "cualquiera con el enlace" (ese enlace se puede reenviar y el curso deja de estar protegido).

**Cómo funciona:**
1. La cuenta dedicada (por ejemplo `cursos.sonia@gmail.com`) tiene una carpeta por curso, restringida.
2. Los alumnos inician sesión en la app **con su cuenta de Google** (Supabase Auth lo permite). Así el correo de la app es el mismo que tiene permiso en Drive.
3. Cuando el webhook confirma el pago, la Edge Function llama a la **API de Google Drive** (`permissions.create`, rol lector, sin correo de aviso) y comparte la carpeta del curso con ese correo. Si hay reembolso o contracargo, quita el permiso.
4. `ver.html` muestra cada video con el reproductor de Drive (`https://drive.google.com/file/d/<id>/preview`) dentro de la página. La tabla `lecciones` guarda el id del archivo, protegido por RLS.
5. En Drive se desactiva "los lectores pueden descargar".

**Ventajas:** 15 GB gratis (100 GB con Google One por poco dinero), sin tope de 50 MB por archivo, y Drive aplica su propio control de acceso además del de la app.

**Desventajas:** el alumno necesita cuenta de Google y estar conectado con ella en el navegador; el reproductor de Drive es más sencillo y muestra la marca de Google; Drive limita las reproducciones si un video se ve muchísimo en poco tiempo y tiene un límite de personas por carpeta (de cientos), suficiente al inicio.

**Configuración necesaria (con confirmación de Neyra):** proyecto en Google Cloud con la API de Drive activada, credenciales OAuth de la cuenta dedicada guardadas como secreto en Supabase (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`), y el proveedor "Google" activado en Supabase Auth.

## 12. Mercado Pago: todo lo de la API

Mercado Pago es el servicio de pagos de Mercado Libre; la venta se hace con **Checkout Pro**: el alumno sale a una página de Mercado Pago, paga y vuelve a la app.

**Credenciales** (en el panel de desarrolladores de Mercado Pago, "Tus integraciones"):
- *Public Key*: identifica la cuenta; puede ir en el frontend, aunque con Checkout Pro no hace falta.
- *Access Token*: secreto, solo en la Edge Function.
- *Clave secreta del webhook*: para validar que los avisos vienen de Mercado Pago.
- Hay un juego de **credenciales de prueba** y uno de producción. Con las de prueba se crean usuarios de prueba (vendedor y comprador) y se paga con tarjetas de prueba.

**Llamadas que usa la app:**

| Paso | Llamada | Para qué |
|---|---|---|
| 1 | `POST https://api.mercadopago.com/checkout/preferences` | Crear el cobro: curso, precio (desde la base), `external_reference` = id de la orden, `back_urls` a `pago.html`, `notification_url` al webhook. Devuelve `init_point`, el enlace de pago. |
| 2 | Mercado Pago → `webhook-mp` (aviso tipo `payment`) | Avisa que hubo un pago, con su id. |
| 3 | Validar `x-signature` | HMAC SHA-256 con la clave secreta sobre `id`, `x-request-id` y `ts`. Si no coincide, se ignora. |
| 4 | `GET https://api.mercadopago.com/v1/payments/{id}` | Leer el pago real: `status`, `transaction_amount`, `external_reference`. Nunca se confía solo en el aviso ni en la URL de regreso. |
| 5 | Base de datos | Si `approved` y el monto coincide: orden pagada, inscripción creada, carpeta de Drive compartida. |

**Estados del pago:** `approved` (dar acceso), `pending` o `in_process` (OXXO/SPEI sin acreditar: esperar), `rejected` (nada), `refunded` o `charged_back` (quitar acceso).

**Para cobrar de verdad (más adelante y con confirmación):** cuenta de Mercado Pago de Sonia verificada, cambiar a credenciales de producción, y revisar comisiones y plazos de liberación del dinero vigentes en su panel. Si Sonia factura, la factura (CFDI) se emite aparte; conviene confirmarlo con su contador.

## 13. Manejo de usuarios y panel de administración

### Roles

| Rol | Quién | Qué puede hacer |
|---|---|---|
| **Visitante** | Cualquiera sin sesión | Ver la página pública y el catálogo de cursos activos. |
| **Alumno** | Cualquiera que se registra (con Google) | Comprar cursos, ver **solo** los que pagó, editar su nombre, ver sus compras y pedir que se borre su cuenta. |
| **Administradora** | Sonia | Todo lo del panel `admin.html`. |
| **Soporte** | Neyra | Panel con permisos limitados (ver abajo). |

El rol se guarda en `perfiles.rol` (`alumno`, `soporte` o `admin`). Nadie puede hacerse admin desde la app: las reglas RLS impiden que un usuario cambie su propio rol, y la primera admin se asigna una sola vez desde la consola de Supabase. Para la cuenta admin se activa la **verificación en dos pasos** (Supabase Auth la tiene, con una app como Google Authenticator).

### Qué controla Sonia desde el panel

**1. Sus datos (contenido de la página pública)**
- Nombre, foto, frase principal, "sobre mí", servicios, formación, cédula, teléfono, WhatsApp, correo, dirección y redes.
- Se guardan en tablas `contenido_sitio` y `formacion`; la página pública los lee de ahí. Así Sonia cambia un texto sin tocar código.

**2. Cursos**
- **Crear y editar:** título, descripción, temario, a quién va dirigido, precio, imagen de portada.
- **Estados:**
  - `borrador`: solo lo ve la admin; sirve para prepararlo.
  - `activo`: aparece en el catálogo y se puede comprar.
  - `desactivado`: deja de mostrarse y de venderse. **Quien ya lo compró conserva el acceso** (propuesta; se puede cambiar).
- **Subir lecciones:** al crear un curso, la API crea su carpeta en el Drive dedicado. Sonia arrastra los videos a esa carpeta en Drive, y en el panel aparecen para ordenarlos, ponerles título y publicarlos como lecciones. (Subir un video de varios cientos de MB desde Drive es más fiable que desde la app.)
- Materiales ligeros (PDF, ejercicios) se pueden subir directo desde el panel.

**3. Alumnos**
- Lista de alumnos con sus cursos y fecha de compra; búsqueda por nombre o correo.
- **Dar acceso a mano** (venta por WhatsApp, transferencia o beca) y **quitar acceso**. Ambas acciones también agregan o quitan el permiso en Drive.
- Desactivar una cuenta (por ejemplo, si comparte su acceso).

**4. Ventas**
- Órdenes con estado (aprobada, pendiente, rechazada, reembolsada), monto y medio de pago; total por curso y por mes.

### Cómo se protege

- Las reglas RLS revisan `es_admin()` en cada tabla: aunque alguien abra `admin.html`, sin rol admin la base no le entrega ni le deja cambiar nada.
- Las acciones que tocan Drive o Mercado Pago pasan por Edge Functions que verifican el rol antes de actuar.
- Tabla `bitacora_admin`: guarda quién hizo qué y cuándo (dar acceso, desactivar curso, cambiar precio).

### Tablas nuevas o cambiadas

- `perfiles`: + `rol`, + `activo`.
- `cursos`: `publicado` se reemplaza por `estado` (`borrador` / `activo` / `desactivado`), + `drive_folder_id`, + `portada`.
- `lecciones`: + `drive_file_id`, + `publicada`.
- Nuevas: `contenido_sitio`, `formacion`, `bitacora_admin`.

### Decisiones de Neyra (11 nov 2026)
1. **Soporte:** Neyra tendrá su propia cuenta con rol `soporte` (ver abajo).
2. **Curso desactivado:** quien ya lo compró **conserva el acceso**.
3. **Duración del acceso:** **de por vida**.

### Rol de soporte (cuenta de Neyra)
- Cuenta propia, separada de la de Sonia: nunca se comparten contraseñas.
- Puede ver alumnos, ventas y cursos; dar o quitar acceso; corregir textos y lecciones.
- No puede cambiar precios, ni crear o quitar administradoras, ni ver credenciales de Mercado Pago.
- Todo lo que hace queda en `bitacora_admin` con su nombre. Sonia puede desactivar esta cuenta cuando quiera.
- También con verificación en dos pasos.
