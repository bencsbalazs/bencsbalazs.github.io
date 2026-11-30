/**
 * @class ServicesSection
 * @description A web component that displays a section of services from a JSON source, styled with Bootstrap 5.
 *
 * @property {string} src - The URL to the JSON file containing the services data.
 * @property {string} [animation='fade-up'] - The AOS animation type to apply to each service item.
 * @property {number} [delay-step=100] - The delay in milliseconds between each service item's animation.
 */
class ServicesSection extends HTMLElement {
    static observedAttributes = ['src', 'animation', 'delay-step'];

    #loadedSrc = null;
    #services = null;

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    async connectedCallback() {
        const src = this.getAttribute('src');
        if (this.#services && this.#loadedSrc === src) {
            return;
        }
        await this.#loadAndRender();
    }

    async attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue === newValue || !this.isConnected) {
            return;
        }
        if (name === 'src') {
            await this.#loadAndRender();
        } else if (this.#services) {
            this.render(this.#services);
        }
    }

    async #loadAndRender() {
        try {
            const src = this.getAttribute('src');
            const services = await this.fetchServices();
            this.#loadedSrc = src;
            this.#services = services;
            this.render(services);
        } catch (error) {
            console.error('Failed to render services section:', error);
            this.shadowRoot.innerHTML = `
                <link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css">
                <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
                <div class="alert alert-danger text-center my-4 mx-auto" style="max-width: 500px;" role="alert">
                    <i class="bi bi-exclamation-triangle-fill me-2" aria-hidden="true"></i>Failed to load services. Please try again later.
                </div>
            `;
        }
    }

    /**
     * @description Fetches the services data from the JSON source.
     * @returns {Promise<Array>} A promise that resolves to an array of service objects.
     */
    async fetchServices() {
        const src = this.getAttribute('src');
        if (!src) {
            throw new Error('The "src" attribute is required.');
        }

        const response = await fetch(src);
        if (!response.ok) {
            throw new Error(`Failed to fetch services: ${response.statusText}`);
        }
        return response.json();
    }

    /**
     * @description Escapes special HTML characters to prevent injection from JSON content.
     * @param {string} value - Raw text value.
     * @returns {string} Escaped string safe for HTML interpolation.
     */
    #escapeHTML(value = '') {
        return String(value)
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#39;');
    }

    /**
     * @description Renders the services section using Bootstrap 5 classes.
     * @param {Array} services - An array of service objects.
     */
    render(services) {
        const animation = this.getAttribute('animation') || 'fade-up';
        const delayStep = parseInt(this.getAttribute('delay-step'), 10) || 100;

        const servicesHTML = services
            .map((service, index) => this.createServiceItemHTML(service, animation, index * delayStep))
            .join('');

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
            <link rel="stylesheet" href="/assets/css/style.css">
            <style>
                :host {
                    display: block;
                    --_primary-color: var(--bs-primary, #1a73e8);
                    --_primary-hover: var(--service-primary-hover, #1557b0);
                    --_primary-subtle-bg: var(--service-icon-bg, rgba(26, 115, 232, 0.08));
                    --_primary-subtle-border: var(--service-icon-border, rgba(26, 115, 232, 0.2));
                    --_card-bg: var(--service-card-bg, #ffffff);
                    --_card-border: var(--service-card-border, rgba(0, 0, 0, 0.08));
                    --_text-heading: var(--service-heading-color, #202124);
                    --_text-body: var(--service-body-color, #5f6368);
                }

                :host([hidden]) {
                    display: none;
                }

                .service-card {
                    background: var(--_card-bg);
                    border: 1px solid var(--_card-border);
                    border-radius: 0.875rem;
                    padding: 1.75rem;
                    transition: box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                                border-color 0.25s ease;
                }

                .service-card:hover {
                    box-shadow: 0 16px 32px -8px rgba(26, 115, 232, 0.16), 0 4px 12px rgba(0, 0, 0, 0.05) !important;
                    border-color: rgba(26, 115, 232, 0.35);
                }

                @media (prefers-reduced-motion: no-preference) {
                    .service-card {
                        transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                                    box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                                    border-color 0.25s ease;
                    }

                    .service-card:hover {
                        transform: translateY(-5px);
                    }
                }

                .service-icon {
                    width: 3.25rem;
                    height: 3.25rem;
                    border-radius: 50%;
                    background: var(--_primary-subtle-bg);
                    border: 1px solid var(--_primary-subtle-border);
                    color: var(--_primary-color);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                    transition: background-color 0.25s ease,
                                border-color 0.25s ease,
                                color 0.25s ease;
                }

                .service-icon i {
                    font-size: 1.35rem;
                    line-height: 1;
                }

                .service-card:hover .service-icon {
                    background: var(--_primary-color);
                    border-color: var(--_primary-color);
                    color: #ffffff;
                }

                .service-title {
                    color: var(--_text-heading);
                    font-weight: 600;
                    letter-spacing: -0.01em;
                    transition: color 0.2s ease;
                }

                .service-card:hover .service-title,
                .service-card:hover .service-title-link {
                    color: var(--_primary-color);
                }

                .service-title-link {
                    color: inherit;
                    text-decoration: none;
                }

                .service-title-link:focus-visible {
                    outline: 2px solid var(--_primary-color);
                    outline-offset: 2px;
                    border-radius: 4px;
                }

                .service-description {
                    color: var(--_text-body);
                    font-size: 0.875rem;
                    line-height: 1.6;
                }
            </style>
            <div class="row g-4 justify-content-center mt-2">
                ${servicesHTML}
            </div>
        `;
    }

    /**
     * @description Creates the HTML for a single service item using Bootstrap 5 classes.
     * @param {object} service - The service object.
     * @param {string} animation - The AOS animation type.
     * @param {number} delay - The animation delay.
     * @returns {string} The HTML string for the service item.
     */
    createServiceItemHTML(service, animation, delay) {
        const icon = this.#escapeHTML(service.icon || 'bi bi-grid');
        const title = this.#escapeHTML(service.title || '');
        const description = this.#escapeHTML(service.description || '');
        const rawLink = typeof service.link === 'string' ? service.link.trim() : '';
        const safeAnimation = this.#escapeHTML(animation);

        const titleContent = rawLink
            ? `<a href="${this.#escapeHTML(rawLink)}" class="service-title-link">${title}</a>`
            : title;

        return `
            <div class="col-lg-4 col-md-6 d-flex align-items-stretch" data-aos="${safeAnimation}" data-aos-delay="${delay}">
                <div class="service-card shadow-sm w-100 d-flex flex-column" part="card">
                    <div class="d-flex align-items-center mb-3">
                        <div class="service-icon me-3">
                            <i class="${icon}" aria-hidden="true"></i>
                        </div>
                        <h3 class="h5 service-title mb-0">${titleContent}</h3>
                    </div>
                    <p class="service-description flex-grow-1 mb-0">${description}</p>
                </div>
            </div>
        `;
    }
}

export default ServicesSection;
