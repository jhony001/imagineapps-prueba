# Guía para Configurar y Ejecutar un Proyecto Node.js: API de Gestión de Tareas

Esta guía está diseñada para ayudar a cualquier persona a configurar y ejecutar el proyecto **API para la gestión de tareas**, disponible en Node.js con una base de datos MongoDB.

---

## **Introducción**

El proyecto es una API diseñada para la gestión de tareas, donde los usuarios pueden registrarse, iniciar sesión y crear, actualizar, o eliminar tareas. Además, incluye autenticación mediante JWT y una interfaz de documentación interactiva usando **Swagger** para explorar los endpoints.

En esta guía te explicaremos paso a paso cómo configurar y ejecutar este proyecto en tu entorno local.

---

## **Requisitos Previos**

Antes de iniciar, asegúrate de contar con lo siguiente instalado en tu sistema:

1. **Node.js** (v14 o superior): Proporciona el entorno de ejecución necesario para este proyecto.
    - [Descargar Node.js](https://nodejs.org/)

2. **npm**: Administrador de paquetes incluido con Node.js para gestionar las dependencias.

3. **MongoDB**: Una base de datos NoSQL que el proyecto utiliza. Puedes configurarla localmente o usar un servicio en la nube como **MongoDB Atlas**.
    - [Descargar MongoDB](https://www.mongodb.com/try/download/community)

4. **Git**: Para clonar el repositorio del proyecto.
    - [Descargar Git](https://git-scm.com/)

Verifica que todo está instalado con los siguientes comandos:

```bash
node --version
npm --version
mongo --version
```

---

## **Clonación del Proyecto**

El primer paso es clonar el repositorio del proyecto desde el servicio en el que esté alojado, generalmente **GitHub**.

```bash
git clone https://github.com/tu-usuario/api-task-management.git
```

Accede al directorio del proyecto:

```bash
cd api-task-management
```

---

## **Instalación de Dependencias**

Una vez dentro del directorio del proyecto, instala todas las dependencias utilizando el administrador de paquetes `npm`.

```bash
npm install
```

Esto instalará las bibliotecas necesarias, incluyendo **Express** para las rutas, **Mongoose** para la conexión a MongoDB, y **Socket.IO** para la comunicación en tiempo real.

---

## **Configuración del Entorno**

El proyecto utiliza un archivo `.env` para configurar variables de entorno importantes, como la URL de conexión a la base de datos MongoDB, el puerto del servidor, y el secreto de JWT.

1. Crea un archivo llamado `.env` en la raíz del proyecto.
2. Copia y pega el contenido siguiente en tu archivo `.env`:

```env
HOST="0.0.0.0"
PORT=3000
DB_CONNECTIONSTRING="mongodb://localhost:27017/tasks-managment"
JWT_SECRET="somesecret"
```

### Explicación de las variables:

- **HOST:** La dirección IP donde se ejecutará el servidor. Usualmente se utiliza `0.0.0.0` para que escuche todas las interfaces de red.
- **PORT:** Especifica el puerto en el que funcionará la aplicación (puedes cambiarlo si es necesario).
- **DB_CONNECTIONSTRING:** La URL que conecta el proyecto con tu base de datos MongoDB.
- **JWT_SECRET:** Una clave secreta para firmar y validar los tokens JWT utilizados en la autenticación.

> **Nota:** Asegúrate de que el servicio de MongoDB esté activo y corriendo.

---

## **Inicialización del Servidor**

El proyecto define un script en el archivo `package.json` para ejecutar el servidor en modo desarrollo, usando **Nodemon**. Esto permite que cambies el código y recargues automáticamente el servidor.

Para iniciar el servidor, ejecuta:

```bash
npm run start:dev
```

Si el servidor se inicia correctamente, deberías ver un mensaje similar a este en la consola:

```bash
Server running on port 3000
```

Esto indica que tu API ya está en funcionamiento.

---

## **Acceso a la Documentación de la API (Swagger)**

La API está documentada utilizando **Swagger**, que proporciona una interfaz interactiva para explorar los endpoints.

1. Abre tu navegador.
2. Visita la URL:
   [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

Desde esta página podrás:

- Ver y probar los endpoints como iniciar sesión, registrar usuarios y gestionar tareas.
- Ver ejemplos de estructuras de solicitudes y respuestas.

---

## **Pruebas de la Base de Datos**

La API depende de que MongoDB esté configurada y en ejecución. Por defecto, el proyecto apunta a una base de datos local llamada `tasks-managment`.

Puedes verificar si MongoDB está corriendo con el siguiente comando en tu terminal:

```bash
mongo
```

Si necesitas cambiar la conexión a MongoDB por un servidor remoto (por ejemplo, MongoDB Atlas), puedes actualizar la variable `DB_CONNECTIONSTRING` en el archivo `.env` con la URL de conexión proporcionada por tu proveedor de base de datos.
