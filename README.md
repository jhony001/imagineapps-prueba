# Gestión colaborativa de tareas

[![Task management CI](https://github.com/jhony001/imagineapps-prueba/actions/workflows/ci.yml/badge.svg)](https://github.com/jhony001/imagineapps-prueba/actions/workflows/ci.yml)

Muestra técnica full stack de un gestor colaborativo de tareas. Combina una aplicación multiplataforma en Flutter, una API REST en Node.js, MongoDB y notificaciones en tiempo real mediante Socket.IO.

## Qué demuestra

- Registro e inicio de sesión con JWT; contraseñas almacenadas mediante bcrypt.
- Tareas con estado pendiente, en progreso y completado, asignación de usuarios y acceso restringido a participantes.
- Separación de rutas, controladores, reglas de entrada, servicios y modelos.
- Notificaciones en tiempo real autenticadas: los eventos son invalidaciones mínimas y la API devuelve sólo los recursos autorizados.
- Documentación OpenAPI, pruebas unitarias y de integración, y CI para API y Flutter.

## Arquitectura

```mermaid
flowchart LR
    Mobile["Flutter / GetX"] -->|"REST · JWT"| Routes["Express · rutas y validación"]
    Routes --> Controllers["Controladores"]
    Controllers --> Services["Servicios"]
    Services --> Mongo[("MongoDB")]
    Controllers --> Events["Socket.IO · salas autenticadas"]
    Events -->|"Invalidación de tarea"| Mobile
```

El creador y los usuarios asignados son participantes de la tarea y pueden consultar, modificar y eliminar sus tareas colaborativas. La API comprueba el acceso sobre el propio recurso en las consultas y escrituras. Los registros antiguos sin creador conservan el acceso sólo para sus usuarios asignados.

## Cómo ejecutar

Requisitos: Git, Node.js 22+, MongoDB 7+ y Flutter 3.29 (Dart 3.7).

```bash
git clone https://github.com/jhony001/imagineapps-prueba.git
cd imagineapps-prueba/API
npm ci
cp .env.example .env
# Windows PowerShell: Copy-Item .env.example .env
# Editar .env con la conexión de MongoDB y un secreto JWT aleatorio.
npm start
```

Más información y ejemplos de peticiones en [API/README.md](API/README.md). Swagger: http://127.0.0.1:3000/api-docs/.

En una segunda terminal:

```bash
cd imagineapps-prueba/mobile
flutter pub get
flutter run -d chrome --dart-define=API_BASE_URL=http://127.0.0.1:3000
```

Para Android, configurar la dirección del servidor según el emulador o dispositivo, tal como se indica en [mobile/README.md](mobile/README.md).

## Verificación

```bash
cd API
npm run check
npm test
# Utilizar un MongoDB de pruebas; cada ejecución crea y elimina una base aleatoria.
TEST_DB_CONNECTIONSTRING=mongodb://127.0.0.1:27017 npm run test:integration
```

En `mobile/`: `flutter analyze`, `flutter test`, `flutter build web`.

Las pruebas de integración cubren autenticación, privacidad de los perfiles, permisos de los participantes, validación y autenticación de Socket.IO. GitHub Actions proporciona MongoDB de pruebas y ejecuta ambas suites.

## Alcance y decisiones

Es un proyecto de demostración con colaboración entre usuarios registrados, no un producto desplegado para multitenencia. Los usuarios registrados pueden consultar el directorio de correos para asignar tareas, pero nunca reciben hashes de contraseñas. Antes de operar con datos reales se requieren, entre otras cosas, TLS, almacenamiento seguro de sesión en cliente, límites de tráfico y autenticación, observabilidad, roles de negocio específicos y pruebas de carga. No se incluyen credenciales ni infraestructuras corporativas.
