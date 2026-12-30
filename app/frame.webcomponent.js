class PageHeaderFooter extends HTMLElement {
    static get _socialLinkData() {
        return [
            {
                type: 'facebook',
                icon: 'bi-facebook',
                url: 'https://www.facebook.com/balazs.bencs.9',
                label: 'Balázs on Facebook (opens in a new tab)',
            },
            {
                type: 'github',
                icon: 'bi-github',
                url: 'https://github.com/bencsbalazs',
                label: 'Balázs on GitHub (opens in a new tab)',
            },
            {
                type: 'instagram',
                icon: 'bi-instagram',
                url: 'https://www.instagram.com/bencsbalazs/',
                label: 'Balázs on Instagram (opens in a new tab)',
            },
            {
                type: 'linkedin',
                icon: 'bi-linkedin',
                url: 'https://www.linkedin.com/in/bencsbalazs/',
                label: 'Balázs on LinkedIn (opens in a new tab)',
            },
            {
                type: 'blogger',
                icon: 'bi-journals',
                url: 'https://balazsbencs.blogspot.com/',
                label: 'Balázs on Blogger (opens in a new tab)',
            },
        ];
    }

    _ensureFrontpageStyles() {
        const stylesheets = [
            { href: '/assets/vendor/bootstrap/css/bootstrap.min.css' },
            {
                href: 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css',
                integrity: 'sha384-XGjxtQfXaH2tnPFa9x+ruJTuLE3Aa6LhHSWRr1XeTyhezb4abCG4ccI5AkVDxqC+',
                crossOrigin: 'anonymous',
            },
            { href: '/assets/css/style.css' },
        ];

        for (const sheet of stylesheets) {
            const existing = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some((link) => {
                const href = link.getAttribute('href') || '';
                return href === sheet.href || (sheet.href.includes('bootstrap.min.css') && href.includes('bootstrap.min.css')) || (sheet.href.includes('bootstrap-icons') && href.includes('bootstrap-icons'));
            });
            if (!existing) {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = sheet.href;
                if (sheet.integrity) link.integrity = sheet.integrity;
                if (sheet.crossOrigin) link.crossOrigin = sheet.crossOrigin;
                document.head.appendChild(link);
            }
        }
    }

    get _socialLinks() {
        return PageHeaderFooter._socialLinkData
            .map(
                (linkData) => `
                <a
                    href="${linkData.url}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="nav-link ${linkData.type}">
                    <i class="bi ${linkData.icon}" aria-hidden="true"></i>
                    <span class="visually-hidden">${linkData.label}</span>
                </a>
            `
            )
            .join('');
    }

    get _headerTemplate() {
        const subtitle = (this.getAttribute('home-text') || this.getAttribute('app-title') || '').trim();
        const isAppsHub = window.location.pathname === '/app/' || window.location.pathname === '/app/index.html';

        return `
            <nav class="navbar navbar-expand-lg navbar-dark sticky-top app-navbar">
                <div class="container-fluid px-3 px-lg-4">
                    <a class="navbar-brand" href="/">
                        <img
                            src="/assets/img/profile-img.jpg"
                            id="navProfile"
                            class="nav-profile-img"
                            alt="Balázs' profile" />
                        <span>Balázs Bencs</span>
                    </a>
                    <button
                        class="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#appNavbarContent"
                        aria-controls="appNavbarContent"
                        aria-expanded="false"
                        aria-label="Toggle navigation">
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    <div class="collapse navbar-collapse" id="appNavbarContent">
                        <ul class="navbar-nav mx-auto align-items-lg-center gap-lg-2">
                            <li class="nav-item">
                                <a class="nav-link" href="/">
                                    <i class="bi bi-house-door me-1" aria-hidden="true"></i>Home
                                </a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link ${isAppsHub ? 'active' : ''}" href="/app/index.html">
                                    <i class="bi bi-grid me-1" aria-hidden="true"></i>All Apps
                                </a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link" href="/#projects">Projects</a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link" href="mailto:bencsbalazs@gmail.com?subject=Inquiry">Hire Me</a>
                            </li>
                            ${subtitle ? `<li class="nav-item ms-lg-3 my-2 my-lg-0"><span class="app-navbar-title">${subtitle}</span></li>` : ''}
                        </ul>
                        <div class="navbar-nav navbar-right social-links d-flex flex-row justify-content-end">
                            ${this._socialLinks}
                        </div>
                    </div>
                </div>
            </nav>
        `;
    }

    get _footerTemplate() {
        const currentYear = new Date().getFullYear();
        const copyrightText = this.getAttribute('copyright-text') || `© 2009 - ${currentYear} Balázs Bencs`;

        if (this.hasAttribute('compact')) {
            return `
                <footer class="app-footer py-3" id="footer">
                    <div class="container text-center">
                        <div class="small">${copyrightText}</div>
                    </div>
                </footer>
            `;
        }

        return `
            <footer class="app-footer pt-5 pb-4 mt-auto" id="footer">
                <div class="container text-center text-md-start">
                    <div class="row">
                        <div class="col-md-6 col-lg-3 col-xl-3 mx-auto mb-4">
                            <h6 class="text-uppercase fw-bold">Balázs Bencs</h6>
                            <hr class="mb-4 mt-0 d-inline-block mx-auto delimeter" />
                            <p>Full stack developer integrating AI into different scientific and enterprise workflows.</p>
                            <p class="mb-0">
                                <a href="/"><i class="bi bi-arrow-left me-1" aria-hidden="true"></i>Back to Portfolio</a>
                            </p>
                        </div>
                        <div class="col-md-6 col-lg-3 col-xl-3 mx-auto mb-4">
                            <h6 class="text-uppercase fw-bold">Good to know</h6>
                            <hr class="mb-4 mt-0 d-inline-block mx-auto delimeter" />
                            <p><a href="/app/goodtoknow/geoid/">Distance of Makó and Jerusalem</a></p>
                            <p><a href="/app/goodtoknow/pi/">The first 5000 decimals of the π</a></p>
                            <p><a href="/app/goodtoknow/tabernacle/">The price of the Tabernacle tent</a></p>
                            <p><a href="/app/goodtoknow/timeline/">Swedish &amp; Hungarian inventions</a></p>
                        </div>
                        <div class="col-md-6 col-lg-3 col-xl-3 mx-auto mb-4">
                            <h6 class="text-uppercase fw-bold">Well-being</h6>
                            <hr class="mb-4 mt-0 d-inline-block mx-auto delimeter" />
                            <p><a href="/app/wellbeing/autogen/">Autogen Training</a></p>
                            <p><a href="/app/wellbeing/mantras/">Positive Mantras</a></p>
                            <p><a href="/app/wellbeing/pyramid/">The Maslow Pyramid</a></p>
                            <p><a href="/app/wellbeing/smiles/">See smiling faces</a></p>
                        </div>
                        <div class="col-md-6 col-lg-3 col-xl-3 mx-auto mb-4">
                            <h6 class="text-uppercase fw-bold">Learning</h6>
                            <hr class="mb-4 mt-0 d-inline-block mx-auto delimeter" />
                            <p><a href="/app/index.html">All applications</a></p>
                            <p><a href="/app/contentframe/">SCORM Content Frame</a></p>
                            <p><a href="/app/learning/swedish/words/">Swedish word lists</a></p>
                            <p><a href="/app/learning/swedish/grammar/">Swedish grammar</a></p>
                        </div>
                    </div>
                    <div class="text-center pt-3 mt-2 app-footer-bottom">
                        ${copyrightText}
                    </div>
                </div>
            </footer>
        `;
    }

    connectedCallback() {
        this._ensureFrontpageStyles();
        const type = this.getAttribute('type');

        if (type === 'header') {
            this.style.display = 'block';
            this.innerHTML = this._headerTemplate;
        } else if (type === 'footer') {
            this.style.display = 'block';
            this.innerHTML = this._footerTemplate;
        } else {
            console.error('frame-component requires a "type" attribute ("header" or "footer").');
            this.remove();
        }
    }
}

if (!customElements.get('frame-component')) {
    customElements.define('frame-component', PageHeaderFooter);
}
