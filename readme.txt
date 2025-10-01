 Resumen Completo del Proyecto
🎯 ¿Qué estamos construyendo?
Un Sistema de Reservas de Hotel - Backend API RESTful completo que permitirá gestionar usuarios, habitaciones y reservas de un hotel.

🏗️ Tipo de Proyecto
Backend API REST desarrollado con arquitectura MVC (Modelo-Vista-Controlador) adaptada para APIs, donde:

Modelos: Interactúan con la base de datos MySQL
Controladores: Contienen la lógica de negocio
Rutas: Definen los endpoints de la API
Middlewares: Gestionan autenticación y validaciones


🛠️ Herramientas y Tecnologías Utilizadas
Backend:

Node.js - Entorno de ejecución JavaScript
Express.js - Framework web para crear la API
MySQL - Base de datos relacional
mysql2 - Driver de MySQL con soporte para Promises

Seguridad:

bcryptjs - Hash de contraseñas
jsonwebtoken (JWT) - Autenticación basada en tokens
cors - Control de acceso entre orígenes

Desarrollo:

dotenv - Gestión de variables de entorno
nodemon - Recarga automática del servidor en desarrollo

Frontend (futuro):

Angular - Consumirá esta API


📁 Estructura del Proyecto
backend/
├── server.js                    # Punto de entrada principal
├── .env                         # Variables de entorno
├── package.json                 # Dependencias
└── src/
    ├── config/
    │   ├── config.js           # Configuración centralizada
    │   └── db.js               # Pool de conexiones MySQL
    ├── controllers/
    │   ├── auth.controller.js  # ✅ Lógica de autenticación
    │   ├── room.controller.js  # ⏳ Pendiente
    │   └── booking.controller.js # ⏳ Pendiente
    ├── models/
    │   ├── User.js             # ✅ Modelo de usuarios
    │   ├── Room.js             # ⏳ Pendiente
    │   └── Booking.js          # ⏳ Pendiente
    ├── routes/
    │   ├── auth.routes.js      # ✅ Rutas de autenticación
    │   ├── room.routes.js      # ⏳ Pendiente
    │   └── booking.routes.js   # ⏳ Pendiente
    ├── middlewares/
    │   └── auth.middleware.js  # ✅ Verificación JWT y roles
    ├── utils/
    │   └── jwt.js              # ✅ Funciones JWT
    └── tests/
        └── reservation.test.js # ⏳ Pendiente

🗄️ Base de Datos (MySQL)
Tablas Creadas:
1. users ✅
sql- id (INT, PK, AUTO_INCREMENT)
- name (VARCHAR)
- email (VARCHAR, UNIQUE)
- password (VARCHAR) - hasheada con bcrypt
- role (ENUM: 'cliente', 'admin')
- created_at (TIMESTAMP)
2. rooms ✅ (creada pero sin implementar)
sql- id (INT, PK)
- number (VARCHAR, UNIQUE)
- type (VARCHAR)
- description (TEXT)
- price (DECIMAL)
- capacity (INT)
- status (ENUM: 'disponible', 'mantenimiento')
- created_at (TIMESTAMP)
3. bookings ✅ (creada pero sin implementar)
sql- id (INT, PK)
- user_id (INT, FK → users)
- room_id (INT, FK → rooms)
- check_in (DATE)
- check_out (DATE)
- total (DECIMAL)
- status (ENUM: 'pendiente', 'confirmada', 'cancelada')
- created_at (TIMESTAMP)

✅ Lo que YA está COMPLETO y FUNCIONAL
1. Módulo de Autenticación (100% completo)
Endpoints implementados:

✅ POST /api/auth/register - Registro de usuarios
✅ POST /api/auth/login - Iniciar sesión
✅ GET /api/auth/me - Información del usuario autenticado (protegido)

Características funcionando:

✅ Registro de usuarios con rol (cliente/admin)
✅ Hash de contraseñas con bcrypt (10 rondas)
✅ Generación de tokens JWT
✅ Login con validación de credenciales
✅ Middleware de autenticación (verifica token Bearer)
✅ Middleware de autorización (verifica rol admin)
✅ Validaciones:

Email único
Formato de email válido
Contraseña mínimo 6 caracteres
Campos requeridos


✅ Manejo de errores personalizado
✅ CORS configurado para Angular

Seguridad implementada:

✅ Contraseñas nunca se guardan en texto plano
✅ Contraseñas nunca se devuelven en respuestas JSON
✅ JWT con secret seguro en variables de entorno
✅ Tokens con expiración (7 días por defecto)
✅ Validación de formato de token (Bearer)
✅ Mensajes de error genéricos (no revelan información sensible)

Archivos completados:

✅ src/config/config.js
✅ src/config/db.js
✅ src/utils/jwt.js
✅ src/models/User.js
✅ src/controllers/auth.controller.js
✅ src/middlewares/auth.middleware.js
✅ src/routes/auth.routes.js
✅ server.js
✅ .env


