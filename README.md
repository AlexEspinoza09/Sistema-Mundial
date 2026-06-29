# API REST - Mundial de Futbol (con JWT)

Backend para la gestion de informacion del Mundial de Futbol: **selecciones**, **partidos**,
**usuarios** y **tabla de posiciones**, expuesto como **API REST** protegida con **JWT** y
control de acceso por **roles** (ADMIN / CONSULTA).

## Stack

| Capa | Tecnologia |
|------|------------|
| Framework | **Next.js 15** (App Router, Route Handlers) |
| Lenguaje | **TypeScript** |
| Base de datos | **SQLite** (via `better-sqlite3`, sincrono y sin servidor) |
| Autenticacion | **JWT** con `jose` (HS256) + `bcryptjs` para el hash de contrasenas |
| Validacion | **zod** |

---

## Requisitos

- **Node.js 18+** (probado con Node 22)
- npm

---

## Instalacion y ejecucion

```bash
# 1. Instalar dependencias
npm install

# 2. Crear el archivo de entorno a partir del ejemplo
cp .env.example .env      # en Windows PowerShell: Copy-Item .env.example .env

# 3. Cargar datos de ejemplo (crea la BD, el admin y datos demo)
npm run seed

# 4. Levantar el servidor de desarrollo
npm run dev
```

La API queda disponible en **http://localhost:3000**.

> La base de datos SQLite se crea automaticamente en `./data/mundial.db` la primera vez,
> aplicando el esquema de [`db/schema.sql`](db/schema.sql).

### Otros comandos

```bash
npm run build    # build de produccion
npm run start    # servir el build de produccion
npm run seed     # sembrar usuarios + datos demo (idempotente)
```

---

## Credenciales de ejemplo (tras `npm run seed`)

| Rol | Email | Password |
|-----|-------|----------|
| ADMIN | `admin@mundial.com` | `Admin1234` |
| CONSULTA | `consulta@mundial.com` | `Consulta1234` |

El **registro publico siempre crea usuarios CONSULTA**; el ADMIN se crea unicamente con el seed.

---

## Panel web (frontend)

Ademas de la API, el proyecto incluye un panel de gestion construido con Next.js
(App Router + React) que consume la propia API.

- `/login` — inicio de sesion (incluye accesos rapidos de prueba).
- `/panel` — resumen: partido destacado, metricas y resultados recientes.
- `/panel/selecciones` — CRUD de selecciones.
- `/panel/partidos` — partidos como "scorebugs", filtro por fase y registro de resultados.
- `/panel/tabla` — tabla de posiciones por grupo con zona de clasificacion.

El panel guarda el JWT en el navegador y lo envia como `Authorization: Bearer` en cada
peticion. La interfaz **respeta el rol**: un usuario CONSULTA ve la informacion pero no
muestra acciones de escritura (y la API responde 403 ante cualquier intento).

> Tras `npm run dev`, abre **http://localhost:3000** (la raiz redirige al panel).

---

## Autenticacion (JWT)

1. Llama a `POST /api/auth/login` con email y password.
2. La respuesta incluye un `token`.
3. Envia ese token en cada peticion protegida mediante el header:

```
Authorization: Bearer <token>
```

- Todos los endpoints **excepto** `register` y `login` requieren token valido.
- `POST /api/auth/logout` invalida el token actual (denylist por `jti`); despues de eso el token deja de funcionar.

### Roles y permisos

| Rol | Permisos |
|-----|----------|
| **ADMIN** | Acceso completo (lectura y escritura). |
| **CONSULTA** | Solo lectura (metodos `GET`). |

Si un usuario **CONSULTA** intenta modificar informacion (`POST`/`PUT`/`DELETE`), la API responde **HTTP 403**.

---

## Endpoints

> 🔒 = requiere token · 👑 = requiere rol ADMIN

### Autenticacion

| Metodo | Ruta | Acceso | Descripcion |
|--------|------|--------|-------------|
| POST | `/api/auth/register` | publico | Registra un usuario (rol CONSULTA) |
| POST | `/api/auth/login` | publico | Inicia sesion y devuelve un JWT |
| GET | `/api/auth/me` | 🔒 | Datos del usuario autenticado |
| POST | `/api/auth/logout` | 🔒 | Invalida el token actual |

### Selecciones

| Metodo | Ruta | Acceso | Descripcion |
|--------|------|--------|-------------|
| GET | `/api/selecciones` | 🔒 | Lista todas las selecciones |
| GET | `/api/selecciones/{id}` | 🔒 | Obtiene una seleccion |
| POST | `/api/selecciones` | 👑 | Crea una seleccion |
| PUT | `/api/selecciones/{id}` | 👑 | Actualiza una seleccion |
| DELETE | `/api/selecciones/{id}` | 👑 | Elimina una seleccion |

### Partidos

