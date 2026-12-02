---
title: "\"Who changed this?\" — Envers vs. an activity log for Spring Boot"
published: false
description: Hibernate Envers is the default answer for auditing in Spring Boot. Here's when it's the right one, when it isn't, and the small library I built for the other case.
tags: java, springboot, hibernate, database
# cover_image: https://...
---

Every business app eventually gets this support ticket:

> "Vehicle 4821-KLM shows as *in workshop*, but it's parked outside. Who changed it, and when?"

If you don't have an audit trail, the honest answer is "no idea". If you're on Spring Boot, the first thing everyone recommends is **Hibernate Envers**. It's mature, it's part of Hibernate, and for some problems it's exactly right.

But after using it in a fleet-management platform, I realised the question my users kept asking wasn't *"what did this row look like at revision 37?"* — it was *"who changed what, and from where?"*. Those are different problems. So I built [spring-audit-trail](https://github.com/Clizco/spring-audit-trail) for the second one.

This post compares the three options you'll run into — **Spring Data JPA auditing**, **Envers**, and an **activity log** — with code, so you can pick the one that fits.

## Option 1: Spring Data JPA auditing

Often the first thing people reach for, because it's built in:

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

Plus `@EnableJpaAuditing` and an `AuditorAware` bean that returns the current user.

It's great for what it is: **the last person who touched the row, and when**. But there's no history. When `ana` changes the status and then `luis` changes the mileage, `ana`'s change is gone. It can't answer the support ticket.

## Option 2: Hibernate Envers

Add `hibernate-envers` and annotate your entities:

```java
@Entity
@Audited
public class Vehicle { ... }
```

Now every insert, update and delete creates a **revision**. Envers adds a `VEHICLE_AUD` table that mirrors `VEHICLE`, plus a `REVINFO` table with the revision number and timestamp:

```
VEHICLE_AUD
id | REV | REVTYPE | plate    | status      | mileage | workshop_id
1  | 1   | 0       | 4821-KLM | available   | 12400   | null
1  | 2   | 1       | 4821-KLM | in_workshop | 12650   | 1
```

Each row is a **full snapshot** of the entity at that revision, written **in the same transaction** as your change. That's Envers' superpower: you can reconstruct any entity exactly as it was at any point in time, and the audit can never disagree with your data.

### Getting "who" into Envers

Out of the box, `REVINFO` has a number and a timestamp — no user. You add one with a custom revision entity and listener:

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

Not hard, but it's on you. The same goes for the request's IP, path or User-Agent: Envers lives at the persistence layer and doesn't know about HTTP.

### Getting "what changed" out of Envers

To answer the ticket, you query the revisions:

```java
List<Object[]> revisions = AuditReaderFactory.get(entityManager)
    .createQuery()
    .forRevisionsOfEntity(Vehicle.class, false, true)
    .add(AuditEntity.id().eq(1L))
    .getResultList();
// each row: { Vehicle snapshot, UserRevision, RevisionType }
```

You get snapshots, not changes. To show *"status: available → in_workshop"* you compare each revision with the previous one yourself. (`@Audited(withModifiedFlag = true)` adds `_MOD` columns that tell you *which* fields changed, but you still read the old value from the previous revision.)

None of this is a flaw — it's what a snapshot model is. It's just more work when what you want is an activity feed.

## Option 3: an activity log — spring-audit-trail

[spring-audit-trail](https://github.com/Clizco/spring-audit-trail) records **one entry per change, with only the fields that changed**, plus who made it and the HTTP request it came from.

Setup is the dependency (published on JitPack):

```xml
<dependency>
    <groupId>com.github.Clizco.spring-audit-trail</groupId>
    <artifactId>spring-audit-trail</artifactId>
    <version>v0.1.0</version>
</dependency>
```

That's it — no annotations. Every `@Entity` is audited, the actor comes from Spring Security, and the entries go to an `audit_logs` table that's created on first use. Here's the real output after `ana` runs `PUT /vehicles/1`:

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

That's the support ticket answered, in one row.

### How it works

- **The diff comes from Hibernate itself.** The library registers Hibernate event listeners and reads the old and new state Hibernate already computed during dirty checking. So it records what actually reached the database, not what the controller *meant* to send.
- **One entry per entity per transaction.** Create then update in the same transaction becomes a single `CREATE` with the final state. A rolled-back transaction writes nothing.
- **HTTP context is captured automatically**: method, path, IP and User-Agent. Outside a request (schedulers, batch jobs) the actor is `SYSTEM`.
- **Secrets never reach the log.** Fields like `password`, `token` or `apiKey` are dropped, and you can add your own.

Reading the trail back:

```java
@GetMapping("/audit-logs")
AuditPage auditLogs(@RequestParam String entityId) {
    return store.find(new AuditFilter("VEHICLE", entityId, null, null, null, null), 0, 20);
}
```

And opting out where you need to:

```java
@Entity
@AuditEntity("FLEET_VEHICLE")   // rename the entity type in the log
public class Vehicle {
    @AuditIgnore                // never recorded
    private String internalNotes;
}
```

### The trade-off (read this before using it)

To never slow down or break your request, entries are written **after the commit**, by default on a background thread. That means delivery is **best effort**: a crash can lose queued entries, and the log is not guaranteed to be consistent with your data. If a failing store throws, your request still succeeds and the error goes to an `AuditErrorHandler`.

It also has limits: collections (`@OneToMany`, `@ManyToMany`) aren't diffed, bulk JPQL `UPDATE`/`DELETE` bypasses Hibernate events, and only Hibernate is supported.

If you need a legally binding audit that commits atomically with your data, **use Envers**.

## Side by side

|  | Spring Data auditing | Envers | spring-audit-trail |
|---|---|---|---|
| History of changes | ❌ last change only | ✅ revision per change | ✅ entry per change |
| What's stored | 4 columns on your table | full snapshot per revision | only changed fields, `{ old, new }` |
| Who | ✅ `AuditorAware` | custom `RevisionListener` | ✅ automatic (Spring Security) |
| HTTP context | ❌ | ❌ | ✅ automatic |
| Schema | columns on each entity | `_AUD` table per entity + `REVINFO` | one `audit_logs` table |
| Setup per entity | annotations | `@Audited` | none |
| Same transaction as data | ✅ | ✅ | ❌ after commit |
| Rebuild entity at a past point | ❌ | ✅ | ❌ |

## Which one should you use?

- **"Who last touched this row?"** → Spring Data JPA auditing.
- **"What did this entity look like on March 3rd?"**, or the audit must be transactionally safe (finance, health, compliance) → **Envers**.
- **"Show me who changed what, and from where"** — an activity feed for admins and support → **spring-audit-trail**.

They're not mutually exclusive either: plenty of apps would be well served by Spring Data auditing on the row *and* an activity log for the history.

## Try it

The repo has a small fleet API (vehicles and workshops) with two demo users, H2 by default and a PostgreSQL profile:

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

It's MIT-licensed and young (v0.1.0), so feedback is very welcome — especially on what you'd need before using it in production. Collection diffing and more stores are next on the list.

👉 **[github.com/Clizco/spring-audit-trail](https://github.com/Clizco/spring-audit-trail)** — if it's useful, a ⭐ helps other developers find it.

*Using Express instead? The same idea for Node lives in [express-audit-trail](https://github.com/Clizco/express-audit-trail).*
