// Genera la portada y los casos, en español e inglés. Sin dependencias: node _site/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { perfil, portada } from "./contenido.mjs";
import { casos } from "./casos.mjs";
import { SITIO, FIRMA, esc, cabeza, menu, pie } from "./plantilla.mjs";
import articulos from "../_blog/articles.mjs";

const base = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const IDIOMAS = ["es", "en"];
const urlInicio = { es: "", en: "en/" };
const urlCaso = (c, l) => (l === "es" ? `proyectos/${c.slug.es}/` : `en/projects/${c.slug.en}/`);
const escritas = [];
const escribir = (ruta, html) => {
  const f = path.join(base, ruta, "index.html");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
  escritas.push(ruta);
};
const alternas = (u) => IDIOMAS.map((l) => ({ lang: l, url: SITIO + u[l] }));
const correo = (asunto) => `mailto:${perfil.email}?subject=${encodeURIComponent(asunto)}`;

// Lee el tamaño de un .webp para reservar el hueco y que la página no salte al cargar.
const tam = (ruta) => {
  const b = fs.readFileSync(path.join(base, ruta));
  const t = b.toString("latin1", 12, 16);
  if (t === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (t === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};
const img = (raiz, ruta, alt, { pronto = false, clase = "" } = {}) => {
  const [w, h] = tam(ruta);
  return `<img src="${raiz}${ruta}" alt="${esc(alt)}" width="${w}" height="${h}"${clase ? ` class="${clase}"` : ""}${pronto ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
};
const registro = (c) => `<pre class="registro" tabindex="0">${c.registro}</pre>`;
const dl = (filas, clase = "") => `<dl${clase ? ` class="${clase}"` : ""}>${filas.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;

/* ---------- Portada ---------- */
for (const l of IDIOMAS) {
  const t = portada[l];
  const raiz = l === "es" ? "" : "../";
  const otro = l === "es" ? "en/" : "../";
  const deCaso = (c) => raiz + urlCaso(c, l);
  const persona = { "@context": "https://schema.org", "@type": "Person", name: perfil.nombre, alternateName: perfil.alias, url: SITIO, jobTitle: "Full Stack Developer", sameAs: [perfil.github, perfil.linkedin] };

  escribir(urlInicio[l], cabeza({ titulo: t.titulo, descripcion: t.descripcion, url: SITIO + urlInicio[l], raiz, lang: l, alternas: alternas(urlInicio), extra: `  <script type="application/ld+json">${JSON.stringify(persona)}</script>\n` }) +
    menu({ lang: l, raiz, enPortada: true, otro }) +
    `<main id="contenido">
<div class="portada"><div class="marco">
  <div>
    <h1>${esc(t.h1)}</h1>
    <p class="entrada">${esc(t.entrada)}</p>
    <div class="acciones"><a class="boton" href="${correo(t.asunto)}">${t.escribeme}</a><a class="boton claro" href="${raiz}${t.cvUrl}" download>${t.cv}</a></div>
  </div>
  <div class="retrato">${img(raiz, "img/clizco-operador.webp", t.foto, { pronto: true, clase: "foto" })}<img class="firma" src="${raiz}${FIRMA}" alt="" width="754" height="261"></div>
</div></div>
<div class="marco">${dl(t.datos, "datos")}</div>

<section class="bloque marco" id="proyectos">
  <div class="titular"><h2>${t.casosT}</h2><p>${esc(t.casosP)}</p></div>
  <div class="casos">
${casos.map((c) => { const x = c[l]; return `    <article class="caso">
      <div class="caso-texto">
        <p class="estado">${esc(x.estado)}</p>
        <h3><a href="${deCaso(c)}">${esc(x.n)}</a></h3>
        <p>${esc(x.corto)}</p>
        <p>${esc(x.clave)}</p>
        <p class="tec">${esc(x.tec)}</p>
        <a class="sigue" href="${deCaso(c)}" aria-label="${t.leer}: ${esc(x.n)}">${t.leer}</a>
      </div>
      <div class="caso-imagen${c.registro ? " codigo" : ""}">${c.registro ? registro(c) : img(raiz, c.img, x.alt)}</div>
    </article>`; }).join("\n")}
  </div>
  <div class="otros">
    <h3>${t.otrosT}</h3>
    <ul>${t.otros.map((o) => `<li>${img(raiz, o.img, "")}<div><b>${esc(o.n)}</b><p>${esc(o.d)}</p><p class="tec">${esc(o.t)}</p></div>${o.url ? `<a class="sigue" href="${o.url}" aria-label="${t.verWeb}: ${esc(o.n)}">${t.verWeb}</a>` : ""}</li>`).join("")}</ul>
  </div>
</section>

<section class="bloque marco" id="criterio">
  <div class="titular"><h2>${t.criterioT}</h2><p>${esc(t.criterioP)}</p></div>
  <div class="criterio">${t.criterio.map(([a, b, id]) => { const c = casos.find((k) => k.id === id); return `<div><h3>${esc(a)}</h3><p>${esc(b)} <a href="${deCaso(c)}">${esc(c[l].n)}</a></p></div>`; }).join("")}</div>
</section>

<section class="bloque marco" id="experiencia">
  <div class="titular"><h2>${t.expT}</h2></div>
${t.puestos.map((p) => `  <article class="puesto"><time>${p.f}</time><div><h3>${esc(p.t)}</h3><p class="empresa">${esc(p.e)}</p><ul>${p.i.map((x) => (x.url ? `<li>${esc(x.x)} <a href="${x.url}" aria-label="${esc(x.a)}: Activity Overrides">${esc(x.a)}</a></li>` : `<li>${esc(x)}</li>`)).join("")}</ul></div></article>`).join("\n")}
  <div class="ficha-tec">
    <div><h3>${t.tecT}</h3>${dl(t.tec)}</div>
    <div><h3>${t.formT}</h3>${dl(t.form)}</div>
  </div>
</section>

<section class="bloque marco" id="colaborar">
  <div class="titular"><h2>${t.colabT}</h2></div>
  <div class="dos">${t.colab.map((c, i) => `<div class="opcion"><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p><ul>${c.i.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><a class="boton${i ? " claro" : ""}" href="${correo(c.s)}">${c.b}</a></div>`).join("")}</div>
</section>

<section class="bloque marco sobre" id="sobre-mi">
  <div><h2>${t.sobreT}</h2>${t.sobre.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
  <div class="articulos"><h2>${t.blogT}</h2><ul>${articulos.map((par) => par.find((a) => a.lang === l)).map((a) => `<li><a href="${raiz}blog/${a.slug}/">${esc(a.title)}</a><span class="suave">${a.date}</span></li>`).join("")}</ul><a href="${raiz}blog/">${t.blogTodo}</a></div>
</section>

<section class="bloque marco" id="contacto">
  <div class="contacto"><h2>${t.contactoT}</h2><p>${esc(t.contactoP)}</p>
    <div class="acciones"><a class="boton" href="${correo(t.asunto)}">${t.escribeme}</a><button class="boton claro" id="copiar" data-ok="${t.copiado}">${t.copiar}</button><a class="boton claro" href="https://wa.me/${perfil.whatsapp}">WhatsApp</a><a class="boton claro" href="${raiz}${t.cvUrl}" download>${t.cv}</a></div>
  </div>
</section>
</main>
` + pie(raiz, `<script>
document.getElementById("copiar").addEventListener("click", async (e) => {
  const b = e.currentTarget, antes = b.textContent;
  try { await navigator.clipboard.writeText("${perfil.email}"); } catch { return; }
  b.textContent = b.dataset.ok;
  setTimeout(() => (b.textContent = antes), 1800);
});
</script>
`));
}

/* ---------- Casos ---------- */
const C = {
  es: { volver: "Todos los proyectos", problema: "El problema", esquema: "Cómo está construido", decisiones: "Decisiones", resultado: "Resultado", enlaces: "Enlaces", sigue: "Siguiente caso", tec: "Tecnologías" },
  en: { volver: "All projects", problema: "The problem", esquema: "How it's built", decisiones: "Decisions", resultado: "Outcome", enlaces: "Links", sigue: "Next case", tec: "Technologies" },
};
casos.forEach((c, i) => {
  for (const l of IDIOMAS) {
    const x = c[l], t = C[l];
    const raiz = l === "es" ? "../../" : "../../../";
    const inicio = raiz + urlInicio[l];
    const u = { es: urlCaso(c, "es"), en: urlCaso(c, "en") };
    const sig = casos[(i + 1) % casos.length];
    const bloque = (titulo, cuerpo) => `<section class="texto"><h2>${titulo}</h2><div class="cuerpo">${cuerpo}</div></section>\n`;
    const ps = (a) => a.map((p) => `<p>${esc(p)}</p>`).join("");
    const extra = (e) => (e?.img ? `<figure>${img(raiz, e.img, e.pie)}<figcaption>${esc(e.pie)}</figcaption></figure>` : "");

    escribir(u[l], cabeza({ titulo: `${x.n} | ${perfil.nombre}`, descripcion: x.corto, url: SITIO + u[l], raiz, lang: l, alternas: alternas(u), tipo: "article" }) +
      menu({ lang: l, raiz, otro: raiz + u[l === "es" ? "en" : "es"] }) +
      `<main id="contenido" class="marco">
<header class="caso-cab">
  <a class="volver" href="${inicio}#proyectos">← ${t.volver}</a>
  <h1>${esc(x.h1)}</h1>
  <p class="entrada">${esc(x.entrada)}</p>
  ${dl(x.datos, "datos")}
</header>
${c.registro ? `<figure class="cuerpo">${registro(c)}<figcaption>${esc(x.pieReg)}</figcaption></figure>` : `<div class="vista">${img(raiz, c.img, x.alt, { pronto: true })}</div>`}
${bloque(t.problema, ps(x.problema))}<section class="texto"><h2 class="ancho">${t.esquema}</h2><div class="ancho esquema" style="--n:${x.esquema.length}">${x.esquema.map(([a, b]) => `<div><h3>${esc(a)}</h3><ul>${b.map((y) => `<li>${esc(y)}</li>`).join("")}</ul></div>`).join("")}</div></section>
${bloque(t.decisiones, x.decisiones.map(([a, b, e]) => `<div class="decision"><h3>${esc(a)}</h3>${ps(b)}${extra(e)}</div>`).join(""))}${c.galeriaAlta ? `<div class="galeria alta">${c.galeriaAlta.map((g) => img(raiz, g, `${x.n}, app`)).join("")}</div>\n` : ""}${c.galeria ? `<div class="galeria">${c.galeria.map((g) => img(raiz, g, x.n)).join("")}</div>\n` : ""}${bloque(t.resultado, `<ul class="hechos">${x.resultado.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`)}${bloque(t.tec, `<p>${esc(x.tec)}</p>`)}${bloque(t.enlaces, `<div class="acciones">${c.links.map(([n, h]) => `<a class="sigue" href="${h}">${n[l] ?? n}</a>`).join("")}</div>`)}<div class="cierre"><img class="firma" src="${raiz}${FIRMA}" alt="Clizco" width="754" height="261"><div><span class="suave">${t.sigue}</span><br><a href="${raiz}${urlCaso(sig, l)}">${esc(sig[l].n)}</a></div></div>
</main>
` + pie(raiz, "", false));
  }
});

/* ---------- Direcciones antiguas: llevan a la nueva y no salen en el mapa ---------- */
for (const c of casos.filter((k) => k.antes)) for (const l of IDIOMAS) {
  const nueva = SITIO + urlCaso(c, l);
  fs.mkdirSync(path.join(base, c.antes[l]), { recursive: true });
  fs.writeFileSync(path.join(base, c.antes[l], "index.html"), `<!doctype html>\n<html lang="${l}"><head><meta charset="utf-8"><title>${esc(c[l].n)}</title><link rel="canonical" href="${nueva}"><meta http-equiv="refresh" content="0; url=${nueva}"></head><body><a href="${nueva}">${esc(c[l].n)}</a></body></html>\n`);
}

/* ---------- Mapa del sitio ---------- */
const blog = ["blog/", ...articulos.flat().map((a) => `blog/${a.slug}/`)];
fs.writeFileSync(path.join(base, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...escritas, ...blog].map((u) => `  <url><loc>${SITIO}${u}</loc></url>`).join("\n")}
</urlset>
`);
console.log(`Generadas ${escritas.length} páginas:\n  /${escritas.join("\n  /")}`);
