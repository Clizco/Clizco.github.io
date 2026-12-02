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
const LABEL = { es: "Leer en español →", en: "Read in English →" };

const written = [];
for (const pair of articles) {
  const alternates = pair.map((p) => ({ lang: p.lang, url: `${SITE}${p.slug}/` }));
  for (const post of pair) {
    const other = pair.find((p) => p !== post);
    let body = marked.parse(fs.readFileSync(path.join(postsDir, post.md), "utf8").replace(/^---[\s\S]*?---\s*/, ""));
    // Wide comparison tables scroll horizontally on phones instead of overflowing the page.
    body = body.replace(/<table>/g, '<div class="table-scroll"><table>').replace(/<\/table>/g, "</table></div>");
    // A paragraph starting with 👉 (the article's call to action) gets the highlighted box.
    body = body.replace(/<p>👉([\s\S]*?)<\/p>/, '<div class="cta"><p style="margin:0">👉$1</p></div>');
    // Links between blog articles stay relative, so they also work in local previews.
    body = body.replaceAll(`href="${SITE}`, 'href="../');

    const dir = path.join(blogDir, post.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, "index.html"),
      head({ title: `${post.title} · Clizco`, description: post.description, url: `${SITE}${post.slug}/`, root: "../../", lang: post.lang, alternates }) +
        `<main class="wrap">
  <header class="post-head">
    <div class="kicker">${post.kicker}</div>
    <h1 class="page-title">${post.title}</h1>
    <div class="meta">Abraham Gonzalez · ${post.date} · ${post.readTime}</div>
    <a class="other-lang" href="../${other.slug}/" hreflang="${other.lang}" lang="${other.lang}">${LABEL[other.lang]}</a>
  </header>
  <article class="article">
${body}
  </article>
</main>
` +
        foot("../../"),
    );
    written.push(`blog/${post.slug}/`);
  }
}

const card = (p) => `  <a class="post-card" href="${p.slug}/" hreflang="${p.lang}" lang="${p.lang}">
    <div class="meta">${p.date}<span class="lang-badge">${p.lang.toUpperCase()}</span></div>
    <h2>${p.title}</h2>
    <p>${p.description}</p>
    <div class="tags">${p.tags.map((t) => `<span class="tag">#${t}</span>`).join("")}</div>
  </a>`;

fs.writeFileSync(
  path.join(blogDir, "index.html"),
  head({ title: "Blog · Clizco", description: "Artículos de Abraham Gonzalez (Clizco) sobre desarrollo full stack, Java, Spring Boot, Node.js e IA.", url: SITE, root: "../" }) +
    `<main class="wrap">
  <header class="post-head">
    <div class="kicker">Blog</div>
    <h1 class="page-title">Artículos</h1>
    <div class="meta">Lo que aprendo construyendo software en producción · Articles in Spanish and English.</div>
  </header>
${articles.flat().map(card).join("\n")}
</main>
` +
    foot("../"),
);
written.push("blog/index.html");
console.log(`Generated:\n  ${written.join("\n  ")}`);