⏳ Lo que FALTA por implementar
2. Módulo de Habitaciones (Rooms) - Siguiente paso

⏳ Modelo Room.js
⏳ Controller room.controller.js
⏳ Routes room.routes.js
⏳ Endpoints:

GET /api/rooms - Listar habitaciones (con filtros)
GET /api/rooms/:id - Detalle de habitación
POST /api/rooms - Crear habitación (admin)
PUT /api/rooms/:id - Editar habitación (admin)
DELETE /api/rooms/:id - Eliminar habitación (admin)



3. Módulo de Reservas (Bookings) - Pendiente

⏳ Modelo Booking.js
⏳ Controller booking.controller.js
⏳ Routes booking.routes.js
⏳ Lógica de verificación de disponibilidad
⏳ Transacciones SQL (evitar doble reserva)
⏳ Endpoints:

POST /api/bookings - Crear reserva
GET /api/bookings - Listar reservas (usuario: solo suyas, admin: todas)
GET /api/bookings/:id - Detalle de reserva
PATCH /api/bookings/:id/cancel - Cancelar reserva



4. Mejoras Adicionales - Opcional

⏳ Validaciones con express-validator
⏳ Tests unitarios
⏳ Rate limiting
⏳ Logger (winston o morgan)
⏳ Paginación en listados
⏳ Documentación API (Swagger)
⏳ Subida de imágenes de habitaciones
⏳ Notificaciones por email


🔐 Flujo de Autenticación Implementado
1. Usuario se registra → POST /api/auth/register
   ↓
2. Sistema hashea contraseña con bcrypt
   ↓
3. Guarda usuario en BD
   ↓
4. Genera token JWT con {id, email, role}
   ↓
5. Devuelve token al cliente

---

Login:
1. Usuario envía email + password → POST /api/auth/login
   ↓
2. Sistema busca usuario por email
   ↓
3. Compara contraseña con bcrypt.compare()
   ↓
4. Si es válida, genera nuevo token JWT
   ↓
5. Devuelve token al cliente

---

Rutas Protegidas:
1. Cliente envía request con header:
   Authorization: Bearer {token}
   ↓
2. Middleware auth.middleware verifica token
   ↓
3. Si es válido, decodifica y obtiene {id, email, role}
   ↓
4. Agrega req.user = {id, email, role}
   ↓
5. Pasa al siguiente middleware/controller

🎯 Funcionalidades Clave del Sistema Completo
Usuarios:

✅ Registro y login
✅ Autenticación con JWT
✅ Roles: cliente y administrador
⏳ Perfil de usuario

Habitaciones:

⏳ CRUD completo (solo admin puede crear/editar/eliminar)
⏳ Listado público con filtros
⏳ Búsqueda por disponibilidad
⏳ Tipos de habitación, precios, capacidad

Reservas:

⏳ Crear reserva con verificación de disponibilidad
⏳ Prevenir dobles reservas (transacciones SQL)
⏳ Historial de reservas del usuario
⏳ Cancelar reservas
⏳ Admin puede ver todas las reservas


📈 Progreso Actual
Progreso General: ████████░░░░░░░░░░░░ 40%

✅ Configuración inicial        [████████████] 100%
✅ Base de datos                [████████████] 100%
✅ Autenticación (JWT)          [████████████] 100%
⏳ Habitaciones (CRUD)          [░░░░░░░░░░░░]   0%
⏳ Reservas (lógica compleja)   [░░░░░░░░░░░░]   0%
⏳ Tests                        [░░░░░░░░░░░░]   0%
⏳ Validaciones avanzadas       [░░░░░░░░░░░░]   0%

🚀 Siguiente Paso Inmediato
Implementar el Módulo de Habitaciones (Rooms):

Crear src/models/Room.js con métodos CRUD
Crear src/controllers/room.controller.js con la lógica
Crear src/routes/room.routes.js con los endpoints
Proteger rutas de creación/edición/eliminación (solo admin)
Implementar filtros de búsqueda
Probar todos los endpoints con Postman


💡 Decisiones de Diseño Importantes

JWT sin base de datos: Los tokens no se guardan en BD (stateless)
Bcrypt: Hash con 10 rondas (balance seguridad/performance)
Roles simples: Solo 2 roles (cliente/admin) - escalable a más
Queries parametrizadas: Prevención de SQL injection
Middleware modular: Fácil reutilización en diferentes rutas
Variables de entorno: Configuración separada del código


🎓 Conceptos Aplicados

✅ API REST (CRUD, status codes correctos)
✅ Autenticación basada en tokens (JWT)
✅ Hash de contraseñas (bcrypt)
✅ Middleware personalizado
✅ Arquitectura MVC
✅ Promesas y async/await
✅ Pool de conexiones MySQL
✅ Variables de entorno
✅ Manejo de errores centralizado
⏳ Transacciones SQL (pendiente para reservas)
⏳ Testing (pendiente)