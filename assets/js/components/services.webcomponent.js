/**
 * @class ServicesSection
 * @description A full-width web component that displays a section of services from a JSON source,
 * featuring custom content-connected SVG background graphics and an interactive pointer-following
 * spotlight reveal effect.
 *
 * @property {string} src - The URL to the JSON file containing the services data.
 * @property {string} [animation='fade-up'] - The AOS animation type to apply to each service item.
 * @property {number} [delay-step=100] - The delay in milliseconds between each service item's animation.
 */
class ServicesSection extends HTMLElement {
    static observedAttributes = ['src', 'animation', 'delay-step'];

    static #registeredProperties = false;

    static #THEMES = {
        agentic: { accent: '#1a73e8', accentRgb: '26, 115, 232' },
        rag: { accent: '#00897b', accentRgb: '0, 137, 123' },
        'private-ai': { accent: '#3949ab', accentRgb: '57, 73, 171' },
        'eval-quality': { accent: '#1e8e3e', accentRgb: '30, 142, 62' },
        automation: { accent: '#e37400', accentRgb: '227, 116, 0' },
        mentoring: { accent: '#8430ce', accentRgb: '132, 48, 206' },
        default: { accent: '#1a73e8', accentRgb: '26, 115, 232' },
    };

    #loadedSrc = null;
    #services = null;
    #resizeObserver = null;
    #cardRects = new WeakMap();
    #boundHandlers = [];
    #boundScrollHandler = null;

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        ServicesSection.#registerSpotlightProperties();
    }

    static #registerSpotlightProperties() {
        if (ServicesSection.#registeredProperties) return;
        ServicesSection.#registeredProperties = true;

        if (typeof CSS === 'undefined' || typeof CSS.registerProperty !== 'function') {
            return;
        }

        const props = [
            { name: '--service-spot-inner', syntax: '<length-percentage>', inherits: true, initialValue: '0px' },
            { name: '--service-spot-outer', syntax: '<length-percentage>', inherits: true, initialValue: '0px' },
        ];

        for (const prop of props) {
            try {
                CSS.registerProperty(prop);
            } catch {
                // Property already registered in this document.
            }
        }
    }

    async connectedCallback() {
        const src = this.getAttribute('src');
        if (this.#services && this.#loadedSrc === src) {
            this.#attachSpotlightInteractions();
            return;
        }
        await this.#loadAndRender();
    }

    disconnectedCallback() {
        this.#teardownSpotlightInteractions();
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
            this.#teardownSpotlightInteractions();
            this.shadowRoot.innerHTML = `
                <link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css">
                <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" integrity="sha384-XGjxtQfXaH2tnPFa9x+ruJTuLE3Aa6LhHSWRr1XeTyhezb4abCG4ccI5AkVDxqC+" crossorigin="anonymous">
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
     * @description Resolves a content-connected graphic key for a service item.
     * @param {object} service - The service object.
     * @returns {string} Graphic key.
     */
    #resolveGraphicKey(service) {
        if (service.graphic && ServicesSection.#THEMES[service.graphic]) {
            return service.graphic;
        }
        const title = String(service.title || '').toLowerCase();
        if (title.includes('agent')) return 'agentic';
        if (title.includes('rag')) return 'rag';
        if (title.includes('private') || title.includes('local')) return 'private-ai';
        if (title.includes('eval') || title.includes('quality')) return 'eval-quality';
        if (title.includes('auto') || title.includes('tool')) return 'automation';
        if (title.includes('mentor') || title.includes('enable')) return 'mentoring';
        return 'default';
    }

    /**
     * @description Returns a bespoke thematic inline SVG illustration connected to the service content.
     * @param {string} graphicKey - The graphic identifier.
     * @returns {string} Inline SVG markup.
     */
    #getGraphicSVG(graphicKey) {
        const graphics = {
            // Multi-agent orchestration state graph (LangGraph-style hubs, tool calls, feedback loop)
            agentic: `
                <svg class="graphic-svg" viewBox="0 0 420 260" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
                    <g opacity="0.28" fill="currentColor">
                        <circle cx="210" cy="36" r="1.4"/><circle cx="242" cy="36" r="1.4"/><circle cx="274" cy="36" r="1.4"/><circle cx="306" cy="36" r="1.4"/><circle cx="338" cy="36" r="1.4"/><circle cx="370" cy="36" r="1.4"/><circle cx="402" cy="36" r="1.4"/>
                        <circle cx="210" cy="68" r="1.4"/><circle cx="242" cy="68" r="1.4"/><circle cx="274" cy="68" r="1.4"/><circle cx="306" cy="68" r="1.4"/><circle cx="338" cy="68" r="1.4"/><circle cx="370" cy="68" r="1.4"/><circle cx="402" cy="68" r="1.4"/>
                        <circle cx="210" cy="100" r="1.4"/><circle cx="242" cy="100" r="1.4"/><circle cx="274" cy="100" r="1.4"/><circle cx="306" cy="100" r="1.4"/><circle cx="338" cy="100" r="1.4"/><circle cx="370" cy="100" r="1.4"/><circle cx="402" cy="100" r="1.4"/>
                        <circle cx="210" cy="132" r="1.4"/><circle cx="242" cy="132" r="1.4"/><circle cx="274" cy="132" r="1.4"/><circle cx="306" cy="132" r="1.4"/><circle cx="338" cy="132" r="1.4"/><circle cx="370" cy="132" r="1.4"/><circle cx="402" cy="132" r="1.4"/>
                        <circle cx="210" cy="164" r="1.4"/><circle cx="242" cy="164" r="1.4"/><circle cx="274" cy="164" r="1.4"/><circle cx="306" cy="164" r="1.4"/><circle cx="338" cy="164" r="1.4"/><circle cx="370" cy="164" r="1.4"/><circle cx="402" cy="164" r="1.4"/>
                        <circle cx="210" cy="196" r="1.4"/><circle cx="242" cy="196" r="1.4"/><circle cx="274" cy="196" r="1.4"/><circle cx="306" cy="196" r="1.4"/><circle cx="338" cy="196" r="1.4"/><circle cx="370" cy="196" r="1.4"/><circle cx="402" cy="196" r="1.4"/>
                        <circle cx="210" cy="228" r="1.4"/><circle cx="242" cy="228" r="1.4"/><circle cx="274" cy="228" r="1.4"/><circle cx="306" cy="228" r="1.4"/><circle cx="338" cy="228" r="1.4"/><circle cx="370" cy="228" r="1.4"/><circle cx="402" cy="228" r="1.4"/>
                    </g>
                    <!-- Orchestration & tool-call pathways -->
                    <path class="flow-line" d="M172 132 C210 132, 224 132, 256 132" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5"/>
                    <path class="flow-line" d="M306 112 C324 88, 336 68, 360 62" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5"/>
                    <path class="flow-line" d="M312 132 L366 132" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5"/>
                    <path class="flow-line" d="M306 152 C324 176, 336 196, 360 202" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5"/>
                    <!-- Reflection / self-correction feedback arc -->
                    <path class="flow-line-slow" d="M360 218 C312 246, 226 238, 206 184 C198 164, 218 148, 252 142" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 6" opacity="0.75"/>
                    <!-- Orchestrator pulse rings -->
                    <circle class="pulse-ring" cx="284" cy="132" r="44" stroke="currentColor" stroke-width="1.2" opacity="0.35"/>
                    <circle cx="284" cy="132" r="32" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="2"/>
                    <!-- Orchestrator central hexagon -->
                    <polygon points="284,112 301,122 301,142 284,152 267,142 267,122" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2"/>
                    <circle cx="284" cy="132" r="5" fill="currentColor"/>
                    <!-- Input node -->
                    <rect x="148" y="118" width="28" height="28" rx="8" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="162" cy="132" r="4" fill="currentColor"/>
                    <!-- Tool node 1: API / Action -->
                    <rect x="358" y="42" width="44" height="36" rx="10" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/>
                    <path d="M372 56 L366 60 L372 64 M388 56 L394 60 L388 64 M382 54 L378 66" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                    <!-- Tool node 2: Decision / Router diamond -->
                    <polygon points="384,112 404,132 384,152 364,132" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="384" cy="132" r="4.5" fill="currentColor"/>
                    <!-- Tool node 3: Guardrail / Verified Output -->
                    <rect x="358" y="186" width="44" height="36" rx="10" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/>
                    <path d="M372 204 L378 210 L390 198" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <!-- Feedback node -->
                    <circle cx="206" cy="184" r="7" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.6"/>
                    <circle cx="206" cy="184" r="2.5" fill="currentColor"/>
                </svg>
            `,

            // RAG: Document chunks -> semantic vector constellation -> grounded response crystal
            rag: `
                <svg class="graphic-svg" viewBox="0 0 420 260" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
                    <!-- Background knowledge documents & retrieved chunk -->
                    <rect x="164" y="54" width="66" height="84" rx="8" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.4" opacity="0.6"/>
                    <rect x="176" y="68" width="68" height="90" rx="9" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.8"/>
                    <line x1="188" y1="86" x2="226" y2="86" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
                    <line x1="188" y1="98" x2="232" y2="98" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
                    <!-- Highlighted retrieved semantic chunk -->
                    <rect x="184" y="108" width="52" height="22" rx="5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/>
                    <line x1="190" y1="119" x2="228" y2="119" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
                    <line x1="188" y1="142" x2="218" y2="142" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
                    <!-- Vector embedding space axes -->
                    <path d="M256 218 L398 218 M256 218 L256 42 M256 218 L316 176" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 5" opacity="0.4"/>
                    <!-- Semantic constellation edges -->
                    <path d="M276 78 L314 58 L342 94 L302 126 Z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.3" opacity="0.65"/>
                    <path d="M302 126 L342 94 L356 154 L314 184 L272 162 Z" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="1.3" opacity="0.65"/>
                    <!-- Retrieval query beams from chunk to top-k vector neighbors -->
                    <path class="flow-line" d="M236 119 C258 110, 266 86, 276 78" stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 4"/>
                    <path class="flow-line" d="M236 119 L302 126" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>
                    <path class="flow-line" d="M236 119 C254 142, 262 154, 272 162" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4"/>
                    <!-- Converging beams into grounded LLM response -->
                    <path class="flow-line-slow" d="M342 94 L382 124 M302 126 L382 124 M356 154 L382 124" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 4"/>
                    <!-- Vector nodes -->
                    <circle cx="276" cy="78" r="5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="314" cy="58" r="4" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5"/>
                    <circle cx="342" cy="94" r="6" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="302" cy="126" r="7" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="2"/>
                    <circle cx="302" cy="126" r="2.5" fill="currentColor"/>
                    <circle cx="272" cy="162" r="5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="314" cy="184" r="4.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.6"/>
                    <circle cx="356" cy="154" r="5.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8"/>
                    <!-- Grounded response crystal -->
                    <circle class="pulse-ring" cx="382" cy="124" r="26" stroke="currentColor" stroke-width="1.2" opacity="0.4"/>
                    <path d="M382 104 L388 118 L402 124 L388 130 L382 144 L376 130 L362 124 L376 118 Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
                </svg>
            `,

            // Private / Local AI Infrastructure: Shielded on-prem GPU/container rack with zero external leakage
            'private-ai': `
                <svg class="graphic-svg" viewBox="0 0 420 260" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
                    <!-- Outer air-gapped boundary arcs -->
                    <circle class="pulse-ring" cx="316" cy="134" r="96" stroke="currentColor" stroke-width="1.2" stroke-dasharray="6 8" opacity="0.4"/>
                    <circle cx="316" cy="134" r="82" stroke="currentColor" stroke-width="1.2" opacity="0.25"/>
                    <!-- Protective hexagonal shield perimeter -->
                    <path d="M316 32 L392 64 V134 C392 184 358 214 316 232 C274 214 240 184 240 134 V64 Z" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
                    <path d="M316 44 L380 71 V133 C380 176 351 202 316 218 C281 202 252 176 252 133 V71 Z" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.55"/>
                    <!-- Local GPU / Container Server Blades inside shield -->
                    <rect x="272" y="84" width="88" height="24" rx="6" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="284" cy="96" r="3" fill="currentColor"/>
                    <circle cx="294" cy="96" r="3" fill="currentColor" opacity="0.5"/>
                    <line x1="308" y1="96" x2="348" y2="96" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>

                    <rect x="272" y="116" width="88" height="24" rx="6" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="284" cy="128" r="3" fill="currentColor"/>
                    <circle cx="294" cy="128" r="3" fill="currentColor" opacity="0.5"/>
                    <line x1="308" y1="128" x2="348" y2="128" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>

                    <rect x="272" y="148" width="88" height="24" rx="6" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="284" cy="160" r="3" fill="currentColor"/>
                    <circle cx="294" cy="160" r="3" fill="currentColor" opacity="0.5"/>
                    <line x1="308" y1="160" x2="348" y2="160" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>

                    <!-- Internal encrypted interconnect bus -->
                    <path class="flow-line" d="M316 172 V198 M296 172 V186 H336 V172" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 3"/>
                    <!-- Top shield lock crest -->
                    <rect x="306" y="60" width="20" height="15" rx="3.5" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.6"/>
                    <path d="M311 60 V55 C311 52 313 50 316 50 C319 50 321 52 321 55 V60" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                    <!-- Local intranet satellite nodes (left inside boundary) -->
                    <path d="M188 112 H240 M202 158 H240" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.55"/>
                    <rect x="166" y="100" width="24" height="24" rx="6" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.5"/>
                    <rect x="180" y="146" width="24" height="24" rx="6" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.5"/>
                </svg>
            `,

            // AI Evaluation & Quality Engineering: Benchmark bars, deterministic curve, precision reticle, passing quality gates
            'eval-quality': `
                <svg class="graphic-svg" viewBox="0 0 420 260" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
                    <!-- Subtle chart grid -->
                    <g stroke="currentColor" stroke-width="1" opacity="0.22">
                        <line x1="176" y1="216" x2="404" y2="216"/>
                        <line x1="176" y1="176" x2="404" y2="176" stroke-dasharray="4 4"/>
                        <line x1="176" y1="136" x2="404" y2="136" stroke-dasharray="4 4"/>
                        <line x1="176" y1="96" x2="404" y2="96" stroke-dasharray="4 4"/>
                    </g>
                    <!-- CI Quality Gate Rail along top -->
                    <path class="flow-line" d="M214 52 H388" stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 4"/>
                    <g>
                        <circle cx="240" cy="52" r="13" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>
                        <path d="M234 52 L238.5 56.5 L247 47.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <circle cx="308" cy="52" r="13" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>
                        <path d="M302 52 L306.5 56.5 L315 47.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <circle cx="376" cy="52" r="13" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2"/>
                        <path d="M370 52 L374.5 56.5 L383 47.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                    </g>
                    <!-- Evaluation metric bars -->
                    <rect x="192" y="178" width="24" height="38" rx="5" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4"/>
                    <rect x="234" y="156" width="24" height="60" rx="5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
                    <rect x="276" y="142" width="24" height="74" rx="5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.4"/>
                    <rect x="318" y="114" width="24" height="102" rx="5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.6"/>
                    <rect x="360" y="96" width="24" height="120" rx="5" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.8"/>
                    <!-- Deterministic accuracy trendline -->
                    <path class="flow-line-slow" d="M204 174 L246 150 L288 138 L330 108 L372 92" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="204" cy="174" r="4" fill="currentColor"/>
                    <circle cx="246" cy="150" r="4" fill="currentColor"/>
                    <circle cx="288" cy="138" r="4" fill="currentColor"/>
                    <circle cx="330" cy="108" r="5" fill="currentColor"/>
                    <!-- Precision calibration reticle on peak benchmark -->
                    <circle class="pulse-ring" cx="372" cy="92" r="24" stroke="currentColor" stroke-width="1.4" opacity="0.5"/>
                    <circle cx="372" cy="92" r="14" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3"/>
                    <circle cx="372" cy="92" r="5" fill="currentColor"/>
                    <path d="M372 64 V74 M372 110 V120 M344 92 H354 M390 92 H400" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
            `,

            // Automation & Internal Tooling: Precision interlocking gears + modular workflow UI cards + circuit traces
            automation: `
                <svg class="graphic-svg" viewBox="0 0 420 260" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
                    <!-- Workflow circuit traces -->
                    <path class="flow-line" d="M168 184 H222 V146 H244" stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 4"/>
                    <path class="flow-line" d="M292 66 H328 V96" stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 4"/>
                    <path class="flow-line-slow" d="M358 124 H396 V68 H366" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.65"/>
                    <!-- Modular internal tool wireframe card (top right) -->
                    <rect x="296" y="34" width="84" height="54" rx="9" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.8"/>
                    <line x1="296" y1="50" x2="380" y2="50" stroke="currentColor" stroke-width="1.4"/>
                    <circle cx="308" cy="42" r="2.2" fill="currentColor"/>
                    <circle cx="316" cy="42" r="2.2" fill="currentColor" opacity="0.6"/>
                    <circle cx="324" cy="42" r="2.2" fill="currentColor" opacity="0.4"/>
                    <rect x="306" y="58" width="28" height="20" rx="4" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.3"/>
                    <line x1="342" y1="63" x2="370" y2="63" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    <line x1="342" y1="72" x2="362" y2="72" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
                    <!-- Secondary workflow card (mid left) -->
                    <rect x="158" y="156" width="58" height="54" rx="9" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.6"/>
                    <line x1="168" y1="172" x2="204" y2="172" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    <line x1="168" y1="184" x2="196" y2="184" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
                    <rect x="168" y="193" width="22" height="8" rx="4" fill="currentColor" fill-opacity="0.26"/>
                    <!-- Secondary interlocking gear -->
                    <g class="gear-ccw" style="transform-origin: 268px 116px;">
                        <circle cx="268" cy="116" r="26" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/>
                        <circle cx="268" cy="116" r="10" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/>
                        <path d="M268 82 V90 M268 142 V150 M234 116 H242 M294 116 H302 M244 92 L250 98 M286 134 L292 140 M292 92 L286 98 M250 134 L244 140" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
                    </g>
                    <!-- Primary precision gear -->
                    <g class="gear-cw" style="transform-origin: 344px 176px;">
                        <circle cx="344" cy="176" r="42" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.2"/>
                        <circle cx="344" cy="176" r="26" stroke="currentColor" stroke-width="1.4" stroke-dasharray="6 4"/>
                        <circle cx="344" cy="176" r="13" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="2"/>
                        <path d="M344 124 V134 M344 218 V228 M292 176 H302 M386 176 H396 M307 139 L314 146 M374 206 L381 213 M381 139 L374 146 M314 206 L307 213" stroke="currentColor" stroke-width="6.5" stroke-linecap="round"/>
                    </g>
                </svg>
            `,

            // Mentoring & Engineering Enablement: Radiating knowledge beacon + ascending team mastery constellation
            mentoring: `
                <svg class="graphic-svg" viewBox="0 0 420 260" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
                    <!-- Concentric knowledge-ripple rings from mentor beacon -->
                    <circle class="pulse-ring" cx="248" cy="164" r="78" stroke="currentColor" stroke-width="1.2" stroke-dasharray="5 7" opacity="0.35"/>
                    <circle cx="248" cy="164" r="52" stroke="currentColor" stroke-width="1.3" opacity="0.4"/>
                    <circle cx="248" cy="164" r="28" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/>
                    <!-- Ascending mastery trajectory -->
                    <path class="flow-line-slow" d="M174 212 C210 198, 226 180, 248 164 C276 142, 304 114, 376 62" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="6 4"/>
                    <!-- Team collaboration network edges -->
                    <path d="M248 164 L298 188 L352 160 L330 100 L248 164 M298 188 L330 100 M330 100 L376 62 M352 160 L388 118 L376 62" stroke="currentColor" stroke-width="1.5" opacity="0.65"/>
                    <!-- Mentor hub node -->
                    <circle cx="248" cy="164" r="11" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="2.2"/>
                    <circle cx="248" cy="164" r="4" fill="currentColor"/>
                    <!-- Connected developer / team nodes -->
                    <circle cx="298" cy="188" r="8" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="298" cy="188" r="3" fill="currentColor"/>
                    <circle cx="352" cy="160" r="9" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="352" cy="160" r="3" fill="currentColor"/>
                    <circle cx="330" cy="100" r="9.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="330" cy="100" r="3.5" fill="currentColor"/>
                    <circle cx="388" cy="118" r="7" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.6"/>
                    <circle cx="198" cy="198" r="6" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>
                    <!-- Mastery peak spark -->
                    <circle class="pulse-ring" cx="376" cy="62" r="22" stroke="currentColor" stroke-width="1.3" opacity="0.45"/>
                    <path d="M376 44 L381 57 L394 62 L381 67 L376 80 L371 67 L358 62 L371 57 Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
                </svg>
            `,
        };

        return graphics[graphicKey] || graphics.agentic;
    }

    /**
     * @description Renders the full-width services grid with bespoke background graphics.
     * @param {Array} services - An array of service objects.
     */
    render(services) {
        this.#teardownSpotlightInteractions();

        const animation = this.getAttribute('animation') || 'fade-up';
        const delayStep = parseInt(this.getAttribute('delay-step'), 10) || 100;

        const servicesHTML = services
            .map((service, index) => this.createServiceItemHTML(service, animation, index * delayStep, index))
            .join('');

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" integrity="sha384-XGjxtQfXaH2tnPFa9x+ruJTuLE3Aa6LhHSWRr1XeTyhezb4abCG4ccI5AkVDxqC+" crossorigin="anonymous">
            <link rel="stylesheet" href="/assets/css/style.css">
            <style>
                @property --service-spot-inner {
                    syntax: "<length-percentage>";
                    inherits: true;
                    initial-value: 0px;
                }
                @property --service-spot-outer {
                    syntax: "<length-percentage>";
                    inherits: true;
                    initial-value: 0px;
                }

                :host {
                    display: block;
                    width: 100%;
                    container-type: inline-size;
                    --_primary-color: var(--bs-primary, #1a73e8);
                    --_card-bg: var(--service-card-bg, #ffffff);
                    --_card-border: var(--service-card-border, rgba(32, 33, 36, 0.1));
                    --_text-heading: var(--service-heading-color, #202124);
                    --_text-body: var(--service-body-color, #4a4f55);
                }

                :host([hidden]) {
                    display: none;
                }

                .services-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 1.5rem;
                    width: 100%;
                }

                @container (min-width: 44rem) {
                    .services-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @container (min-width: 72rem) {
                    .services-grid {
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                    }
                }

                .service-card {
                    --_accent: var(--card-accent, var(--_primary-color));
                    --_accent-rgb: var(--card-accent-rgb, 26, 115, 232);
                    --mouse-x: 82%;
                    --mouse-y: 52%;
                    --service-spot-inner: 0px;
                    --service-spot-outer: 0px;

                    position: relative;
                    isolation: isolate;
                    overflow: hidden;
                    min-height: 260px;
                    padding: 1.85rem 2rem;
                    border-radius: 1rem;
                    border: 1px solid var(--_card-border);
                    background:
                        radial-gradient(
                            circle at 92% 92%,
                            rgba(var(--_accent-rgb), 0.11) 0%,
                            rgba(var(--_accent-rgb), 0.04) 40%,
                            transparent 74%
                        ),
                        var(--_card-bg);
                    box-shadow: 0 2px 10px rgba(32, 33, 36, 0.05);
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    transition:
                        box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                        border-color 0.25s ease;
                }

                /* Top signature accent bar */
                .service-card::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 3.5px;
                    background: linear-gradient(
                        90deg,
                        var(--_accent) 0%,
                        rgba(var(--_accent-rgb), 0.35) 55%,
                        transparent 100%
                    );
                    opacity: 0.78;
                    transition: opacity 0.25s ease;
                    z-index: 3;
                    pointer-events: none;
                }

                .service-card:hover {
                    --service-spot-inner: 95px;
                    --service-spot-outer: 245px;
                    border-color: rgba(var(--_accent-rgb), 0.42);
                    box-shadow:
                        0 20px 40px -14px rgba(var(--_accent-rgb), 0.24),
                        0 6px 16px rgba(32, 33, 36, 0.06);
                }

                .service-card:hover::before {
                    opacity: 1;
                    background: linear-gradient(
                        90deg,
                        var(--_accent) 0%,
                        rgba(var(--_accent-rgb), 0.65) 100%
                    );
                }

                /* Background thematic SVG layers */
                .card-graphic-layer {
                    position: absolute;
                    inset: 0;
                    z-index: 0;
                    pointer-events: none;
                    color: var(--_accent);
                }

                .graphic-svg {
                    width: 100%;
                    height: 100%;
                    display: block;
                }

                /* Always-visible ambient graphic faded softly behind text on the left */
                .card-graphic-base {
                    opacity: 0.24;
                    -webkit-mask-image: linear-gradient(
                        108deg,
                        rgba(0, 0, 0, 0.05) 0%,
                        rgba(0, 0, 0, 0.16) 36%,
                        rgba(0, 0, 0, 0.85) 74%,
                        rgba(0, 0, 0, 1) 100%
                    );
                    mask-image: linear-gradient(
                        108deg,
                        rgba(0, 0, 0, 0.05) 0%,
                        rgba(0, 0, 0, 0.16) 36%,
                        rgba(0, 0, 0, 0.85) 74%,
                        rgba(0, 0, 0, 1) 100%
                    );
                    transition: opacity 0.3s ease;
                }

                .service-card:hover .card-graphic-base {
                    opacity: 0.34;
                }

                /* Interactive pointer-following luminous reveal layer */
                .card-graphic-spotlight {
                    opacity: 0.85;
                    -webkit-mask-image: radial-gradient(
                        circle at var(--mouse-x, 82%) var(--mouse-y, 52%),
                        black var(--service-spot-inner, 0px),
                        transparent var(--service-spot-outer, 0px)
                    );
                    mask-image: radial-gradient(
                        circle at var(--mouse-x, 82%) var(--mouse-y, 52%),
                        black var(--service-spot-inner, 0px),
                        transparent var(--service-spot-outer, 0px)
                    );
                    -webkit-mask-repeat: no-repeat;
                    mask-repeat: no-repeat;
                    transition:
                        --service-spot-inner 0.24s ease-out,
                        --service-spot-outer 0.28s ease-out;
                }

                /* Subtle readability scrim on the text side so contrast stays WCAG AA/AAA */
                .card-content {
                    position: relative;
                    z-index: 2;
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                }

                .card-header-row {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 1rem;
                    margin-bottom: 1.15rem;
                }

                .service-icon {
                    width: 3.35rem;
                    height: 3.35rem;
                    border-radius: 0.9rem;
                    background: rgba(var(--_accent-rgb), 0.1);
                    border: 1px solid rgba(var(--_accent-rgb), 0.24);
                    color: var(--_accent);
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                    backdrop-filter: blur(4px);
                    -webkit-backdrop-filter: blur(4px);
                    transition:
                        background-color 0.25s ease,
                        border-color 0.25s ease,
                        color 0.25s ease,
                        box-shadow 0.25s ease;
                }

                .service-icon i {
                    font-size: 1.45rem;
                    line-height: 1;
                }

                .service-card:hover .service-icon {
                    background: var(--_accent);
                    border-color: var(--_accent);
                    color: #ffffff;
                    box-shadow: 0 8px 18px -4px rgba(var(--_accent-rgb), 0.48);
                }

                .service-index {
                    font-family: 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
                    font-size: 0.78rem;
                    font-weight: 600;
                    letter-spacing: 0.08em;
                    padding: 0.25rem 0.65rem;
                    border-radius: 999px;
                    color: var(--_accent);
                    background: rgba(255, 255, 255, 0.85);
                    border: 1px solid rgba(var(--_accent-rgb), 0.24);
                    backdrop-filter: blur(6px);
                    -webkit-backdrop-filter: blur(6px);
                }

                .service-title {
                    color: var(--_text-heading);
                    font-size: clamp(1.15rem, 1.05rem + 0.35vw, 1.32rem);
                    font-weight: 700;
                    letter-spacing: -0.015em;
                    margin: 0 0 0.75rem 0;
                    max-width: 24ch;
                    transition: color 0.2s ease;
                }

                .service-card:hover .service-title,
                .service-card:hover .service-title-link {
                    color: var(--_accent);
                }

                .service-title-link {
                    color: inherit;
                    text-decoration: none;
                }

                .service-title-link:focus-visible {
                    outline: 2px solid var(--_accent);
                    outline-offset: 3px;
                    border-radius: 4px;
                }

                .service-description {
                    color: var(--_text-body);
                    font-size: 0.925rem;
                    line-height: 1.65;
                    margin: 0;
                    max-width: 44ch;
                    /* Gentle text halo keeps copy crisp even when spotlight passes near text */
                    text-shadow: 0 0 14px rgba(255, 255, 255, 0.92);
                }

                /* Touch / non-hover devices keep richer ambient graphic by default */
                @media (hover: none) {
                    .card-graphic-base {
                        opacity: 0.3;
                    }
                    .card-graphic-spotlight {
                        display: none;
                    }
                }

                /* Motion opt-in: compositor lift + calm ambient graphic animations */
                @media (prefers-reduced-motion: no-preference) {
                    .service-card {
                        transition:
                            transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
                            box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1),
                            border-color 0.25s ease;
                    }

                    .service-card:hover {
                        transform: translateY(-6px);
                    }

                    .service-card:hover .flow-line {
                        animation: dash-flow 2.8s linear infinite;
                    }

                    .service-card:hover .flow-line-slow {
                        animation: dash-flow 4.4s linear infinite;
                    }

                    .service-card:hover .pulse-ring {
                        animation: soft-pulse 3.2s ease-in-out infinite;
                    }

                    .service-card:hover .gear-cw {
                        animation: spin-cw 14s linear infinite;
                    }

                    .service-card:hover .gear-ccw {
                        animation: spin-ccw 10s linear infinite;
                    }
                }

                @keyframes dash-flow {
                    from { stroke-dashoffset: 0; }
                    to { stroke-dashoffset: -44; }
                }

                @keyframes soft-pulse {
                    0%, 100% { opacity: 0.32; }
                    50% { opacity: 0.72; }
                }

                @keyframes spin-cw {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @keyframes spin-ccw {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(-360deg); }
                }

                @media (prefers-reduced-motion: reduce) {
                    .card-graphic-spotlight {
                        transition: none !important;
                    }
                }
            </style>
            <div class="services-grid">
                ${servicesHTML}
            </div>
        `;

        this.#attachSpotlightInteractions();
    }

    /**
     * @description Attaches pointer-following spotlight tracking with cached ResizeObserver bounds.
     */
    #attachSpotlightInteractions() {
        this.#teardownSpotlightInteractions();

        const cards = Array.from(this.shadowRoot.querySelectorAll('.service-card'));
        if (!cards.length) return;

        const updateCardRect = (card) => {
            this.#cardRects.set(card, card.getBoundingClientRect());
        };

        if (typeof ResizeObserver !== 'undefined') {
            this.#resizeObserver = new ResizeObserver((entries) => {
                for (const entry of entries) {
                    updateCardRect(entry.target);
                }
            });
            for (const card of cards) {
                this.#resizeObserver.observe(card);
                updateCardRect(card);
            }
        }

        this.#boundScrollHandler = () => {
            this.#cardRects = new WeakMap();
        };
        window.addEventListener('scroll', this.#boundScrollHandler, { passive: true });

        for (const card of cards) {
            const onPointerEnter = () => {
                updateCardRect(card);
            };

            const onPointerMove = (event) => {
                if (event.pointerType === 'touch') return;
                let rect = this.#cardRects.get(card);
                if (!rect) {
                    rect = card.getBoundingClientRect();
                    this.#cardRects.set(card, rect);
                }
                if (!rect.width || !rect.height) return;

                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;

                card.style.setProperty('--mouse-x', `${x.toFixed(2)}%`);
                card.style.setProperty('--mouse-y', `${y.toFixed(2)}%`);
            };

            card.addEventListener('pointerenter', onPointerEnter);
            card.addEventListener('pointermove', onPointerMove);
            this.#boundHandlers.push({ card, onPointerEnter, onPointerMove });
        }
    }

    /**
     * @description Cleans up ResizeObserver and pointer listeners to prevent leaks.
     */
    #teardownSpotlightInteractions() {
        if (this.#resizeObserver) {
            this.#resizeObserver.disconnect();
            this.#resizeObserver = null;
        }
        if (this.#boundScrollHandler) {
            window.removeEventListener('scroll', this.#boundScrollHandler);
            this.#boundScrollHandler = null;
        }
        for (const { card, onPointerEnter, onPointerMove } of this.#boundHandlers) {
            card.removeEventListener('pointerenter', onPointerEnter);
            card.removeEventListener('pointermove', onPointerMove);
        }
        this.#boundHandlers = [];
    }

    /**
     * @description Creates the HTML for a single full-width graphic service card.
     * @param {object} service - The service object.
     * @param {string} animation - The AOS animation type.
     * @param {number} delay - The animation delay.
     * @param {number} index - Zero-based item index.
     * @returns {string} The HTML string for the service card.
     */
    createServiceItemHTML(service, animation, delay, index = 0) {
        const icon = this.#escapeHTML(service.icon || 'bi bi-grid');
        const title = this.#escapeHTML(service.title || '');
        const description = this.#escapeHTML(service.description || '');
        const rawLink = typeof service.link === 'string' ? service.link.trim() : '';
        const safeAnimation = this.#escapeHTML(animation);

        const graphicKey = this.#resolveGraphicKey(service);
        const theme = ServicesSection.#THEMES[graphicKey] || ServicesSection.#THEMES.default;
        const graphicSVG = this.#getGraphicSVG(graphicKey);
        const indexLabel = String(index + 1).padStart(2, '0');

        const titleContent = rawLink
            ? `<a href="${this.#escapeHTML(rawLink)}" class="service-title-link">${title}</a>`
            : title;

        return `
            <article
                class="service-card"
                part="card"
                data-graphic="${graphicKey}"
                data-aos="${safeAnimation}"
                data-aos-delay="${delay}"
                style="--card-accent: ${theme.accent}; --card-accent-rgb: ${theme.accentRgb};"
            >
                <div class="card-graphic-layer card-graphic-base" aria-hidden="true">
                    ${graphicSVG}
                </div>
                <div class="card-graphic-layer card-graphic-spotlight" aria-hidden="true">
                    ${graphicSVG}
                </div>
                <div class="card-content">
                    <div class="card-header-row">
                        <div class="service-icon">
                            <i class="${icon}" aria-hidden="true"></i>
                        </div>
                        <span class="service-index" aria-hidden="true">${indexLabel}</span>
                    </div>
                    <h3 class="service-title">${titleContent}</h3>
                    <p class="service-description">${description}</p>
                </div>
            </article>
        `;
    }
}

export default ServicesSection;
