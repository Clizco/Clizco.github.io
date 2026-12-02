// The blog's articles, newest first. Each entry is a pair of translations (es + en) that link to each other.
//
// - md:       file in _blog/posts/ (a leading --- front matter block, like dev.to's, is ignored)
// - slug:     URL of the page: https://clizco.github.io/blog/<slug>/
// - kicker:   small red label above the title
// - tags:     shown on the card in the blog index
export default [
  [
    {
      lang: "es",
      md: "express-audit-trail-es.md",
      slug: "express-audit-trail",
      title: "Tus logs de peticiones no son un registro de auditoría (y cómo añadir uno a Express en una línea)",
      description:
        "Morgan te dice que hubo un PUT. No te dice quién cambió qué registro, ni de qué valor a cuál. Así se consigue un registro de auditoría de verdad en Express sin tocar cada ruta.",
      date: "2 de diciembre de 2026",
      readTime: "7 min de lectura",
      kicker: "Blog · Node.js / Express",
      tags: ["node", "express", "javascript", "auditoría"],
    },
    {
      lang: "en",
      md: "express-audit-trail-en.md",
      slug: "express-audit-trail-en",
      title: "Your request logs are not an audit trail (and how to add one to Express in one line)",
      description:
        "Morgan tells you a PUT happened. It doesn't tell you who changed which record, from what to what. Here's how to get a real audit trail in Express without touching every route.",
      date: "December 2, 2026",
      readTime: "7 min read",
      kicker: "Blog · Node.js / Express",
      tags: ["node", "express", "javascript", "audit"],
    },
  ],
  [
    {
      lang: "es",
      md: "spring-audit-trail-vs-envers-es.md",
      slug: "spring-audit-trail-vs-envers",
      title: "¿Quién cambió esto? Envers vs. un registro de actividad para Spring Boot",
      description:
        "Hibernate Envers es la respuesta por defecto para auditar en Spring Boot. Cuándo es la opción correcta, cuándo no, y la pequeña librería que construí para el otro caso.",
      date: "2 de diciembre de 2026",
      readTime: "8 min de lectura",
      kicker: "Blog · Java / Spring Boot",
      tags: ["java", "spring-boot", "hibernate", "auditoría"],
    },
    {
      lang: "en",
      md: "spring-audit-trail-vs-envers-en.md",
      slug: "spring-audit-trail-vs-envers-en",
      title: "“Who changed this?” Envers vs. an activity log for Spring Boot",
      description:
        "Hibernate Envers is the default answer for auditing in Spring Boot. Here's when it's the right one, when it isn't, and the small library I built for the other case.",
      date: "December 2, 2026",
      readTime: "8 min read",
      kicker: "Blog · Java / Spring Boot",
      tags: ["java", "spring-boot", "hibernate", "audit"],
    },
  ],
];
