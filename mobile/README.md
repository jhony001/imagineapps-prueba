# Cliente Flutter — Gestión colaborativa de tareas

Aplicación multiplataforma que permite iniciar sesión, registrarse, consultar tareas autorizadas, crearlas, actualizarlas y eliminarlas. GetX administra el estado de la interfaz, Dio consume REST y Socket.IO avisa de cambios en tiempo real.

## Requisitos

- Flutter 3.29 / Dart 3.7, versión de desarrollo de este proyecto.
- API Node.js y MongoDB en ejecución ([instrucciones de API](../API/README.md)).

```bash
cd mobile
flutter pub get
flutter run -d chrome --dart-define=API_BASE_URL=http://127.0.0.1:3000
```

El servidor no está codificado con una dirección LAN fija. Es configurable mediante `--dart-define=API_BASE_URL=...`; `SOCKET_BASE_URL` es opcional y toma la misma URL por defecto.

- Emulador de Android: `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000`.
- Dispositivo físico en la LAN de desarrollo: usar la IP del equipo que ejecuta el backend, con `HOST=0.0.0.0` en su entorno y acceso de red permitido (no publicar el backend de desarrollo en Internet).
- En una publicación real usar una URL HTTPS y el almacenamiento de sesión adecuado a cada plataforma.

## Organización

- `lib/pages/`: pantallas de inicio, registro y tareas.
- `lib/controllers/`: estado de GetX.
- `lib/models/`: mapeo de respuestas y payloads.
- `lib/services/`: llamadas REST.
- `lib/socket/`: sesión autenticada e invalidación de tareas.

Las conexiones Socket.IO envían el JWT en el handshake. Los eventos recibidos no contienen datos completos de terceros: disparan una recarga de las tareas que el servidor autoriza. Al reconectar se sincroniza el estado; al cerrar sesión se desconecta el socket y se elimina la sesión local.

## Verificación

```bash
flutter analyze
flutter test
flutter build web
```

El CI bloquea advertencias e información del analizador, pruebas fallidas y errores de compilación. En Android solo las compilaciones de depuración permiten tráfico HTTP sin cifrar; las compilaciones de release requieren HTTPS/WSS.

## Nota de seguridad

Es una aplicación de demostración. El cliente almacena la sesión localmente para poder restaurarla; para desplegar con usuarios reales hay que elegir almacenamiento seguro en dispositivos y una estrategia de sesiones segura en web, proteger el frontend de inyección, configurar HTTPS y controles de origen y tráfico.
