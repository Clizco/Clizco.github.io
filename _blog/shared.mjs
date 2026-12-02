// Shared head, styles and nav for the blog pages, matching the portfolio's look.
export const head = ({ title, description, url, root, lang = "es", alternates = [] }) => `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <link rel="canonical" href="${url}" />
${alternates.map((a) => `  <link rel="alternate" hreflang="${a.lang}" href="${a.url}" />`).join("\n")}
  <meta name="description" content="${description}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="https://clizco.github.io/img/vista-previa.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="${root}img/icono.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;1,700;1,800&family=Barlow:wght@400;500;600&family=Chakra+Petch:wght@500;600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css" />
  <style>
    :root {
      --bg: #0a0a0c; --bg-2: #101013; --card: #16161a; --card-2: #1e1e24; --line: #2e2e36;
      --text: #f3f2ee; --muted: #a3a2a8; --red: #e02a22; --red-hi: #ff4a3d; --shield: #39d0ff;
      --legendary: #ffb81c; --green: #7ee05a; --k: 14px;
      --display: "Barlow Condensed", Impact, sans-serif; --hud: "Chakra Petch", system-ui, sans-serif;
      --sans: "Barlow", system-ui, sans-serif; --mono: "JetBrains Mono", ui-monospace, monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: var(--sans); font-size: 17px; background: var(--bg); color: var(--text); line-height: 1.65; overflow-x: hidden; -webkit-font-smoothing: antialiased; }
    body::before { content: ""; position: fixed; inset: 0; z-index: -1; background: repeating-linear-gradient(115deg, rgba(255,255,255,.012) 0 2px, transparent 2px 14px); }
    a { color: inherit; text-decoration: none; }
    .wrap { width: min(760px, calc(100% - 32px)); margin-inline: auto; }
    :focus-visible { outline: 2px solid var(--shield); outline-offset: 2px; }

    .nav { position: sticky; top: 0; z-index: 60; background: rgba(10,10,12,.94); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); }
    .nav .wrap { width: min(1200px, calc(100% - 32px)); display: flex; align-items: center; gap: 18px; height: 66px; }
    .brand { font-family: var(--display); font-style: italic; font-weight: 800; font-size: 1.45rem; text-transform: uppercase; }
    .nav-links { margin-left: auto; display: flex; gap: 4px; font-family: var(--hud); font-weight: 600; font-size: .86rem; letter-spacing: .6px; text-transform: uppercase; color: var(--muted); }
    .nav-links a { padding: 8px 14px; clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%); }
    .nav-links a:hover, .nav-links a[aria-current] { color: var(--text); background: var(--card-2); }

    .kicker { font-family: var(--hud); font-size: .78rem; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: var(--red-hi); }
    .page-title { font-family: var(--display); font-style: italic; font-weight: 800; text-transform: uppercase; line-height: .95; font-size: clamp(2.3rem, 6.5vw, 3.8rem); margin: 10px 0 16px; overflow-wrap: anywhere; }
    .meta { color: var(--muted); font-family: var(--hud); font-size: .86rem; letter-spacing: .4px; }
    header.post-head { padding: 56px 0 30px; border-bottom: 1px solid var(--line); margin-bottom: 34px; }

    .article h2 { font-family: var(--display); font-style: italic; font-weight: 800; text-transform: uppercase; font-size: 2rem; line-height: 1; margin: 46px 0 14px; color: var(--text); }
    .article h3 { font-family: var(--hud); font-weight: 700; font-size: 1.15rem; margin: 30px 0 10px; color: var(--shield); }
    .article p, .article ul, .article blockquote, .article pre, .article table { margin-bottom: 18px; }
    .article ul { padding-left: 22px; }
    .article li { margin-bottom: 8px; }
    .article li::marker { color: var(--red-hi); }
    .article a { color: var(--shield); border-bottom: 1px solid rgba(57,208,255,.35); }
    .article a:hover { border-bottom-color: var(--shield); }
    .article strong { color: #fff; }
    .article em { color: #d9d8dc; }
    .article blockquote { border-left: 3px solid var(--red); background: var(--card); padding: 14px 18px; color: #d9d8dc; }
    .article blockquote p { margin: 0; }
    .article code { font-family: var(--mono); font-size: .86em; background: var(--card-2); padding: 2px 6px; }
    .article pre { background: var(--card) !important; border: 1px solid var(--line); padding: 16px 18px; overflow-x: auto; font-size: .84rem; line-height: 1.55; }
    .article pre code { background: none; padding: 0; font-size: inherit; }
    .article pre code.hljs { background: none; padding: 0; }
    .table-scroll { overflow-x: auto; margin-bottom: 18px; border: 1px solid var(--line); }
    .article table { border-collapse: collapse; width: 100%; min-width: 620px; font-size: .92rem; margin: 0; }
    .article th, .article td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
    .article th { font-family: var(--hud); font-size: .8rem; letter-spacing: .5px; text-transform: uppercase; background: var(--card-2); }
    .article tr:last-child td { border-bottom: 0; }

    .post-card { display: block; background: var(--card); border: 1px solid var(--line); padding: 24px; margin-bottom: 16px; clip-path: polygon(var(--k) 0, 100% 0, 100% calc(100% - var(--k)), calc(100% - var(--k)) 100%, 0 100%, 0 var(--k)); transition: border-color .15s, transform .15s; }
    .post-card:hover { border-color: var(--red-hi); transform: translateY(-2px); }
    .post-card h2 { font-family: var(--display); font-style: italic; font-weight: 800; text-transform: uppercase; font-size: 1.7rem; line-height: 1.02; margin: 8px 0 10px; }
    .post-card p { color: #cfced2; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }
    .tag { font-family: var(--mono); font-size: .74rem; color: var(--muted); border: 1px solid var(--line); padding: 2px 8px; }
    .lang-badge { display: inline-block; font-family: var(--hud); font-size: .7rem; font-weight: 700; letter-spacing: .6px; padding: 1px 7px; margin-left: 8px; background: var(--text); color: var(--bg); vertical-align: 1px; }
    .other-lang { display: inline-flex; gap: 8px; align-items: center; margin-top: 14px; font-family: var(--hud); font-size: .84rem; font-weight: 600; letter-spacing: .4px; color: var(--shield); border: 1px solid var(--line); padding: 6px 12px; }
    .other-lang:hover { border-color: var(--shield); background: var(--card-2); }

    .cta { margin: 46px 0 0; padding: 22px 24px; background: var(--card); border: 1px solid var(--line); border-left: 3px solid var(--legendary); }
    footer { margin-top: 64px; padding: 26px 0 40px; border-top: 1px solid var(--line); color: var(--muted); font-size: .9rem; }
    footer .wrap { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    footer a:hover { color: var(--text); }
    @media (max-width: 560px) { .nav-links a { padding: 8px 9px; } body { font-size: 16px; } .article h2 { font-size: 1.7rem; } }
  </style>
</head>
<body>
<nav class="nav">
  <div class="wrap">
    <a href="${root}" class="brand">Clizco</a>
    <div class="nav-links">
      <a href="${root}">Portfolio</a>
      <a href="${root}blog/"${root === "../" ? ' aria-current="page"' : ""}>Blog</a>
    </div>
  </div>
</nav>
`;

export const foot = (root) => `<footer>
  <div class="wrap">
    <span>© ${new Date().getFullYear()} Abraham Gonzalez · Clizco</span>
    <span><a href="${root}">Portfolio</a> · <a href="${root}blog/">Blog</a> · <a href="https://github.com/Clizco">GitHub</a></span>
  </div>
</footer>
<script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js"></script>
<script>if (window.hljs) hljs.highlightAll();</script>
</body>
</html>
`;
