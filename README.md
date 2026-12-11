# GymApp

Aplicación web para que el administrador de un gimnasio **inicie sesión, inscriba socios, consulte la lista y elimine registros**. El frontend es HTML, JavaScript modular y Tailwind CSS, y los datos viven en una API local con `json-server`.

## Tabla de contenidos

1. [Qué hace el proyecto](#qué-hace-el-proyecto)
2. [Reglas de negocio](#reglas-de-negocio)
3. [Tecnologías](#tecnologías)
4. [Estructura de carpetas](#estructura-de-carpetas)
5. [Cómo ejecutarlo](#cómo-ejecutarlo)
6. [Rutas y publicación en GitHub Pages](#rutas-y-publicación-en-github-pages)
7. [API y datos](#api-y-datos)
8. [Flujo de trabajo del equipo](#flujo-de-trabajo-del-equipo)
9. [Correcciones realizadas](#correcciones-realizadas)
10. [Seguridad](#seguridad)
11. [Mejoras futuras](#mejoras-futuras)

---

## Qué hace el proyecto

| Funcionalidad | Descripción |
|---|---|
| **Inicio de sesión** | El administrador entra con usuario y contraseña, validados contra la colección `admins` de la API. |
| **Sesión con vencimiento** | La sesión se guarda en `localStorage` y expira a los **30 minutos**. Sin sesión válida, el panel redirige al login. |
| **Inscribir socios** | Formulario con nombre, documento, fecha de nacimiento y plan. |
| **Lista de socios** | Muestra los socios registrados y permite eliminarlos con confirmación. |
| **Alertas** | Mensajes de éxito, error y confirmación con SweetAlert2. |

## Reglas de negocio

Se validan en `js/validators.js` antes de guardar un socio:

- **Todos los campos son obligatorios.**
- **Documento:** solo números, entre 6 y 10 dígitos.
- **Documento único:** antes de crear el socio se consulta la API y se rechaza si ya existe.
- **Mayoría de edad:** la fecha no puede ser futura y el socio debe tener 18 años o más; los menores deben ir a recepción con un acudiente.
- **Planes disponibles:** Mensual, Trimestral y Anual.

## Tecnologías

| Tecnología | Uso |
|---|---|
| HTML5 + JavaScript (ES Modules) | Páginas y lógica del cliente |
| [Tailwind CSS](https://tailwindcss.com/) (CDN) | Estilos |
| [SweetAlert2](https://sweetalert2.github.io/) 11 | Alertas y confirmaciones |
| [Animate.css](https://animate.style/) 4.1.1 | Animación de entrada de las filas |
| [json-server](https://github.com/typicode/json-server) `^1.0.0-beta.15` | API REST falsa sobre `db.json` |

## Estructura de carpetas

```
gymapp/
├── index.html            # Portada con enlaces a las demás páginas
├── pages/
│   ├── login.html        # Inicio de sesión del administrador
│   └── panel.html        # Panel: inscripción y lista de socios
├── js/
│   ├── config.js         # URLs base de la API
│   ├── api.js            # Llamadas fetch (socios y administradores)
│   ├── auth.js           # Sesión: leer, exigir, cerrar, redirigir
│   ├── login.js          # Lógica del formulario de login
│   ├── panel.js          # Lógica del panel de socios
│   └── validators.js     # Validaciones de socio
├── db.json               # Base de datos de ejemplo (admins y members)
├── package.json          # Script `api` y dependencia json-server
└── .github/
    └── pull_request_template.md
```

## Cómo ejecutarlo

### Requisitos

| Herramienta | Versión | Para qué |
|---|---|---|
| **Node.js** | **22.12 o superior** | Ejecutar `json-server` (la versión `1.0.0-beta.15` no funciona con Node más antiguo). Incluye `npm`. |
| **VS Code + Live Server** | cualquiera | Servir las páginas por HTTP (los módulos ES no funcionan abriendo el archivo con `file://`). |

Comprueba tu versión de Node:

```bash
node -v    # debe mostrar v22.12.0 o mayor
```

Si es menor o no está instalado, descárgalo desde [nodejs.org](https://nodejs.org/) (versión LTS reciente) o usa un gestor de versiones:

```bash
# con nvm (Linux/macOS)
nvm install 22
nvm use 22
```

### Instalación paso a paso

```bash
# 1. Entra a la carpeta del proyecto (la que contiene package.json)
cd gymapp

# 2. Instala las dependencias (crea node_modules/ con json-server)
npm install

# 3. Levanta la API en http://localhost:3000
npm run api
```

Deja esa terminal abierta: mientras la API esté corriendo, el login y el panel pueden leer y guardar datos.

Luego, en VS Code, clic derecho sobre `index.html` → **Open with Live Server** (puerto **5501**, ya configurado en `.vscode/settings.json`).

### Comprobar que todo funciona

1. Abre [http://localhost:3000/members](http://localhost:3000/members): debe mostrar la lista de socios en JSON.
2. Abre `http://localhost:5501/` → **Iniciar sesión** con las credenciales de prueba de `db.json` (colección `admins`).
3. En el panel deberías ver 3 socios, y poder inscribir y eliminar.

### Si algo falla

| Síntoma | Causa | Solución |
|---|---|---|
| `json-server: not found` | No se instalaron las dependencias, o se copió `node_modules` de otra máquina | Borra `node_modules` y ejecuta `npm install` |
| Error de versión de Node al instalar o arrancar | Node menor a 22.12 | Actualiza Node (ver arriba) |
| `EADDRINUSE: port 3000` | Otro programa usa el puerto 3000 | Ciérralo, o cambia el puerto en `package.json` **y** en `js/config.js` |
| "No pudimos conectar con el servidor" | La API no está corriendo | Ejecuta `npm run api` y deja la terminal abierta |
| Página en blanco o errores de módulos | Abriste el HTML con doble clic (`file://`) | Ábrelo con Live Server |

> **Nota:** `node_modules/` está en `.gitignore` y **no se sube al repositorio**. Quien clone el proyecto siempre debe ejecutar `npm install`.

## Rutas y publicación en GitHub Pages

`index.html` es la página principal y enlaza al resto; cada página interna tiene un enlace de regreso.

| Ruta | Archivo | Enlaza a |
|---|---|---|
| `/` | `index.html` | `pages/login.html`, `pages/panel.html` |
| `/pages/login.html` | `pages/login.html` | `../index.html` |
| `/pages/panel.html` | `pages/panel.html` | `../index.html` |

Todos los enlaces son **relativos**, así que funcionan tanto en local como bajo `https://<usuario>.github.io/gymapp/`.

**Para publicar:**

1. Sube `index.html` a la **raíz** del repositorio (junto a `pages/` y `js/`).
2. En GitHub: **Settings → Pages → Deploy from a branch**.
3. Elige la rama `main` y la carpeta `/ (root)`, y guarda.

> **Importante:** GitHub Pages solo sirve archivos estáticos. La API apunta a `http://localhost:3000`, así que en la versión publicada las páginas se ven, pero el login y el panel **no pueden leer ni guardar datos** a menos que la API esté corriendo en la misma máquina del visitante. Para que funcione en línea hay que desplegar la API en un servicio externo y cambiar `BASE_URL` en `js/config.js`.

## API y datos

`json-server` expone `db.json` como API REST en el puerto 3000. El frontend usa estos endpoints:

| Método | Endpoint | Uso |
|---|---|---|
| `GET` | `/members` | Listar socios |
| `GET` | `/members?document=…` | Verificar documento único |
| `POST` | `/members` | Crear socio |
| `DELETE` | `/members/:id` | Eliminar socio |
| `GET` | `/admins?user=…&password=…` | Validar credenciales |

Forma de un socio:

```json
{
  "id": "1",
  "name": "Ana Ruiz",
  "document": "1001001",
  "birthDate": "1995-03-10",
  "plan": "Mensual"
}
```

## Flujo de trabajo del equipo

El historial de Git sigue un flujo por tareas numeradas (GYM-5 a GYM-9: validaciones, documento único, alertas, login y guard de sesión).

- Una rama por tarea: `feature/GYM-X-nombre`, integrada con Pull Request.
- Commits con el formato `tipo(GYM-X): mensaje`, por ejemplo `feat(GYM-9): agregar guard de sesion`.
- La plantilla de PR (`.github/pull_request_template.md`) pide verificar la rama de origen, probar en el navegador, no dejar `console.log` y respetar el formato de commits.

## Correcciones realizadas

Estos errores impedían que la app funcionara y ya están corregidos y probados (login, panel, validaciones y cierre de sesión contra la API real):

| # | Archivo | Problema | Corrección |
|---|---|---|---|
| 1 | `js/api.js` | `API_URL` importado dos veces (`SyntaxError`); rompía login y panel. | Un único `import { API_URL, ADMINS_URL }` al inicio. |
| 2 | `pages/login.html` | No cargaba ningún script. | Se agregaron SweetAlert2 y `js/login.js` (`type="module"`). |
| 3 | `login.html` ↔ `js/login.js` | El JS buscaba `#login-form` y el campo `user`; el HTML tenía `loginForm` y `username`. | El JS ahora usa `#loginForm` y `username`. |
| 4 | `panel.html` ↔ `js/panel.js` | Los ids no coincidían (formulario, botón de salir, lista, mensajes). | `panel.js` usa los ids del HTML y se agregó `#adminGreeting` para el saludo. |
| 5 | `js/panel.js` | Dibujaba `div` en vez de filas de tabla y llamaba a `loadMembers()` dos veces. | Renderiza filas `<tr>` con nombre, documento, nacimiento, plan y botón Eliminar; carga una sola vez; el contador de socios se actualiza. |
| 6 | `pages/panel.html` | `panel.js` incluido dos veces. | Una sola inclusión. |
| 7 | `js/api.js` | **Hallado al probar:** `?document=1001001` nunca coincidía, porque `json-server` convierte el valor en número y lo compara con `===` contra el texto `"1001001"`. La regla de documento único no funcionaba y se podían crear socios repetidos. | `findMemberByDocument` trae los socios y compara el documento como texto (también cubre documentos con ceros a la izquierda). |
| 8 | `js/auth.js` | `SESSION_KEY` estaba duplicada en `auth.js` y `login.js`. | Se exporta desde `auth.js` y se reutiliza. |

## Seguridad

Es un proyecto de práctica; **no está pensado para producción**:

- Las contraseñas están en texto plano en `db.json`.
- Las credenciales viajan en la URL (`?user=…&password=…`).
- La sesión vive en `localStorage` y la protección ocurre solo en el navegador.
- `json-server` no tiene autenticación: cualquiera que alcance el puerto 3000 puede leer o modificar los datos.
- Por la conversión numérica de `json-server`, un usuario o contraseña formados **solo por dígitos** no coincidirían en el login.

## Mejoras futuras

- Autenticación real en un backend, con contraseñas cifradas.
- Editar socios y registrar la fecha de vencimiento de cada plan.
- Buscador y filtros por plan en la lista.
- Desplegar la API para que la versión publicada sea funcional.
- Reemplazar el CDN de Tailwind por una compilación propia.

## Repositorio

[github.com/ST1Uon3/gymapp](https://github.com/ST1Uon3/gymapp) · Licencia ISC
