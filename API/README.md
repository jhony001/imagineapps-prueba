# API REST de gestión de tareas

API Node.js/Express, Mongoose y Socket.IO. Usa JavaScript ESM y el ejecutor nativo `node:test`; no requiere Jest ni Nodemon.

## Desarrollo local

Requisitos: Node.js 22 o superior, npm y MongoDB 7 o superior.

Desde el directorio raíz del repositorio:

```bash
cd API
npm ci
cp .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Configurar `JWT_SECRET` en `.env` con el valor generado, y `DB_CONNECTIONSTRING` con la instancia local. El valor de ejemplo está vacío intencionalmente. No publicar el archivo `.env`.

```bash
npm start             # normal
npm run start:dev     # recarga mediante node --watch
```

Por defecto escucha en `127.0.0.1:3000`. Para un emulador o dispositivo en red local, puede usarse `HOST=0.0.0.0` en desarrollo controlado. En producción, establecer los orígenes permitidos en `CORS_ORIGINS`, usar HTTPS y una clave exclusiva de ese entorno.

- Salud básica del proceso: `GET /health`
- Documentación: http://127.0.0.1:3000/api-docs/
- OpenAPI JSON: http://127.0.0.1:3000/api-docs.json

## Rutas

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/auth/register` | Público; contraseña de al menos 8 caracteres |
| POST | `/auth/login` | Público |
| GET | `/users` | Autenticado; únicamente ID y correo |
| GET | `/tasks?status=pending` | Tareas del creador o de los usuarios asignados |
| POST | `/tasks` | Autenticado; creador obtenido de JWT |
| PUT | `/tasks/:id` | Participante; actualización parcial permitida |
| PATCH | `/tasks/:id/status` | Participante |
| DELETE | `/tasks/:id` | Participante |

Las rutas antiguas `/users/users` y `/tasks/tasks` (incluyendo ID y estado) se conservan como alias. El formato recomendado es `Authorization: Bearer <token>`; por compatibilidad también se acepta el JWT sin prefijo. Los recursos inexistentes o ajenos devuelven el mismo 404. Entradas inválidas devuelven 400 y tokens inválidos o expirados, 401.

### Ejemplo de registro

```bash
curl -X POST http://127.0.0.1:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@example.test","password":"demo-local-123"}'
```

La respuesta 201 contiene `id`, `email` y `token`. Copiar el token de la cuenta de desarrollo:

```bash
TOKEN='<token-de-desarrollo>'
curl -X POST http://127.0.0.1:3000/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Preparar documentación","description":"Revisar README","users":[]}'
curl http://127.0.0.1:3000/tasks -H "Authorization: Bearer $TOKEN"
```

En una tarea recién creada, el servidor establece `createdBy`, conserva el creador entre los participantes incluso si no hay asignados y valida que los IDs asignados existan. Los campos de propiedad no se aceptan desde el cliente.

### Tiempo real

Conectar a Socket.IO con `auth: { token: "<JWT>" }`. El servidor valida el JWT y une la conexión sólo a la sala de esa identidad. No acepta solicitudes de sala basadas en IDs enviados por el cliente.

Los eventos `task-created`, `task-updated`, `task-status-updated` y `task-deleted` contienen únicamente `{"_id":"..."}`. El cliente actualiza su lista con REST. Así, incluso al retirar un participante, la notificación no revela el contenido de la tarea. La nueva autenticación de Socket.IO requiere actualizar el cliente (el Flutter incluido ya es compatible).

## Pruebas

```bash
npm ci
npm run check
npm test
# MongoDB local dedicado a pruebas:
TEST_DB_CONNECTIONSTRING=mongodb://127.0.0.1:27017 npm run test:integration
# PowerShell: $env:TEST_DB_CONNECTIONSTRING="mongodb://127.0.0.1:27017"; npm run test:integration
npm audit --omit=dev
```

La suite de integración utiliza una base con nombre aleatorio, distinta de cualquier base indicada en la URI, y elimina sólo esa base al finalizar. Nunca utiliza `DB_CONNECTIONSTRING` de producción. GitHub Actions inicia un MongoDB temporal.

## Límites del proyecto

Proyecto de muestra. La política actual permite colaboración completa entre creador y usuarios asignados, incluidas edición, reasignación y eliminación. Para permisos de negocio más granulares, definir roles y pruebas adicionales. No usar como servicio público de producción sin controles de tráfico, protección de sesiones, monitoreo, rotación de secretos y TLS.
