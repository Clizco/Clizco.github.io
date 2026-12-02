---
title: "Tus logs de peticiones no son un registro de auditoría (y cómo añadir uno a Express en una línea)"
published: false
description: Morgan te dice que hubo un PUT. No te dice quién cambió qué registro, ni de qué valor a cuál. Así se consigue un registro de auditoría de verdad en Express sin tocar cada ruta.
tags: node, express, javascript, spanish
# cover_image: https://...
---

Este es un ticket de soporte que he recibido más de una vez:

> "La dirección del cliente cambió la semana pasada y su pedido llegó al sitio equivocado. ¿Quién la cambió?"

Lo primero que hice fue abrir los logs. Y ahí estaba:

```
PUT /api/customers/381 200 42ms
```

Eso es todo. Hubo una petición. Ni usuario, ni cuál era la dirección antes, ni a cuál se cambió. Los logs estaban haciendo su trabajo — **los logs de peticiones sirven para depurar y monitorizar** — pero no era lo que yo necesitaba.

Lo que necesitaba era un **registro de auditoría** (audit trail): quién cambió qué, cuándo y desde dónde. Este artículo va de esa diferencia, de las formas habituales de conseguirlo en Node, y de la pequeña librería que acabé extrayendo de un proyecto en producción: [express-audit-trail](https://github.com/Clizco/express-audit-trail).

## Logs de peticiones vs. registro de auditoría

|  | Log de peticiones (morgan, pino-http) | Registro de auditoría |
|---|---|---|
| Qué pregunta responde | "¿La API está bien? ¿Por qué fue lento esto?" | "¿Quién cambió esto, y qué había antes?" |
| Qué registra | cada petición: método, ruta, estado, tiempo | solo cambios: creaciones, actualizaciones, borrados |
| Quién | no por defecto | ✅ el usuario autenticado |
| Qué cambió | no por defecto | ✅ la entidad, su id, los valores nuevos (e idealmente los anteriores) |
| Duración | días o semanas, con rotación | meses o años, consultable |
| Para quién | desarrolladores, operaciones | soporte, administradores, auditores |

*Puedes* forzar un logger de peticiones para que haga de auditoría — registrar el body, añadir el usuario, filtrar los GET, quitar las contraseñas, mandarlo a una base de datos que se pueda consultar… — pero a esas alturas estás construyendo un registro de auditoría, solo que uno frágil.

## Las opciones habituales en Node

**1. Registrar a mano en cada ruta.**

```js
await auditLog.create({ userId: req.user.id, action: "UPDATE", entity: "customer", entityId: id, changes: req.body });
```

Funciona el primer día. A los seis meses, la mitad de las rutas nuevas no lo tienen, y una de ellas guarda un `req.body` con una contraseña dentro.

**2. Triggers de base de datos.** Capturan *todos* los cambios, incluso los de scripts y migraciones, dentro de la misma transacción. Pero la base de datos no sabe qué usuario de la aplicación hizo la petición a menos que se lo pases (por ejemplo, con una variable de sesión en PostgreSQL en cada conexión), y la lógica vive en SQL, difícil de testear y fácil de olvidar en una migración.

**3. Hooks del ORM** (middleware de Mongoose, hooks de Sequelize, extensiones de Prisma). Más cerca de los datos, pero atados a un ORM, y siguen sin saber nada de la petición HTTP: acabas pasando el usuario con `AsyncLocalStorage`.

**4. Un middleware en la capa HTTP.** Es el único sitio donde conoces **a la vez** al usuario (tu middleware de autenticación ya lo dejó en `req.user`) **y** los datos (`req.body`, `req.params`, la respuesta). Es el enfoque que elegí.

## express-audit-trail

```bash
npm install express-audit-trail
```

```js
import { auditTrail, mysqlStore } from "express-audit-trail";

app.use(express.json());
app.use(authMiddleware); // pone req.user = { id, email, role }
app.use(auditTrail({ store: mysqlStore(pool) }));
```

Una línea, montada después del parser del body y del middleware de autenticación. A partir de ahí, cada `POST`, `PUT`, `PATCH` y `DELETE` exitoso genera una entrada como esta:

```json
{
  "action": "UPDATE",
  "entityType": "VEHICLES",
  "entityId": "42",
  "entityName": "ABC-123",
  "changes": { "status": "in_workshop" },
  "before": { "status": "available" },
  "actor": { "id": 7, "email": "ana@example.com", "role": "admin" },
  "method": "PUT",
  "path": "/vehicles/42",
  "statusCode": 200,
  "ip": "203.0.113.10",
  "userAgent": "Mozilla/5.0 ...",
  "timestamp": "2026-10-05T14:32:10.000Z"
}
```

Salió de una plataforma de gestión de flotas, donde guarda el historial de cambios de 18 módulos de la API, así que ya ha pasado por tráfico real.

### Lo que deduce por su cuenta

- **La acción**, a partir del método HTTP: `POST` → `CREATE`, `PUT`/`PATCH` → `UPDATE`, `DELETE` → `DELETE`.
- **El tipo de entidad**, a partir de la URL: `/api/exit-orders/7` → `EXIT_ORDERS` (con `basePath: "/api"` para que no salga `API`).
- **El id de la entidad**, de la respuesta JSON (`id`, `_id`, `insertId`), luego de `req.params.id` y luego de `req.body.id`. Así, en las creaciones se guarda el id que acaba de generar tu base de datos.
- **Un nombre legible**, de `name`, `title`, `email`, `username` o `slug`, para que el log diga `ABC-123` y no solo `42`.
- **El usuario**, de `req.user`, o de lo que devuelva tu `getActor(req)`.

Las peticiones fallidas (4xx, 5xx) no se registran: no cambió nada.

### Los secretos nunca llegan al log

Es el error que más he visto en registros de auditoría hechos a mano. `password`, `token`, `secret`, `apiKey`, `cookie`, `cardNumber`, `cvv` y compañía se eliminan **a cualquier profundidad** y en cualquier estilo de nombre: `password` también atrapa `user_password`, `userPassword` y `PASSWORD_HASH`, pero no `passwordless`. Puedes añadir los tuyos con `redact: ["dni"]`.

### Antes y después

Un middleware HTTP ve lo que el cliente *envió*, no cómo estaba el registro antes. En las rutas donde eso importa, díselo:

```js
import { setAudit } from "express-audit-trail";

app.put("/api/customers/:id", async (req, res) => {
  const before = await customers.findById(req.params.id);
  const updated = await customers.update(req.params.id, req.body);

  setAudit(res, { before, meta: { reason: req.body.reason } });
  res.json(updated);
});
```

Ahora la entrada tiene `before: { address: "Calle Mayor 1" }` junto a `changes: { address: "Calle Menor 9" }`, que es justo lo que pedía el ticket. `setAudit` también permite a una ruta cambiar el tipo de entidad, el nombre, o excluirse con `{ skip: true }`.

### Nunca hace más lenta ni rompe una petición

La entrada se construye en el evento `finish` de la respuesta, **cuando el cliente ya tiene su respuesta**. Si el almacenamiento está caído, o tu `getActor` lanza un error, el error va a `onError` (por defecto, `console.error`) y la petición no se entera. Un registro de auditoría que puede tumbar tu API es peor que no tener ninguno.

### Almacenamiento

```js
mysqlStore(pool)      // MySQL / MariaDB, crea `audit_logs` en la primera escritura
postgresStore(pool)   // PostgreSQL, columnas JSONB e índices
memoryStore()         // tests y demos
```

O cualquier cosa con un método `save`:

```js
const mongoStore = { save: (entry) => db.collection("audit_logs").insertOne(entry) };
```

## Las contrapartidas (sé honesto contigo mismo)

La capa HTTP es un gran sitio para un registro de auditoría, pero no hace magia:

- **Registra la petición, no la base de datos.** `changes` es el body de la petición (sin secretos). Si una ruta transforma los datos antes de guardarlos, o un trigger cambia otras filas, el log no lo ve. Usa `setAudit` cuando la diferencia importe.
- **Solo tráfico HTTP.** Las tareas programadas, los workers de colas, las migraciones y el SQL manual le son invisibles. Si cambian datos importantes, audítalos por separado, o usa triggers.
- **Best effort, no transaccional.** La entrada se escribe después de la respuesta. Si el proceso se cae entre medias, o el almacenamiento falla, esa entrada se pierde (y se notifica a `onError`). Si necesitas un registro garantizado junto con tus datos — finanzas, salud, cumplimiento normativo — escríbelo en la misma transacción de la base de datos.

Para el caso para el que está pensada — *"enseñar a soporte y a los administradores quién cambió qué"* — esas contrapartidas han valido mucho la pena: una línea cubre todas las rutas que tienes hoy y todas las que alguien añada mañana.

## Pruébala en 30 segundos

Sin base de datos:

```js
import express from "express";
import { auditTrail, memoryStore } from "express-audit-trail";

const store = memoryStore();
const app = express();

app.use(express.json());
app.use(auditTrail({ store }));

app.post("/products", (req, res) => res.status(201).json({ id: 1, ...req.body }));
app.get("/audit-logs", (_req, res) => res.json(store.entries));

app.listen(3000);
```

```bash
curl -X POST localhost:3000/products -H "Content-Type: application/json" \
  -d '{"name":"Laptop","password":"hunter2"}'
curl localhost:3000/audit-logs
```

Verás un `CREATE` de `PRODUCTS`, id `1`, nombre `Laptop`, y ninguna contraseña.

Está escrita en TypeScript, funciona con ESM y CommonJS, soporta Express 4 y 5 y no tiene dependencias en tiempo de ejecución. Licencia MIT.

👉 **[github.com/Clizco/express-audit-trail](https://github.com/Clizco/express-audit-trail)** — issues y PRs bienvenidos (un store para MongoDB o SQLite sería una gran primera contribución), y si te ahorra tiempo, una ⭐ ayuda a que otros desarrolladores la encuentren.

*¿Usas Spring Boot? Escribí sobre el mismo problema desde el lado de Hibernate: [Envers vs. un registro de actividad para Spring Boot](https://clizco.github.io/blog/spring-audit-trail-vs-envers/).*
