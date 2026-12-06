# Auth, Account y Administración

## Descripción

Módulos responsables de la autenticación, seguridad, gestión de perfiles y administración de usuarios de ApiCenar.

## Autenticación

| Método | Endpoint |
|---|---|
| POST | `/api/auth/login` |
| POST | `/api/auth/register/client` |
| POST | `/api/auth/register/delivery` |
| POST | `/api/auth/register/commerce` |
| POST | `/api/auth/confirm-email` |
| POST | `/api/auth/forgot-password` |
| POST | `/api/auth/reset-password` |
| POST | `/api/auth/resend-activation` |
| GET | `/api/auth/commerce-types` |

El login recibe `userNameOrEmail` y `password` y retorna el token JWT, su fecha de expiración y los datos básicos del usuario.

Los usuarios registrados inicialmente permanecen inactivos hasta confirmar su correo electrónico.

Los registros de clientes y deliveries reciben la imagen mediante el campo `profileImage`. Los comercios utilizan `logo`.

## Account

| Método | Endpoint |
|---|---|
| GET | `/api/account/me` |
| PATCH | `/api/account/me` |

Permite consultar y actualizar el perfil del usuario autenticado según su rol. Las imágenes se reciben mediante multipart/form-data.

## Admin Users

| Método | Endpoint |
|---|---|
| GET | `/api/admin/users/clients` |
| GET | `/api/admin/users/deliveries` |
| GET | `/api/admin/users/commerces` |
| GET | `/api/admin/users/admins` |
| POST | `/api/admin/users/admins` |
| PATCH | `/api/admin/users/admins/:id` |
| PATCH | `/api/admin/users/:id/status` |

Los listados admiten paginación, búsqueda, filtros y ordenamiento.

Parámetros disponibles:

- page
- pageSize
- search
- isActive
- isAvailable
- isDefault
- commerceTypeId
- sortBy
- sortDirection

Los filtros disponibles dependen del rol consultado.

El cambio de estado recibe `isActive` como valor booleano.

Los administradores no pueden editarse ni modificar su propio estado. El administrador predeterminado está protegido contra modificaciones desde estos endpoints.

## Admin Dashboard

| Método | Endpoint |
|---|---|
| GET | `/api/admin/dashboard` |

Retorna el total de pedidos, pedidos del día, usuarios activos e inactivos por rol y total de productos.

Los pedidos del día se calculan utilizando UTC-4.

## Seguridad

- Autenticación mediante JWT.
- Contraseñas cifradas mediante hash bcrypt.
- Tokens de activación y recuperación almacenados mediante hash SHA-256.
- Expiración de tokens.
- Validación del estado del usuario.
- Autorización mediante roles.
- Respuestas HTTP 401 y 403.
- Limitación de solicitudes de autenticación.
- Validación de archivos y formularios.

## Dependencias requeridas

- express
- mongoose
- bcryptjs
- jsonwebtoken
- nodemailer
- multer
- express-validator
- express-rate-limit

## Variables de entorno

- JWT_SECRET
- JWT_EXPIRES_IN
- APP_BASE_URL
- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASS
- SMTP_FROM
- UPLOADS_DIR
- SEED_ADMIN_PASSWORD
- SEED_ADMIN_USERNAME
- SEED_ADMIN_EMAIL
- SEED_ADMIN_PHONE

## Seed inicial

El archivo `src/seeds/initialSeed.js` exporta la función `runSeed`, encargada de crear el administrador predeterminado y establecer el ITBIS inicial en 18, conservando los registros existentes.

Debe ejecutarse después de establecer la conexión con MongoDB.

## Integración

Los routers deben registrarse en el servidor principal bajo los siguientes prefijos:

- `/api/auth`
- `/api/account`
- `/api/admin/users`
- `/api/admin/dashboard`

El directorio de imágenes debe publicarse mediante la ruta `/uploads`.

## Estado

Código base implementado y sintaxis JavaScript verificada.

Pendiente la integración con el servidor principal, instalación de dependencias, configuración SMTP, documentación Swagger, revisión del contrato definitivo de la API y pruebas funcionales.

También queda pendiente revisar la revocación de tokens después de reactivar usuarios y la consistencia de las operaciones que modifican varias colecciones.