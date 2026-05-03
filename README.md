# shandilyam.github.io — Portfolio

A single-page portfolio site for **Shandilya M**, a Senior DevOps / SRE engineer.
Lives at <https://shandilyam.github.io/> via GitHub Pages (user repo `ShandilyaM/ShandilyaM`).

## Stack

- **HTML5** — semantic, single page
- **CSS** — pure, modern (custom properties, `clamp()`, grid + flexbox, logical properties). No framework.
- **JavaScript** — vanilla, ~150 LOC (theme toggle, drawer, scroll spy, IntersectionObserver reveals)
- **Fonts** — Space Grotesk (display) + Inter (body) + JetBrains Mono (mono) via Google Fonts

No bundler, no build step. Everything is static and deploys as-is.

## File layout

```
portfolio/
├── index.html
├── README.md
├── .nojekyll                       # tells GitHub Pages to skip Jekyll
├── Shandilya_M_DevOps_Resume.pdf   # copied in before deploy
└── assets/
    ├── css/styles.css
    ├── js/main.js
    └── img/                        # OG cover etc.
```

## Local development

The simplest way (no deps):

```bash
cd portfolio
python3 -m http.server 8080
# then open http://localhost:8080
```

Any static server works (`npx serve`, `php -S localhost:8080`, etc.).

## Deployment (GitHub Pages)

This is a **user-profile** Pages site, so the repo name must match the username:

1. Create repo `ShandilyaM/ShandilyaM` on GitHub (public).
2. Push the contents of this directory to the `main` branch:
   ```bash
   git init
   git remote add origin git@github.com:ShandilyaM/ShandilyaM.git
   git add .
   git commit -m "feat: initial portfolio"
   git branch -M main
   git push -u origin main
   ```
3. In repo Settings → Pages, set **Source: Deploy from a branch**, **Branch: main / root**.
4. Site will be live at `https://shandilyam.github.io/` within a minute or two.

The `.nojekyll` file disables Jekyll processing so files/dirs starting with `_` are served as-is.

## Customizing content

Everything lives in `index.html`. Quick map:

| Section          | Where to edit                                          |
|------------------|--------------------------------------------------------|
| Hero copy        | `<section class="hero">`                               |
| About paragraphs | `.about-text` block                                    |
| Stat cards       | `.stats` list (4 `<li class="stat-card">`)             |
| Skills           | `.skill-grid` — one `<article class="skill-group">` per category |
| Projects         | `.project-grid` — duplicate a `<li class="project-card">` |
| Experience       | `.timeline` — one `<li class="timeline-item">` per role |
| Certifications   | `.cert-list`                                           |
| Contact links    | `.contact-links`                                       |

### Add a new project card

Copy an existing card and update `data-art` (one of `eks`, `aks`, `argo`, `jenkins`, `monitor` — or add a new selector in `styles.css` under `.project-art[data-art="..."]`).

```html
<li class="project-card">
  <div class="project-art" data-art="eks" aria-hidden="true"></div>
  <h3 class="project-name">my-new-project</h3>
  <p class="project-desc">One-line description of what it does and why it matters.</p>
  <ul class="chips chips-sm">
    <li class="chip">Tag</li>
  </ul>
  <a class="project-link" href="https://github.com/ShandilyaM/my-new-project" target="_blank" rel="noopener">View on GitHub →</a>
</li>
```

### Theme

Color tokens live at the top of `assets/css/styles.css` under `:root` and `[data-theme="light"]`. Change `--accent` to swap the accent color globally.

## License

Content © Shandilya M. Markup and styles are MIT — copy what's useful.
