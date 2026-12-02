# Blog

Fuente de [clizco.github.io/blog](https://clizco.github.io/blog/). Los artículos se escriben en Markdown y `build.mjs` genera las páginas HTML de `/blog/` con el estilo del portafolio.

GitHub Pages ignora esta carpeta porque empieza por `_`: solo se publica lo que hay en `/blog/`.

## Estructura

| Archivo | Qué es |
|---|---|
| `posts/*.md` | Los artículos. El bloque `---` del principio (el de dev.to) se ignora, así que el mismo archivo sirve para los dos sitios. |
| `articles.mjs` | La lista de artículos: título, descripción, fecha, URL, tags. Cada artículo es una pareja español + inglés. |
| `shared.mjs` | `<head>`, estilos, menú y pie de página comunes a todas las páginas del blog. |
| `build.mjs` | Lee lo anterior y escribe `/blog/<slug>/index.html` y el índice `/blog/index.html`. |

## Requisitos

Node.js 18 o superior. La primera vez, desde esta carpeta:

```bash
npm install
```

## Añadir un artículo

1. Escribe el artículo en `posts/`, por ejemplo `mi-articulo-es.md` y `mi-articulo-en.md`.
2. Añade la pareja **al principio** de la lista en `articles.mjs` (el índice muestra los artículos en ese orden, el más nuevo primero):

   ```js
   [
     {
       lang: "es",
       md: "mi-articulo-es.md",
       slug: "mi-articulo",                 // → clizco.github.io/blog/mi-articulo/
       title: "Título en español",
       description: "Una o dos frases. Sale en la tarjeta del índice y en Google.",
       date: "15 de enero de 2027",
       readTime: "6 min de lectura",
       kicker: "Blog · Tema",
       tags: ["tag1", "tag2"],
     },
     {
       lang: "en",
       md: "mi-articulo-en.md",
       slug: "mi-articulo-en",
       title: "Title in English",
       description: "One or two sentences.",
       date: "January 15, 2027",
       readTime: "6 min read",
       kicker: "Blog · Topic",
       tags: ["tag1", "tag2"],
     },
   ],
   ```

3. Genera las páginas y revísalas:

   ```bash
   npm run build
   npm run preview      # abre http://localhost:4173/blog/
   ```

4. Haz commit de `_blog/` y `blog/` juntos y súbelo a `main`. GitHub Pages lo publica en uno o dos minutos.

## Detalles útiles

- **Imágenes:** guárdalas en `/img/` y enlázalas en el Markdown con ruta absoluta: `![Descripción](/img/mi-imagen.webp)`.
- **Enlaces entre artículos:** escribe la URL completa (`https://clizco.github.io/blog/otro-articulo/`); el build la convierte en relativa para que también funcione en la vista previa local.
- **Llamada a la acción:** un párrafo que empiece por 👉 se muestra en un recuadro destacado.
- **Tablas anchas:** en el móvil se desplazan dentro de su recuadro, sin romper la página.
- **Bloques de código:** indica el lenguaje (` ```js `, ` ```java `…) y se resaltan solos.
- **Cambiar el diseño:** los estilos de todas las páginas están en `shared.mjs`; después de tocarlos, vuelve a ejecutar `npm run build`.
- **No edites a mano** los HTML de `/blog/`: se sobrescriben en cada build.
- **dev.to:** al publicar allí el mismo artículo, añade `canonical_url: https://clizco.github.io/blog/<slug>/` en su bloque `---` para que Google no lo cuente como duplicado.
