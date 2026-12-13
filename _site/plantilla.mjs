// Cabecera, menú y pie comunes a la portada, los casos y el blog.
import fs from "node:fs";
import { createHash } from "node:crypto";
import { perfil } from "./contenido.mjs";

// Añade ?v=<huella> para que el navegador descargue el archivo en cuanto cambia, sin esperar a la caché.
// Los saltos de línea se igualan para que la huella no dependa de Windows o Linux.
const version = (ruta) => `${ruta}?v=${createHash("sha1").update(fs.readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 8)}`;
const CSS = version("css/sitio.css");
export const FIRMA = version("img/firma.svg");

export const SITIO = "https://clizco.github.io/";
export const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// raiz: camino hasta la raíz del sitio ("", "../", "../../"…). alternas: [{ lang, url }]
export const cabeza = ({ titulo, descripcion, url, raiz, lang, alternas = [], tipo = "website", extra = "" }) => `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descripcion)}">
  <link rel="canonical" href="${url}">
${alternas.map((a) => `  <link rel="alternate" hreflang="${a.lang}" href="${a.url}">\n`).join("")}  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descripcion)}">
  <meta property="og:type" content="${tipo}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITIO}img/vista-previa.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#f5f6f8">
  <link rel="icon" href="${raiz}img/icono.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..110,400..700&family=JetBrains+Mono:wght@400;600&display=swap">
${extra}  <link rel="stylesheet" href="${raiz}${CSS}">
</head>
<body>
`;

const MENU = {
  es: { saltar: "Saltar al contenido", menu: "Principal", items: [["Proyectos", "#proyectos"], ["Experiencia", "#experiencia"], ["Blog", "blog"], ["Contacto", "#contacto"]] },
  en: { saltar: "Skip to content", menu: "Main", items: [["Projects", "#proyectos"], ["Experience", "#experiencia"], ["Blog", "blog"], ["Contact", "#contacto"]] },
};

// otro: enlace a la misma página en el otro idioma
export const menu = ({ lang, raiz, enPortada = false, enBlog = false, otro }) => {
  const m = MENU[lang];
  const inicio = raiz + (lang === "en" ? "en/" : "") || "./";
  const href = (x) => (x === "blog" ? `${raiz}blog/` : enPortada ? x : inicio + x);
  const otroLang = lang === "es" ? "en" : "es";
  return `<a class="saltar" href="#contenido">${m.saltar}</a>
<header class="cabecera"><div class="marco">
  <a class="marca" href="${enPortada ? "#contenido" : inicio}">${perfil.nombre}</a>
  <nav aria-label="${m.menu}">${m.items.map(([n, x]) => `<a href="${href(x)}"${x === "blog" && enBlog ? ' aria-current="page"' : ""}>${n}</a>`).join("")}</nav>
  <a class="idioma" href="${otro}" hreflang="${otroLang}" lang="${otroLang}">${otroLang === "en" ? "English" : "Español"}</a>
</div></header>
`;
};

// firma: los casos ya terminan con la firma, así que su pie no la repite
export const pie = (raiz, final = "", firma = true) => `<footer class="pie"><div class="marco">
${firma ? `  <img src="${raiz}${FIRMA}" alt="Clizco" width="754" height="261">\n` : ""}  <ul><li><a href="${perfil.github}">GitHub</a></li><li><a href="${perfil.linkedin}">LinkedIn</a></li><li><a href="mailto:${perfil.email}">${perfil.email}</a></li></ul>
  <span>© ${new Date().getFullYear()} ${perfil.nombre}</span>
</div></footer>
${final}</body>
</html>
`;
