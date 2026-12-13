// Cabecera y pie del blog. El menú, el pie y los estilos son los del resto del sitio (_site/plantilla.mjs y css/sitio.css).
import { cabeza, menu, pie } from "../_site/plantilla.mjs";

const HLJS = "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/";

// otro: enlace a la misma página en el otro idioma (en el índice, la portada en inglés)
export const head = ({ title, description, url, root, lang = "es", alternates = [], otro }) =>
  cabeza({ titulo: title, descripcion: description, url, raiz: root, lang, alternas: alternates, tipo: "article", extra: `  <link rel="stylesheet" href="${HLJS}styles/github-dark.min.css">\n` }) +
  menu({ lang, raiz: root, enBlog: true, otro });

export const foot = (root) => pie(root, `<script src="${HLJS}highlight.min.js"></script>\n<script>if (window.hljs) hljs.highlightAll();</script>\n`);
