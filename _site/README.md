# Sitio

Fuente de [clizco.github.io](https://clizco.github.io/). GitHub Pages ignora esta carpeta porque empieza por `_`.

| Archivo | Qué es |
|---|---|
| `contenido.mjs` | Textos de la portada (español e inglés), experiencia, tecnologías y datos de contacto. |
| `casos.mjs` | Los casos a fondo: GetPack, Koli, Cuenta Clara y las librerías de auditoría. |
| `plantilla.mjs` | Cabecera, menú y pie, comunes a todo el sitio, blog incluido. |
| `build.mjs` | Genera `/index.html`, `/en/`, `/proyectos/*/`, `/en/projects/*/` y `sitemap.xml`. |

Los estilos están en `/css/sitio.css`. No edites los `index.html` a mano: se sobrescriben.

```bash
node _site/build.mjs              # portada y casos, sin dependencias
cd _blog && npm install && npm run build   # blog
```

Al cambiar el CV, reemplaza los dos PDF de `/cv/` y revisa que `puestos` en `contenido.mjs` coincida.
