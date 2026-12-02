---
title: "\"¿Quién cambió esto?\" — Envers vs. un registro de actividad para Spring Boot"
published: false
description: Hibernate Envers es la respuesta por defecto para auditar en Spring Boot. Cuándo es la opción correcta, cuándo no, y la pequeña librería que construí para el otro caso.
tags: java, springboot, hibernate, spanish
# cover_image: https://...
---

Tarde o temprano, toda aplicación de negocio recibe este ticket de soporte:

> "El vehículo 4821-KLM aparece *en taller*, pero está estacionado afuera. ¿Quién lo cambió y cuándo?"

Si no tienes un registro de auditoría, la respuesta honesta es "ni idea". Si trabajas con Spring Boot, lo primero que todo el mundo recomienda es **Hibernate Envers**. Es maduro, forma parte de Hibernate y, para ciertos problemas, es exactamente lo que necesitas.

Pero después de usarlo en una plataforma de gestión de flotas, me di cuenta de que la pregunta que mis usuarios hacían una y otra vez no era *"¿cómo estaba esta fila en la revisión 37?"*, sino *"¿quién cambió qué, y desde dónde?"*. Son problemas distintos. Así que construí [spring-audit-trail](https://github.com/Clizco/spring-audit-trail) para el segundo.

Este artículo compara las tres opciones con las que te vas a encontrar — **la auditoría de Spring Data JPA**, **Envers** y un **registro de actividad** — con código, para que elijas la que te conviene.

## Opción 1: la auditoría de Spring Data JPA

Suele ser lo primero que se usa, porque viene incluido:

```java
@Entity
@EntityListeners(AuditingEntityListener.class)
public class Vehicle {
    @CreatedBy      private String createdBy;
    @LastModifiedBy private String lastModifiedBy;
    @CreatedDate    private Instant createdAt;
    @LastModifiedDate private Instant updatedAt;
    // ...
}
```

Más `@EnableJpaAuditing` y un bean `AuditorAware` que devuelve el usuario actual.

Para lo que es, funciona muy bien: **la última persona que tocó la fila, y cuándo**. Pero no hay historial. Si `ana` cambia el estado y luego `luis` cambia el kilometraje, el cambio de `ana` desaparece. No puede responder el ticket.

## Opción 2: Hibernate Envers

Añades `hibernate-envers` y anotas tus entidades:

```java
@Entity
@Audited
public class Vehicle { ... }
```

A partir de ahí, cada insert, update y delete crea una **revisión**. Envers añade una tabla `VEHICLE_AUD` que replica a `VEHICLE`, más una tabla `REVINFO` con el número de revisión y la fecha:

```
VEHICLE_AUD
id | REV | REVTYPE | plate    | status      | mileage | workshop_id
1  | 1   | 0       | 4821-KLM | available   | 12400   | null
1  | 2   | 1       | 4821-KLM | in_workshop | 12650   | 1
```

Cada fila es un **snapshot completo** de la entidad en esa revisión, escrito **en la misma transacción** que tu cambio. Ese es el superpoder de Envers: puedes reconstruir cualquier entidad exactamente como estaba en cualquier momento, y la auditoría nunca puede contradecir a tus datos.

### Cómo saber "quién" con Envers

De fábrica, `REVINFO` tiene un número y una fecha, pero no un usuario. Para añadirlo necesitas una entidad de revisión y un listener propios:

```java
@Entity
@RevisionEntity(UserRevisionListener.class)
public class UserRevision extends DefaultRevisionEntity {
    private String username;
    // getter + setter
}

public class UserRevisionListener implements RevisionListener {
    @Override
    public void newRevision(Object revision) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        ((UserRevision) revision).setUsername(auth != null ? auth.getName() : "system");
    }
}
```

No es difícil, pero te toca a ti. Lo mismo pasa con la IP, la ruta o el User-Agent de la petición: Envers vive en la capa de persistencia y no sabe nada de HTTP.

### Cómo saber "qué cambió" con Envers

Para responder el ticket, consultas las revisiones:

```java
List<Object[]> revisions = AuditReaderFactory.get(entityManager)
    .createQuery()
    .forRevisionsOfEntity(Vehicle.class, false, true)
    .add(AuditEntity.id().eq(1L))
    .getResultList();
// cada fila: { snapshot de Vehicle, UserRevision, RevisionType }
```

Obtienes snapshots, no cambios. Para mostrar *"status: available → in_workshop"* tienes que comparar tú cada revisión con la anterior. (`@Audited(withModifiedFlag = true)` añade columnas `_MOD` que te dicen *qué* campos cambiaron, pero el valor anterior lo sigues leyendo de la revisión previa).

Nada de esto es un defecto: así funciona un modelo de snapshots. Simplemente da más trabajo cuando lo que quieres es un historial de actividad.

## Opción 3: un registro de actividad — spring-audit-trail

[spring-audit-trail](https://github.com/Clizco/spring-audit-trail) guarda **una entrada por cambio, solo con los campos que cambiaron**, junto con quién lo hizo y la petición HTTP de la que vino.

Para instalarlo basta con la dependencia (publicada en JitPack):

```xml
<dependency>
    <groupId>com.github.Clizco.spring-audit-trail</groupId>
    <artifactId>spring-audit-trail</artifactId>
    <version>v0.1.0</version>
</dependency>
```

Y ya está: sin anotaciones. Todas las `@Entity` quedan auditadas, el usuario sale de Spring Security y las entradas van a una tabla `audit_logs` que se crea sola la primera vez. Esta es la salida real después de que `ana` hace `PUT /vehicles/1`:

```json
{
  "action": "UPDATE",
  "entityType": "VEHICLE",
  "entityId": "1",
  "entityName": "4821-KLM",
  "changes": {
    "mileage": { "old": 12400, "new": 12650 },
    "status": { "old": "available", "new": "in_workshop" }
  },
  "actor": { "id": "ana", "name": "ana" },
  "method": "PUT",
  "path": "/vehicles/1",
  "ip": "0:0:0:0:0:0:0:1",
  "userAgent": "curl/8.21.0",
  "timestamp": "2026-12-01T11:18:52.073551Z"
}
```

Ticket de soporte respondido, en una sola fila.

### Cómo funciona

- **El diff sale del propio Hibernate.** La librería registra listeners de eventos de Hibernate y lee el estado anterior y el nuevo que Hibernate ya calculó en su dirty checking. Así que registra lo que realmente llegó a la base de datos, no lo que el controlador *quería* enviar.
- **Una entrada por entidad por transacción.** Crear y luego actualizar en la misma transacción se convierte en un único `CREATE` con el estado final. Una transacción que hace rollback no escribe nada.
- **El contexto HTTP se captura solo**: método, ruta, IP y User-Agent. Fuera de una petición (tareas programadas, procesos batch), el usuario es `SYSTEM`.
- **Los secretos nunca llegan al log.** Campos como `password`, `token` o `apiKey` se descartan, y puedes añadir los tuyos.

Para leer el historial:

```java
@GetMapping("/audit-logs")
AuditPage auditLogs(@RequestParam String entityId) {
    return store.find(new AuditFilter("VEHICLE", entityId, null, null, null, null), 0, 20);
}
```

Y para excluir lo que no quieras auditar:

```java
@Entity
@AuditEntity("FLEET_VEHICLE")   // cambia el nombre del tipo de entidad en el log
public class Vehicle {
    @AuditIgnore                // nunca se registra
    private String internalNotes;
}
```

### La contrapartida (léela antes de usarla)

Para no hacer más lenta ni romper nunca tu petición, las entradas se escriben **después del commit**, por defecto en un hilo en segundo plano. Eso significa que la entrega es **best effort**: si la aplicación se cae, se pueden perder entradas que estaban en cola, y no está garantizado que el log sea consistente con tus datos. Si el almacenamiento falla, tu petición se completa igual y el error va a un `AuditErrorHandler`.

También tiene límites: las colecciones (`@OneToMany`, `@ManyToMany`) no se comparan, los `UPDATE`/`DELETE` masivos en JPQL se saltan los eventos de Hibernate, y solo funciona con Hibernate.

Si necesitas una auditoría con validez legal que haga commit de forma atómica con tus datos, **usa Envers**.

## Comparación lado a lado

|  | Auditoría de Spring Data | Envers | spring-audit-trail |
|---|---|---|---|
| Historial de cambios | ❌ solo el último | ✅ una revisión por cambio | ✅ una entrada por cambio |
| Qué se guarda | 4 columnas en tu tabla | snapshot completo por revisión | solo los campos cambiados, `{ old, new }` |
| Quién | ✅ `AuditorAware` | `RevisionListener` propio | ✅ automático (Spring Security) |
| Contexto HTTP | ❌ | ❌ | ✅ automático |
| Esquema | columnas en cada entidad | tabla `_AUD` por entidad + `REVINFO` | una tabla `audit_logs` |
| Configuración por entidad | anotaciones | `@Audited` | ninguna |
| Misma transacción que los datos | ✅ | ✅ | ❌ después del commit |
| Reconstruir la entidad en el pasado | ❌ | ✅ | ❌ |

## ¿Cuál deberías usar?

- **"¿Quién tocó esta fila por última vez?"** → la auditoría de Spring Data JPA.
- **"¿Cómo estaba esta entidad el 3 de marzo?"**, o la auditoría tiene que ser transaccional (finanzas, salud, cumplimiento normativo) → **Envers**.
- **"Muéstrame quién cambió qué, y desde dónde"** — un historial de actividad para administradores y soporte → **spring-audit-trail**.

Tampoco se excluyen entre sí: muchas aplicaciones estarían bien servidas con la auditoría de Spring Data en la fila *y* un registro de actividad para el historial.

## Pruébalo

El repo incluye una pequeña API de flotas (vehículos y talleres) con dos usuarios de demo, H2 por defecto y un perfil para PostgreSQL:

```bash
git clone https://github.com/Clizco/spring-audit-trail
cd spring-audit-trail
./mvnw -pl example -am spring-boot:run
```

```bash
curl -u ana:ana-password -X PUT localhost:8080/vehicles/1 \
  -H 'Content-Type: application/json' \
  -d '{"plate":"4821-KLM","status":"in_workshop","mileage":12650,"workshopId":1}'

curl -u ana:ana-password "localhost:8080/audit-logs?entityType=VEHICLE&entityId=1"
```

Tiene licencia MIT y es joven (v0.1.0), así que cualquier comentario es muy bienvenido, sobre todo qué necesitarías antes de usarla en producción. Lo siguiente en la lista es comparar colecciones y añadir más tipos de almacenamiento.

👉 **[github.com/Clizco/spring-audit-trail](https://github.com/Clizco/spring-audit-trail)** — si te resulta útil, una ⭐ ayuda a que otros desarrolladores la encuentren.

*¿Usas Express? La misma idea para Node está en [express-audit-trail](https://github.com/Clizco/express-audit-trail).*
