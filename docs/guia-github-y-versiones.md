# Guía: configurar GitHub tú misma y entender las versiones

**Fecha:** 11 de noviembre de 2026 · Complementa [flujo-de-trabajo.md](/mnt/project-files/app/flujo-de-trabajo.md)

Los nombres de los menús de GitHub cambian de vez en cuando; si algo no está exactamente donde dice, búscalo con el buscador de Settings.

---

## Parte 1. Configurar el repositorio

### Paso 0. Primer commit en `main`
Las reglas de protección se ponen **después** de que `main` exista. Si el repositorio está vacío, crea un `README.md` desde la web (Add file → Create new file) y guárdalo directo en `main`. Será el único commit que hagas sin PR.

### Paso 1. Opciones de fusión
Settings → General → sección **Pull Requests**:
- ☐ Allow merge commits (desmarcar)
- ☑ Allow squash merging → en "Default commit message" elige **Pull request title**
- ☐ Allow rebase merging (desmarcar)
- ☑ Automatically delete head branches

*Por qué:* cada PR entra a `main` como un solo commit con el título del PR, y las ramas terminadas se borran solas.

### Paso 2. Proteger `main` (ruleset)
Settings → Rules → Rulesets → **New ruleset → New branch ruleset**
- Ruleset name: `proteger-main`
- Enforcement status: **Active**
- Target branches → Add target → **Include default branch**
- Marca:
  - ☑ Restrict deletions
  - ☑ Require a pull request before merging → Required approvals: **0**
  - ☑ Block force pushes
  - ☐ Require status checks to pass → **déjalo para después**: GitHub solo te deja elegir una comprobación cuando ya corrió al menos una vez. Lo activamos en la fase 1, cuando exista el workflow de `build`.
- Deja vacía la "Bypass list" (ni tú te saltas la regla).

*Pruébalo:* intenta editar el README directo en `main` desde la web. GitHub te obligará a crear una rama y un PR. Eso significa que funciona.

### Paso 3. GitHub Pages
Settings → Pages → Build and deployment → Source: **GitHub Actions**.
*Por qué:* Vite genera la carpeta `dist/`, y un workflow la publica. La opción "Deploy from a branch" no sirve con Vite.

### Paso 4. Seguridad
Settings → Advanced Security (en algunos repos aparece como "Code security"):
- ☑ Dependabot alerts (avisa si una dependencia tiene una falla conocida)
- ☑ Secret scanning y ☑ **Push protection** (bloquea un push si contiene una clave)

### Paso 5. Etiquetas e hitos para organizar el trabajo
- Issues → Labels: crea `feat`, `fix`, `docs`, `chore`, `test` (los mismos prefijos de las ramas).
- Issues → Milestones → New milestone: uno por versión (`v0.1.0 Estructura y Pages`, `v0.2.0 Base de datos y RLS`…, ver la tabla de la parte 2).

### Paso 6. Datos del repositorio (para el portafolio)
En la página principal del repo, el engrane junto a **About**:
- Description: *App web para psicóloga: cursos con pago en línea y acceso por curso.*
- Website: la dirección de GitHub Pages (cuando exista).
- Topics: `supabase`, `javascript`, `vite`, `mercadopago`, `serverless`, `github-pages`.

### Paso 7. Darme acceso
Conecta GitHub aquí: https://claude.ai/connect-github?org=97647052-9798-417c-8693-82b4833849a3 y dime el nombre `usuario/repositorio`. Yo trabajaré siempre en ramas y te dejaré PR; **tú decides cuándo fusionar**.

---

## Parte 2. Versiones

### ¿Qué es una versión?
Una "foto" con nombre de tu proyecto en un momento dado. En Git se hace con una **etiqueta** (*tag*), que apunta a un commit. En GitHub, un **release** es esa etiqueta más una página con notas de qué cambió (y archivos descargables si los hubiera).

### Versionado semántico (SemVer): `MAYOR.MENOR.PARCHE`

| Número | Cuándo sube | Ejemplo |
|---|---|---|
| **PARCHE** `1.2.3 → 1.2.4` | Corriges un error sin cambiar nada más | El menú del celular no abría |
| **MENOR** `1.2.4 → 1.3.0` | Agregas algo nuevo que no rompe lo que había | Agregar meses sin intereses |
| **MAYOR** `1.3.0 → 2.0.0` | Un cambio que rompe lo anterior | Cambiar de Drive a otro servicio y que los alumnos deban volver a vincular su cuenta |

Al subir uno, los de la derecha vuelven a 0.

**La etapa `0.x.y`:** mientras la versión empieza con 0, el proyecto está en construcción y cualquier cosa puede cambiar. **`1.0.0`** significa "lista para usarse de verdad".

### Cómo se conectan con los commits
Los Conventional Commits te dicen qué número subir:
- Solo hubo `fix:` → sube PARCHE.
- Hubo algún `feat:` → sube MENOR.
- Un commit con `!` (por ejemplo `feat!: ...`) o con `BREAKING CHANGE:` → sube MAYOR.

### Plan de versiones de AppSonia

| Versión | Contenido |
|---|---|
| `v0.1.0` | Estructura, diseño corregido, GitHub Pages |
| `v0.2.0` | Base de datos y RLS |
| `v0.3.0` | Cuentas e inicio de sesión con Google |
| `v0.4.0` | Zona de alumnos con videos de Drive |
| `v0.5.0` | Pagos con Mercado Pago (modo prueba) |
| `v0.6.0` | Panel de administración y soporte |
| `v1.0.0` | Pruebas de seguridad, README y demo pública |

Si en medio corriges un error de una versión ya publicada, sería por ejemplo `v0.3.1`.

### Cómo crear una versión

**Desde la web (recomendado para empezar):**
1. En el repo: **Releases → Draft a new release**.
2. *Choose a tag* → escribe `v0.1.0` → "Create new tag on publish". Target: `main`.
3. Título: `v0.1.0 — Estructura y GitHub Pages`.
4. Botón **Generate release notes**: GitHub arma la lista con los PR fusionados desde la versión anterior. Por eso conviene que los títulos de PR sean claros.
5. Si es `0.x`, puedes marcar "Set as a pre-release". **Publish release**.

**Desde la terminal (para practicar Git):**
```bash
git switch main
git pull
git tag -a v0.1.0 -m "Estructura y GitHub Pages"   # etiqueta anotada (con autor, fecha y mensaje)
git push origin v0.1.0                               # las etiquetas no se suben solas con git push
git tag                                              # lista las etiquetas
git show v0.1.0                                      # muestra a qué commit apunta
```
Luego, en GitHub, creas el release eligiendo esa etiqueta existente.

### CHANGELOG.md
Un archivo en la raíz con el historial legible para humanos:

```markdown
## [0.2.0] - 2026-11-25
### Agregado
- Tablas de cursos, lecciones e inscripciones.
- Reglas RLS: cada alumno ve solo sus cursos.
### Corregido
- Precio mostrado sin formato de pesos.
```

Se actualiza en el mismo PR que cierra cada fase.

### Ejercicio
Cuando termines la Parte 1, crea a mano la etiqueta `v0.0.1` sobre el commit del README (desde la terminal) y su release desde la web. Después puedes borrarla (Releases → Delete, y `git push origin --delete v0.0.1`) o dejarla como "inicio del proyecto".
