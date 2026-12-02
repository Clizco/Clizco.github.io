---
title: "Your request logs are not an audit trail (and how to add one to Express in one line)"
published: false
description: Morgan tells you a PUT happened. It doesn't tell you who changed which record, from what to what. Here's how to get a real audit trail in Express without touching every route.
tags: node, express, javascript, security
# cover_image: https://...
---

Here's a support ticket I've received more than once:

> "The customer's address changed last week and their order went to the wrong place. Who changed it?"

The first thing I did was open the logs. And there it was:

```
PUT /api/customers/381 200 42ms
```

That's it. A request happened. No user, no idea what the address was before, no idea what it was changed to. The logs were doing their job — **request logs are for debugging and monitoring** — but that's not what I needed.

What I needed was an **audit trail**: a record of *who* changed *what*, *when*, and *from where*. This post is about the difference, the usual ways to get one in Node, and the small library I ended up extracting from a production project: [express-audit-trail](https://github.com/Clizco/express-audit-trail).

## Request logs vs. audit trails

|  | Request log (morgan, pino-http) | Audit trail |
|---|---|---|
| Question it answers | "Is the API healthy? Why was this slow?" | "Who changed this, and what was it before?" |
| Records | every request: method, path, status, time | only changes: creates, updates, deletes |
| Who | not by default | ✅ the authenticated user |
| What changed | not by default | ✅ the entity, its id, the new values (and ideally the old ones) |
| Lifetime | days or weeks, rotated | months or years, queryable |
| Audience | developers, ops | support, admins, auditors |

You *can* bend a request logger into an audit log — log the body, add the user, filter out GETs, scrub passwords, ship it to a database you can query… — but at that point you're building an audit trail, just a fragile one.

## The usual options in Node

**1. Log by hand in every route.**

```js
await auditLog.create({ userId: req.user.id, action: "UPDATE", entity: "customer", entityId: id, changes: req.body });
```

Works on day one. By month six, half the new routes don't have it, and one of them logs `req.body` with a password in it.

**2. Database triggers.** They catch *every* change, even from scripts and migrations, inside the same transaction. But the database doesn't know which app user made the request unless you pass it in (for example with a session variable in PostgreSQL on every connection), and the logic lives in SQL that's hard to test and easy to forget during migrations.

**3. ORM hooks** (Mongoose middleware, Sequelize hooks, Prisma client extensions). Closer to the data, but tied to one ORM, and they still don't know about the HTTP request — you end up threading the user through with `AsyncLocalStorage`.

**4. Middleware at the HTTP layer.** This is the one place where you know **both** the user (your auth middleware already put it on `req.user`) **and** the data (`req.body`, `req.params`, the response). That's the approach I went with.

## express-audit-trail

```bash
npm install express-audit-trail
```

```js
import { auditTrail, mysqlStore } from "express-audit-trail";

app.use(express.json());
app.use(authMiddleware); // sets req.user = { id, email, role }
app.use(auditTrail({ store: mysqlStore(pool) }));
```

One line, mounted after your body parser and auth middleware. From then on, every successful `POST`, `PUT`, `PATCH` and `DELETE` produces an entry like this:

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

It came out of a fleet-management platform where it keeps the change history of 18 API modules, so it's been through real traffic.

### What it figures out on its own

- **The action** from the HTTP method: `POST` → `CREATE`, `PUT`/`PATCH` → `UPDATE`, `DELETE` → `DELETE`.
- **The entity type** from the URL: `/api/exit-orders/7` → `EXIT_ORDERS` (set `basePath: "/api"` so it doesn't become `API`).
- **The entity id** from the JSON response (`id`, `_id`, `insertId`), then `req.params.id`, then `req.body.id` — so creates get the id your database just generated.
- **A readable name** from `name`, `title`, `email`, `username` or `slug`, so the log says `ABC-123` and not just `42`.
- **The user** from `req.user`, or whatever you return from `getActor(req)`.

Failed requests (4xx, 5xx) aren't recorded: nothing changed.

### Secrets never reach the log

This is the bug I've seen most often in hand-rolled audit logs. `password`, `token`, `secret`, `apiKey`, `cookie`, `cardNumber`, `cvv` and friends are removed **at any depth**, and in any naming style: `password` also catches `user_password`, `userPassword` and `PASSWORD_HASH` — but not `passwordless`. Add your own with `redact: ["ssn"]`.

### Before and after

An HTTP middleware sees what the client *sent*, not what the row looked like before. For the routes where that matters, tell it:

```js
import { setAudit } from "express-audit-trail";

app.put("/api/customers/:id", async (req, res) => {
  const before = await customers.findById(req.params.id);
  const updated = await customers.update(req.params.id, req.body);

  setAudit(res, { before, meta: { reason: req.body.reason } });
  res.json(updated);
});
```

Now the entry has `before: { address: "Calle Mayor 1" }` next to `changes: { address: "Calle Menor 9" }` — which is exactly what the support ticket needed. `setAudit` also lets a route rename the entity, override the name, or opt out with `{ skip: true }`.

### It never slows down or breaks a request

The entry is built on the response's `finish` event, **after** the client already has its answer. If the store is down, or your `getActor` throws, the error goes to `onError` (by default `console.error`) and the request is unaffected. An audit log that can take your API down is worse than no audit log.

### Storage

```js
mysqlStore(pool)      // MySQL / MariaDB, creates `audit_logs` on first write
postgresStore(pool)   // PostgreSQL, JSONB columns and indexes
memoryStore()         // tests and demos
```

Or anything with a `save` method:

```js
const mongoStore = { save: (entry) => db.collection("audit_logs").insertOne(entry) };
```

## The trade-offs (be honest with yourself)

The HTTP layer is a great place for an audit trail, but it's not magic:

- **It records the request, not the database.** `changes` is the (redacted) request body. If a route transforms the data before saving, or a trigger changes other rows, the log won't see it. Use `setAudit` when the difference matters.
- **Only HTTP traffic.** Cron jobs, queue workers, migrations and manual SQL are invisible to it. If those change important data, audit them separately — or use triggers.
- **Best effort, not transactional.** The entry is written after the response. If the process crashes in between, or the store fails, that entry is lost (and reported to `onError`). If you need an audit log that's guaranteed to commit with your data — finance, healthcare, compliance — write it in the same database transaction instead.

For the use case it's built for — *"show support and admins who changed what"* — those trade-offs have been well worth it: one line covers every route you have today and every route someone adds tomorrow.

## Try it in 30 seconds

No database needed:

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

You'll see a `CREATE` for `PRODUCTS`, id `1`, name `Laptop` — and no password.

It's TypeScript, ESM and CommonJS, supports Express 4 and 5, and has zero runtime dependencies. MIT-licensed.

👉 **[github.com/Clizco/express-audit-trail](https://github.com/Clizco/express-audit-trail)** — issues and PRs are welcome (a MongoDB or SQLite store would be a great first contribution), and if it saves you some time, a ⭐ helps other developers find it.

*Using Spring Boot? I wrote about the same problem from the Hibernate side: [Envers vs. an activity log for Spring Boot](https://clizco.github.io/blog/spring-audit-trail-vs-envers-en/).*
