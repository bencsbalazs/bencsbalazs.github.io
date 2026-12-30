import { LitElement, html, nothing } from 'https://cdn.jsdelivr.net/npm/lit@3.2.0/+esm';
import { map } from 'https://cdn.jsdelivr.net/npm/lit@3.2.0/directives/map.js/+esm';

class BlsSignature extends LitElement {
    static get properties() {
        return {
            appTitle: { type: String, attribute: 'app-title' },
            copyright: { type: String },
            _assetsLoaded: { state: true },
        };
    }

    constructor() {
        super();
        this.appTitle = '';
        this.copyright = `© 2009 - ${new Date().getFullYear()} Balázs Bencs`;
        this._assetsLoaded = false;
    }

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

    createRenderRoot() {
        return this;
    }

    connectedCallback() {
        super.connectedCallback();
        this._initAssets();
    }

    async _initAssets() {
        const resources = [
            { type: 'link', url: '/assets/img/favicon.png', rel: 'icon' },
            { type: 'link', url: '/assets/vendor/bootstrap/css/bootstrap.min.css', rel: 'stylesheet' },
            {
                type: 'link',
                url: 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css',
                rel: 'stylesheet',
                integrity: 'sha384-XGjxtQfXaH2tnPFa9x+ruJTuLE3Aa6LhHSWRr1XeTyhezb4abCG4ccI5AkVDxqC+',
                crossOrigin: 'anonymous',
            },
            { type: 'link', url: '/assets/css/style.css', rel: 'stylesheet' },
            { type: 'script', url: '/assets/vendor/bootstrap/js/bootstrap.bundle.min.js' },
        ];

        try {
            await Promise.all(resources.map((res) => this._loadResource(res)));
            this._assetsLoaded = true;
        } catch (error) {
            console.error('Failed to load shared frontpage assets:', error);
            this._assetsLoaded = true;
        }
    }

    _loadResource({ type, url, rel = 'stylesheet', integrity, crossOrigin }) {
        return new Promise((resolve, reject) => {
            const selector = type === 'link' ? `link[href="${url}"]` : `script[src="${url}"]`;
            if (document.querySelector(selector)) return resolve();

            const el = document.createElement(type);
            if (type === 'link') {
                el.rel = rel;
                el.href = url;
                if (integrity) el.integrity = integrity;
                if (crossOrigin) el.crossOrigin = crossOrigin;
                if (rel === 'icon') {
                    document.head.appendChild(el);
                    return resolve();
                }
            } else {
                el.src = url;
                el.async = true;
            }

            el.onload = () => resolve();
            el.onerror = () => reject(new Error(`Load error: ${url}`));
            document.head.appendChild(el);
        });
    }

    render() {
        if (!this._assetsLoaded) return nothing;
        return html`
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
                        data-bs-target="#signatureNavbarContent"
                        aria-controls="signatureNavbarContent"
                        aria-expanded="false"
                        aria-label="Toggle navigation">
                        <span class="navbar-toggler-icon"></span>
                    </button>

                    <div class="collapse navbar-collapse" id="signatureNavbarContent">
                        <ul class="navbar-nav mx-auto align-items-lg-center gap-lg-2">
                            <li class="nav-item">
                                <a class="nav-link" href="/">
                                    <i class="bi bi-house-door me-1" aria-hidden="true"></i>Home
                                </a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link" href="/app/index.html">
                                    <i class="bi bi-grid me-1" aria-hidden="true"></i>All Apps
                                </a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link" href="/#projects">Projects</a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link" href="mailto:bencsbalazs@gmail.com?subject=Inquiry">Hire Me</a>
                            </li>
                            ${this.appTitle
                                ? html`<li class="nav-item ms-lg-3 my-2 my-lg-0">
                                      <span class="app-navbar-title">${this.appTitle}</span>
                                  </li>`
                                : nothing}
                        </ul>

                        <div class="navbar-nav navbar-right social-links d-flex flex-row justify-content-end">
                            ${map(
                                BlsSignature._socialLinkData,
                                (link) => html`
                                    <a
                                        href="${link.url}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        class="nav-link ${link.type}">
                                        <i class="bi ${link.icon}" aria-hidden="true"></i>
                                        <span class="visually-hidden">${link.label}</span>
                                    </a>
                                `
                            )}
                        </div>
                    </div>
                </div>
            </nav>
        `;
    }
}

if (!customElements.get('bls-signature')) {
    customElements.define('bls-signature', BlsSignature);
}
