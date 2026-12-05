# romequinco.github.io

**Web personal de Óscar Romero Quincoces, en inglés (`/`) y en español (`/es/`): portada con proyectos, una página por proyecto y CV. Hecha con [Astro](https://astro.build) y publicada en GitHub Pages.**

> **Estado (diciembre de 2026):** en producción. Cada push a `main` la publica automáticamente. Hoy recoge 43 proyectos en tres grupos (9 productos y herramientas, 26 trabajos de investigación y del máster, 8 webs para empresas).

> **EN** — Personal website of Óscar Romero Quincoces in English (`/`) and Spanish (`/es/`): home page with projects, one page per project and a CV.
> Built with Astro and deployed to GitHub Pages on every push to `main`.

<p align="center"><img src="public/og-es.png" width="80%" alt="Tarjeta de la web en español"></p>
<p align="center"><sub>Tarjeta para redes de la versión en español (<code>public/og-es.png</code>).</sub></p>

## Cómo funciona

```mermaid
flowchart LR
    D["src/data/<br/>site.json · details.json · covers.json"] --> P["Páginas Astro<br/>/, /es/, /work/[slug], /es/proyectos/[slug], /cv"]
    I["src/lib/i18n.ts<br/>textos fijos EN/ES"] --> P
    C["src/components/<br/>Home, Project, Cv, Cover, Shell"] --> P
    IMG["public/img/"] --> P
    P -->|npm run build| DIST["dist/"]
    DIST -->|push a main · deploy.yml| GH["GitHub Pages"]
```

El contenido vive en JSON y las páginas se generan a partir de él en los dos idiomas.

| Qué | Archivo |
|---|---|
| Proyectos, imágenes y pies de foto, experiencia, formación | `src/data/site.json` |
| Texto largo de cada página de proyecto | `src/data/details.json` |
| Textos fijos de la interfaz (botones, etiquetas) y datos de contacto | `src/lib/i18n.ts` |
| Contenido de la página del CV (resumen, habilidades) | `src/components/CvPage.astro` |
| Estilos | `src/styles/global.css` |
| Imágenes | `public/img/` |

## Uso

```bash
npm install          # una vez
npm run dev          # vista previa local en http://localhost:4321
npm run build        # genera el sitio en dist/
```

- Tras añadir o sustituir imágenes en `public/img/`, ejecuta `python scripts/make-thumbs.py` para regenerar las copias ligeras de las portadas de proyecto.
- Para regenerar los PDF del CV tras cambiarlo: `npm run build`, `npx astro preview --port 4321`, `bash scripts/make-cv-pdf.sh` y vuelve a hacer el build.
- Cada push a `main` publica la web mediante `.github/workflows/deploy.yml`.

Requisitos: Node.js 22.22 o superior.

## Estructura

```
romequinco.github.io/
├── src/
│   ├── pages/           # index, es/index, work/[slug], es/proyectos/[slug], cv, es/cv, 404
│   ├── components/      # HomePage, ProjectPage, CvPage, Cover, Shell
│   ├── layouts/         # Base.astro
│   ├── data/            # site.json, details.json, covers.json
│   ├── lib/             # data.ts, i18n.ts
│   └── styles/          # global.css
├── public/              # img/, bocetos/, CV en PDF (EN/ES), iconos y tarjetas og
├── scripts/             # make-thumbs.py, make-cv-pdf.sh
├── .github/workflows/   # deploy.yml (GitHub Pages)
├── astro.config.mjs
├── package.json
├── AGENTS.md
└── LICENSE
```

## Licencia

El código está bajo [licencia MIT](LICENSE). Los textos, las imágenes y el contenido del CV son © Óscar Romero Quincoces, todos los derechos reservados.
