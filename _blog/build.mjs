// Generates /blog/ from the Markdown in _blog/posts/ and the list in articles.mjs.
// Run from _blog/: npm install (once), then npm run build.
import { marked } from "marked";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import articles from "./articles.mjs";
import { head, foot } from "./shared.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const postsDir = path.join(here, "posts");
const blogDir = path.join(here, "..", "blog");
const SITE = "https://clizco.github.io/blog/";
const LABEL = { es: "Leer en español", en: "Read in English" };

const written = [];
for (const pair of articles) {
  const alternates = pair.map((p) => ({ lang: p.lang, url: `${SITE}${p.slug}/` }));
  for (const post of pair) {
    const other = pair.find((p) => p !== post);
    let body = marked.parse(fs.readFileSync(path.join(postsDir, post.md), "utf8").replace(/^---[\s\S]*?---\s*/, ""));
    // Wide comparison tables scroll horizontally on phones instead of overflowing the page.
    body = body.replace(/<table>/g, '<div class="tabla" tabindex="0"><table>').replace(/<\/table>/g, "</table></div>");
    // A paragraph starting with 👉 (the article's call to action) gets the highlighted box.
    body = body.replace(/<p>👉([\s\S]*?)<\/p>/, '<div class="llamada"><p>$1</p></div>');
    // Links between blog articles stay relative, so they also work in local previews.
    body = body.replaceAll(`href="${SITE}`, 'href="../');

    const dir = path.join(blogDir, post.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, "index.html"),
      head({ title: `${post.title} | Abraham Gonzalez`, description: post.description, url: `${SITE}${post.slug}/`, root: "../../", lang: post.lang, alternates, otro: `../${other.slug}/` }) +
        `<main id="contenido" class="lectura">
  <header class="post-cab">
    <p class="suave">${post.kicker.replace("Blog · ", "")}</p>
    <h1>${post.title}</h1>
    <p class="suave">Abraham Gonzalez, ${post.date}. ${post.readTime}</p>
    <a class="otro" href="../${other.slug}/" hreflang="${other.lang}" lang="${other.lang}">${LABEL[other.lang]}</a>
  </header>
  <article class="articulo">
${body}
  </article>
</main>
` +
        foot("../../"),
    );
    written.push(`blog/${post.slug}/`);
  }
}

// Una entrada por artículo, con los dos idiomas.
const entry = (pair) => {
  const es = pair.find((p) => p.lang === "es"), en = pair.find((p) => p.lang === "en");
  return `  <article class="entrada-blog">
    <p class="suave">${es.date}, ${es.readTime}</p>
    <h2><a href="${es.slug}/">${es.title}</a></h2>
    <p>${es.description}</p>
    <p><a href="${en.slug}/" hreflang="en" lang="en">Read in English: ${en.title}</a></p>
  </article>`;
};

fs.writeFileSync(
  path.join(blogDir, "index.html"),
  head({ title: "Blog | Abraham Gonzalez", description: "Artículos de Abraham Gonzalez (Clizco) sobre desarrollo full stack, Java, Spring Boot, Node.js e IA.", url: SITE, root: "../", otro: "../en/" }) +
    `<main id="contenido" class="lectura">
  <header class="post-cab">
    <h1>Blog</h1>
    <p class="suave">Lo que aprendo construyendo software en producción. Cada artículo está en español y en inglés.</p>
  </header>
${articles.map(entry).join("\n")}
</main>
` +
    foot("../"),
);
written.push("blog/index.html");
console.log(`Generated:\n  ${written.join("\n  ")}`);
