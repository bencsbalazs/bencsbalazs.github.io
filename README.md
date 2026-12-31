[![pages-build-deployment](https://github.com/bencsbalazs/bencsbalazs.github.io/actions/workflows/pages/pages-build-deployment/badge.svg)](https://github.com/bencsbalazs/bencsbalazs.github.io/actions/workflows/pages/pages-build-deployment)

# Balázs Bencs — Personal Portfolio & Mini-Applications

Live site: **[bencsbalazs.github.io](https://bencsbalazs.github.io)**

Personal portfolio, CV, and collection of interactive learning, utility, and well-being web applications built with vanilla HTML, SCSS, Bootstrap 5, and native **Web Components**—with no heavyweight frontend build framework.

---

## Highlights

- **Native Web Components & Shadow DOM**: Modular, reusable custom elements dynamically registered via ES modules ([`assets/js/main.js`](assets/js/main.js)).
- **Data-Driven Content**: Services, projects, skills, and colleague recommendations are stored in clean JSON files under [`assets/jsons/`](assets/jsons/) for effortless updates.
- **Unified SCSS Design System**: Google Cloud–inspired light design tokens (`assets/css/variables.scss`), modular partials (`general.scss`, `components.scss`, `feedbacks.scss`, `apps.scss`, `responsive.scss`), compiled into [`assets/css/style.css`](assets/css/style.css).
- **Interactive Services & Portfolio**:
  - Full-width `<services-section>` with custom per-card inline SVG background graphics and pointer-tracked spotlight reveal.
  - Filterable `<my-projects-portfolio>` with tag pills and keyboard-accessible project detail modal.
  - Editorial `<show-feedbacks>` recommendation cards and categorized `<skill-cloud>`.
- **Embedded Mini-Applications (`/app/`)**: A suite of standalone apps sharing the same frontpage header, footer, and styling via `<frame-component>` and `<bls-signature>`.

---

## Web Components

| Custom Element            | Source                                            | Purpose                                                                |
| ------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------- |
| `<animated-avatar>`       | `assets/js/components/avatar.webcomponent.js`     | Interactive blinking hero avatar                                       |
| `<services-section>`      | `assets/js/components/services.webcomponent.js`   | Full-width service cards with thematic SVG graphics & spotlight reveal |
| `<my-projects-portfolio>` | `assets/js/components/project.webcomponent.js`    | Tag-filterable project showcase with animated detail modal             |
| `<skill-cloud>`           | `assets/js/components/skillcloud.webcomponent.js` | Categorized full-stack & AI skill cards (or tag cloud mode)            |
| `<credly-badge-list>`     | `assets/js/components/credly.webcomponent.js`     | Embedded Credly certification badges                                   |
| `<show-feedbacks>`        | `assets/js/components/feedbacks.webcomponent.js`  | Single-column editorial recommendation cards                           |
| `<digital-clock>`         | `assets/js/components/clock.webcomponent.js`      | Live clock widget in the footer                                        |
| `<frame-component>`       | `app/frame.webcomponent.js`                       | Unified frontpage navbar and multi-column footer for `/app/`           |
| `<bls-signature>`         | `assets/js/components/signature.webcomponent.js`  | Lit-based unified navbar & asset loader for standalone sub-apps        |

---

## Embedded Mini-Applications (`/app/`)

Browse all apps from [`/app/index.html`](https://bencsbalazs.github.io/app/index.html) or the site footer:

### Good to know

- **Distance of Makó and Jerusalem** (`/app/goodtoknow/geoid/`) — Interactive step-by-step geoid distance calculation _(submodule)_
- **The first 5000 decimals of π** (`/app/goodtoknow/pi/`) — Digits of π with Ratio, Gregory–Leibniz, Ramanujan, and Monte Carlo visualizations _(submodule)_
- **The price of the Tabernacle tent** (`/app/goodtoknow/tabernacle/`) — Interactive multi-currency cost estimator _(submodule)_
- **Swedish & Hungarian inventions** (`/app/goodtoknow/timeline/`) — Chronological comparison timeline _(submodule)_

### Well-being

- **Positive Mantras** (`/app/wellbeing/mantras/`) — Centered-fade multilingual affirmation display with fullscreen mode _(submodule)_
- **Autogen Training** (`/app/wellbeing/autogen/`) — Speech-synthesis guided relaxation session _(submodule)_
- **The Maslow Pyramid** (`/app/wellbeing/pyramid/`) — Interactive self-check guide
- **See smiling faces** (`/app/wellbeing/smiles/`) — Shuffled Swiper photo slideshow
- **Frames** (`/app/wellbeing/frames/`) — Categorized perspective & quote cards

### Learning & Framework

- **SCORM 1.2 Content Frame** (`/app/contentframe/`) — Markdown-driven SCORM slide player _(submodule)_
- **Swedish Word Lists** (`/app/learning/swedish/words/`) — Searchable Swedish/Hungarian/English vocabulary with IPA & `sv-SE` speech synthesis
- **Swedish Grammar** (`/app/learning/swedish/grammar/`) — Interactive grammar slides powered by `<scorm-player>`

---

## Connect

- **Website:** [bencsbalazs.github.io](https://bencsbalazs.github.io)
- **GitHub:** [github.com/bencsbalazs](https://github.com/bencsbalazs)
- **LinkedIn:** [linkedin.com/in/bencsbalazs](https://www.linkedin.com/in/bencsbalazs/)
- **Credly Badges:** [credly.com/users/balazs-bencs/badges](https://www.credly.com/users/balazs-bencs/badges)
- **Blog:** [balazsbencs.blogspot.com](https://balazsbencs.blogspot.com/)