| Metodo | Ruta | Acceso | Descripcion |
|--------|------|--------|-------------|
| GET | `/api/partidos` | 🔒 | Lista todos los partidos |
| GET | `/api/partidos/{id}` | 🔒 | Obtiene un partido |
| GET | `/api/partidos/fase/{fase}` | 🔒 | Partidos por fase |
| POST | `/api/partidos` | 👑 | Crea un partido |
| PUT | `/api/partidos/{id}` | 👑 | Actualiza un partido |
| PUT | `/api/partidos/{id}/resultado` | 👑 | Registra el marcador (estado -> FINALIZADO) |
| DELETE | `/api/partidos/{id}` | 👑 | Elimina un partido |

### Tabla de posiciones

| Metodo | Ruta | Acceso | Descripcion |
|--------|------|--------|-------------|
| GET | `/api/grupos/{grupo}/tabla` | 🔒 | Tabla de posiciones del grupo |

---

## Entidades

**Usuario**: `id`, `nombre`, `email` (unico), `password` (hash bcrypt), `rol` (ADMIN \| CONSULTA).

**Seleccion**: `id`, `nombre` (unico), `continente`, `grupo`, `ranking_fifa` (entero), `entrenador`.

**Partido**: `id`, `seleccion_local_id`, `seleccion_visitante_id`, `fecha`, `estadio`, `fase`,
`goles_local`, `goles_visitante`, `estado`.

- **Fases validas**: `GRUPOS`, `OCTAVOS`, `CUARTOS`, `SEMIFINAL`, `FINAL`.
- **Estados validos**: `PROGRAMADO`, `EN_JUEGO`, `FINALIZADO`.

---

## Reglas de negocio

- Una seleccion no puede jugar contra si misma.
- Las selecciones de un partido deben existir.
- Los goles no pueden ser negativos.
- Al registrar el resultado, el estado cambia automaticamente a `FINALIZADO`.
- La tabla de posiciones calcula **PJ, PG, PE, PP, GF, GC, DG y PTS** (3 pts por victoria, 1 por empate),
  considerando solo partidos de fase `GRUPOS` en estado `FINALIZADO`, y se ordena por
  **PTS -> DG -> GF**.

## Validaciones

- Email unico; password de minimo 8 caracteres.
- Nombre de seleccion unico; ranking FIFA numerico.
- Validacion de fases y estados contra sus valores permitidos.
- Las respuestas de error usan codigos HTTP coherentes: `400` (validacion), `401` (sin/invalid token),
  `403` (rol insuficiente), `404` (no encontrado), `409` (conflicto, p. ej. duplicado o FK).

---

## Pruebas con Postman

1. Importa la coleccion [`postman/Mundial.postman_collection.json`](postman/Mundial.postman_collection.json).
2. Ejecuta **Auth > Login (ADMIN)**: el token se guarda solo en la variable `{{token}}` y lo
   reutilizan las demas peticiones.
3. Prueba los endpoints de Selecciones, Partidos y Tabla.
4. Para comprobar el **403**, ejecuta **Auth > Login (CONSULTA)** y luego intenta un POST/PUT/DELETE.

La variable `baseUrl` apunta por defecto a `http://localhost:3000`.

---

## Estructura del proyecto

```
.
├── app/
│   ├── api/
│   │   ├── auth/{register,login,me,logout}/route.ts
│   │   ├── selecciones/route.ts          # GET lista, POST
│   │   ├── selecciones/[id]/route.ts     # GET, PUT, DELETE
│   │   ├── partidos/route.ts             # GET lista, POST
│   │   ├── partidos/[id]/route.ts        # GET, PUT, DELETE
│   │   ├── partidos/[id]/resultado/route.ts
│   │   ├── partidos/fase/[fase]/route.ts
│   │   └── grupos/[grupo]/tabla/route.ts
│   ├── layout.tsx
│   └── page.tsx                          # landing con resumen de endpoints
├── lib/
│   ├── db.ts                             # conexion SQLite + init del schema
│   ├── auth.ts                           # JWT (jose) + hash (bcryptjs)
│   ├── guard.ts                          # requireAuth / requireAdmin
│   ├── http.ts                           # helpers de respuesta y parsing
│   ├── validation.ts                     # esquemas zod
│   ├── sqlite-errors.ts                  # deteccion de violaciones de constraints
│   └── repos/                            # acceso a datos (usuarios, selecciones, partidos, tabla, tokens)
├── db/
│   ├── schema.sql                        # script SQL del modelo de datos
│   └── seed.ts                           # datos de ejemplo
├── postman/Mundial.postman_collection.json
├── data/mundial.db                       # SQLite (se genera; ignorado por git)
└── .env.example
```

---

## Entregables

- [x] Codigo fuente completo
- [x] Script SQL del modelo de datos ([`db/schema.sql`](db/schema.sql))
- [x] Coleccion de Postman ([`postman/`](postman/))
- [x] README con instrucciones de instalacion y ejecucion
