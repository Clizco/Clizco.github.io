// Textos de la portada, en español e inglés. Edita aquí y ejecuta: node _site/build.mjs
// La experiencia tiene que coincidir con los PDF de /cv/.

export const perfil = {
  nombre: "Abraham Gonzalez",
  alias: "Clizco",
  email: "gonzalezad06@gmail.com",
  whatsapp: "34642126107",
  github: "https://github.com/Clizco",
  linkedin: "https://www.linkedin.com/in/abraham-gonzalez-dev",
};

export const portada = {
  es: {
    titulo: "Abraham Gonzalez | Desarrollador de software full stack",
    descripcion: "Desarrollador full stack en Santander, España. Sistemas de logística, flotas, pagos y facturas con Java, Spring Boot, Node.js y React. Casos explicados, experiencia y CV.",
    h1: "Soy Abraham Gonzalez. Construyo el software con el que una empresa trabaja cada día.",
    entrada: "Envíos, flotas de vehículos, pagos y facturas. Me ocupo del recorrido completo: la base de datos, la API, la interfaz y que todo siga funcionando después del lanzamiento.",
    escribeme: "Escríbeme", cv: "Descargar CV", cvUrl: "cv/cv-abraham-gonzalez-es.pdf",
    foto: "Abraham Gonzalez en la Gran Vía de Madrid",
    datos: [["Ahora", "Universidad Europea del Atlántico"], ["Antes", "Rootstack, con Java y Spring Boot"], ["Base", "Santander, España. En remoto o en persona"], ["Idiomas", "Español nativo, inglés B2"]],

    casosT: "Proyectos", casosP: "Cada caso cuenta qué había que resolver, qué decidí y cómo se comprueba que funciona.",
    leer: "Leer el caso", otrosT: "Otros trabajos", verWeb: "Visitar la web",
    otros: [
      { n: "Davinci", d: "Gestor de una colección de arte y activos. 45 permisos organizados por módulo, y una IA que sugiere la ficha de cada pieza a partir de su foto.", t: "React, TypeScript, Node.js, MariaDB, OpenAI", img: "img/davinci-1-galeria.webp" },
      { n: "Inspiring Girls Panamá", d: "Web bilingüe de una fundación que acerca a las niñas mujeres referentes, hecha como voluntariado en equipo. El equipo de la fundación edita el contenido por su cuenta.", t: "React, TypeScript, Sanity, Express, PostgreSQL", img: "img/inspiring-girls-1-inicio.webp", url: "https://www.inspiringgirlspanama.com/" },
    ],

    criterioT: "Cómo tomo decisiones", criterioP: "Cuatro reglas que salen de sistemas reales, con el caso donde se pueden comprobar.",
    criterio: [
      ["El dinero se confirma en el servidor", "Que la pantalla diga «pago correcto» no basta. En GetPack, un pedido solo queda pagado cuando el proveedor de pago avisa al servidor y se verifica la firma del aviso.", "getpack"],
      ["Todo cambio deja rastro", "Cuando alguien pregunta quién cambió un dato, tiene que haber respuesta. En Koli cada alta, edición y borrado guarda el usuario, la IP y qué cambió.", "koli"],
      ["La IA propone y el código comprueba", "Un modelo puede leer mal una cifra. En Cuenta Clara, los totales de cada factura se validan con reglas fijas, y una persona revisa antes de guardar.", "cuenta-clara"],
      ["Lo repetido se convierte en herramienta", "El registro de cambios de Koli servía para cualquier sistema, así que lo publiqué como librería abierta: primero para Node.js y después para Java.", "auditoria"],
    ],

    expT: "Experiencia",
    puestos: [
      { f: "09/2026 – Actualidad", t: "Desarrollador Full Stack (beca PROFER)", e: "Universidad Europea del Atlántico, Santander", i: ["Migré 18 web services de Moodle a su API actual sin cambiar su comportamiento, compatibles con Moodle 4.5 y 5.2.", { x: "Desarrollé la mayor parte de Activity Overrides, un plugin abierto de Moodle publicado por Didactika: fechas propias por usuario o grupo en foros y talleres, 4 web services y pruebas PHPUnit.", url: "https://github.com/didactika/moodle-local_modoverrides", a: "Ver el código" }] },
      { f: "11/2025 – 09/2026", t: "Full Stack Engineer", e: "Rootstack, Panamá", i: ["Desarrollé APIs REST y microservicios con Java y Spring Boot (JPA/Hibernate, PostgreSQL), y componentes en Angular.", "Llevé APIs de la versión 1 a la 2 hasta producción, con pruebas en JUnit y Mockito, Docker y CI/CD con GitLab CI y Jenkins."] },
      { f: "01/2025 – 11/2025", t: "Ingeniero de software freelance", e: "Clientes directos", i: ["Construí plataformas con React, TypeScript y Node.js, desde los requisitos hasta el despliegue y el mantenimiento.", "Integré la API de OpenAI en producción."] },
      { f: "05/2024 – 08/2024", t: "Prácticas de desarrollo Full Stack", e: "Whatdoyouneed7, Panamá", i: ["Componentes reutilizables con React y TypeScript, e integración de Firebase."] },
      { f: "01/2020 – 05/2021", t: "Desarrollador Frontend", e: "Innovativa Web Solutions, Panamá", i: ["Web corporativa de la empresa en HTML5 y recursos visuales."] },
    ],
    tecT: "Tecnologías",
    tec: [["Backend", "Java, Spring Boot, JPA/Hibernate, Node.js, Express, PHP (Moodle)"], ["Frontend", "React, TypeScript, Next.js, Angular, Tailwind CSS"], ["Móvil", "Capacitor para iOS y Android"], ["Datos", "PostgreSQL, MySQL, MariaDB, Firebase"], ["Pruebas", "JUnit, Mockito, Jest, PHPUnit, Supertest"], ["Despliegue", "Docker, GitHub Actions, GitLab CI, Jenkins, Nginx"], ["IA", "API de OpenAI, lectura de imágenes y documentos"]],
    formT: "Formación",
    form: [["Grado", "Ingeniería Informática, Universidad Europea del Atlántico. En curso desde 09/2026"], ["Cursos", "Moodle Developer y Moodle Admin. Scrum Master (LearnQuest). Preparación para AWS Cloud Practitioner (Packt)"], ["Inglés", "B2, certificado B2.1 de la Università di Napoli Federico II"]],

    colabT: "Trabajar juntos",
    colab: [
      { t: "Para tu equipo", d: "Me incorporo como desarrollador full stack, con más peso en backend.", i: ["En remoto, híbrido o presencial", "Java y Spring Boot, o Node.js y React", "Código con pruebas y documentado"], b: "Hablar de una vacante", s: "Tengo una vacante para ti" },
      { t: "Para tu negocio", d: "Construyo el sistema que necesitas o mejoro el que ya tienes.", i: ["Alcance, tiempos y costo por escrito", "Avances que puedes probar cada semana", "Despliegue y soporte después de lanzar"], b: "Contar un proyecto", s: "Tengo un proyecto" },
    ],
    sobreT: "Sobre mí",
    sobre: ["Programo desde los 15, cuando mi padre me introdujo a esto. Soy de Venezuela, he trabajado con empresas de Panamá y hoy vivo en Santander, donde estudio Ingeniería Informática mientras trabajo.", "Firmo mis proyectos como Clizco. Lo que más disfruto es seguir un sistema de principio a fin, hasta ver a la gente usándolo."],
    blogT: "Lo que escribo", blogTodo: "Todos los artículos",
    contactoT: "¿Hablamos?", contactoP: "Cuéntame qué necesitas y te respondo en menos de 24 horas.", copiar: "Copiar correo", copiado: "Correo copiado", asunto: "Hola Abraham, te escribo desde tu web",
  },
  en: {
    titulo: "Abraham Gonzalez | Full stack software developer",
    descripcion: "Full stack developer in Santander, Spain. Logistics, fleet, payment and invoice systems with Java, Spring Boot, Node.js and React. Case studies, experience and CV.",
    h1: "I'm Abraham Gonzalez. I build the software a company runs on every day.",
    entrada: "Shipping, vehicle fleets, payments and invoices. I cover the whole path: the database, the API, the interface, and keeping it all running after launch.",
    escribeme: "Email me", cv: "Download CV", cvUrl: "cv/cv-abraham-gonzalez-en.pdf",
    foto: "Abraham Gonzalez on Gran Vía, Madrid",
    datos: [["Now", "Universidad Europea del Atlántico"], ["Before", "Rootstack, with Java and Spring Boot"], ["Based in", "Santander, Spain. Remote or on-site"], ["Languages", "Native Spanish, B2 English"]],

    casosT: "Projects", casosP: "Each case covers what needed solving, what I decided and how you can tell it works.",
    leer: "Read the case", otrosT: "Other work", verWeb: "Visit the website",
    otros: [
      { n: "Davinci", d: "Manager for a collection of art and assets. 45 permissions organized by module, and an AI that suggests each item's listing from its photo.", t: "React, TypeScript, Node.js, MariaDB, OpenAI", img: "img/davinci-1-galeria.webp" },
      { n: "Inspiring Girls Panama", d: "Bilingual website for a foundation that connects girls with female role models, built as a volunteer team. The foundation's team edits the content on its own.", t: "React, TypeScript, Sanity, Express, PostgreSQL", img: "img/inspiring-girls-1-inicio.webp", url: "https://www.inspiringgirlspanama.com/" },
    ],

    criterioT: "How I make decisions", criterioP: "Four rules that come from real systems, each with the case where you can check it.",
    criterio: [
      ["Money is confirmed on the server", "A screen saying “payment successful” isn't enough. In GetPack, an order is only paid once the payment provider notifies the server and the notice's signature is verified.", "getpack"],
      ["Every change leaves a trace", "When someone asks who changed a record, there has to be an answer. In Koli, every create, edit and delete stores the user, the IP and what changed.", "koli"],
      ["AI proposes, code checks", "A model can misread a digit. In Cuenta Clara, each invoice's totals are validated with fixed rules, and a person reviews them before saving.", "cuenta-clara"],
      ["What repeats becomes a tool", "Koli's change log would work in any system, so I published it as an open library: first for Node.js, then for Java.", "auditoria"],
    ],

    expT: "Experience",
    puestos: [
      { f: "09/2026 – Present", t: "Full Stack Developer (PROFER scholarship)", e: "Universidad Europea del Atlántico, Santander", i: ["Migrated 18 Moodle web services to its current API without changing their behavior, compatible with Moodle 4.5 and 5.2.", { x: "Wrote most of Activity Overrides, an open source Moodle plugin published by Didactika: custom dates by user or group in forums and workshops, 4 web services and PHPUnit tests.", url: "https://github.com/didactika/moodle-local_modoverrides", a: "See the code" }] },
      { f: "11/2025 – 09/2026", t: "Full Stack Engineer", e: "Rootstack, Panama", i: ["Built REST APIs and microservices with Java and Spring Boot (JPA/Hibernate, PostgreSQL), plus Angular components.", "Took APIs from version 1 to 2 through to production, with JUnit and Mockito tests, Docker, and CI/CD on GitLab CI and Jenkins."] },
      { f: "01/2025 – 11/2025", t: "Freelance Software Engineer", e: "Direct clients", i: ["Built platforms with React, TypeScript and Node.js, from requirements to deployment and maintenance.", "Integrated the OpenAI API in production."] },
      { f: "05/2024 – 08/2024", t: "Full Stack Developer Intern", e: "Whatdoyouneed7, Panama", i: ["Reusable React and TypeScript components, and Firebase integration."] },
      { f: "01/2020 – 05/2021", t: "Frontend Developer", e: "Innovativa Web Solutions, Panama", i: ["The company's corporate HTML5 website and visual assets."] },
    ],
    tecT: "Technologies",
    tec: [["Backend", "Java, Spring Boot, JPA/Hibernate, Node.js, Express, PHP (Moodle)"], ["Frontend", "React, TypeScript, Next.js, Angular, Tailwind CSS"], ["Mobile", "Capacitor for iOS and Android"], ["Data", "PostgreSQL, MySQL, MariaDB, Firebase"], ["Testing", "JUnit, Mockito, Jest, PHPUnit, Supertest"], ["Delivery", "Docker, GitHub Actions, GitLab CI, Jenkins, Nginx"], ["AI", "OpenAI API, reading images and documents"]],
    formT: "Education",
    form: [["Degree", "Computer Engineering, Universidad Europea del Atlántico. In progress since 09/2026"], ["Courses", "Moodle Developer and Moodle Admin. Scrum Master (LearnQuest). AWS Cloud Practitioner prep (Packt)"], ["English", "B2, with a B2.1 certificate from Università di Napoli Federico II"]],

    colabT: "Working together",
    colab: [
      { t: "For your team", d: "I join as a full stack developer, leaning towards backend.", i: ["Remote, hybrid or on-site", "Java and Spring Boot, or Node.js and React", "Tested, documented code"], b: "Talk about a role", s: "I have an open role for you" },
      { t: "For your business", d: "I build the system you need or improve the one you have.", i: ["Scope, timeline and cost in writing", "Progress you can try every week", "Deployment and support after launch"], b: "Share a project", s: "I have a project" },
    ],
    sobreT: "About me",
    sobre: ["I've been coding since I was 15, when my father introduced me to it. I'm from Venezuela, have worked with companies in Panama, and now live in Santander, where I study Computer Engineering while I work.", "I sign my projects as Clizco. What I enjoy most is following a system from start to finish, until I see people using it."],
    blogT: "What I write", blogTodo: "All articles",
    contactoT: "Let's talk", contactoP: "Tell me what you need and I'll reply within 24 hours.", copiar: "Copy email", copiado: "Email copied", asunto: "Hi Abraham, I'm writing from your website",
  },
};
