class FramesComponent extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.data = null;
        this.currentCategory = null;
        this.currentCharacter = null;
        this.currentQuoteIndex = 0;
        this.currentPrivacy = 'public';
        this.timer = null;
    }

    async connectedCallback() {
        await this.loadData();
        if (this.data) {
            this.render();
            this.startTimer();
        }
    }

    disconnectedCallback() {
        this.stopTimer();
    }

    async loadData() {
        try {
            const response = await fetch('frames.json');
            this.data = await response.json();
            this.currentCategory = Object.keys(this.data.categories)[0];
            this.currentCharacter = Object.keys(this.data.categories[this.currentCategory].characters)[0];
            this.currentPrivacy = Object.keys(this.data.categories[this.currentCategory].privacy)[0];
        } catch (error) {
            console.error('Error loading frames.json:', error);
        }
    }

    get characters() {
        return this.data ? Object.keys(this.data.categories[this.currentCategory].characters) : [];
    }

    get quotes() {
        return this.data ? this.data.categories[this.currentCategory].characters[this.currentCharacter].quotes : [];
    }

    get currentCharacterData() {
        return this.data ? this.data.categories[this.currentCategory].characters[this.currentCharacter] : {};
    }

    render() {
        const categories = Object.keys(this.data.categories);
        const quote = this.quotes[this.currentQuoteIndex];

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" integrity="sha384-XGjxtQfXaH2tnPFa9x+ruJTuLE3Aa6LhHSWRr1XeTyhezb4abCG4ccI5AkVDxqC+" crossorigin="anonymous">
            <link rel="stylesheet" href="/assets/css/style.css">
            <style>
                :host {
                    display: block;
                    --_primary: var(--bs-primary, #1a73e8);
                    --_primary-dark: #174ea6;
                    --_surface: #ffffff;
                    --_surface-alt: #f8f9fa;
                    --_text-heading: #202124;
                    --_text-body: #5f6368;
                }
                .frames-card {
                    max-width: 760px;
                    margin: 0 auto;
                    background: var(--_surface);
                    color: var(--_text-body);
                    border: 1px solid rgba(32, 33, 36, 0.08);
                    border-radius: 1rem;
                    box-shadow: 0 4px 20px -6px rgba(32, 33, 36, 0.08);
                }
                .form-select {
                    background-color: var(--_surface-alt);
                    color: var(--_text-heading);
                    border-color: #dadce0;
                    border-radius: 0.65rem;
                }
                .character-image {
                    width: 112px;
                    height: 112px;
                    border-radius: 50%;
                    object-fit: cover;
                    border: 3px solid var(--_primary);
                    padding: 3px;
                    background-color: var(--_surface);
                }
                .quote-container {
                    opacity: 1;
                    transition: opacity 0.45s ease-in-out;
                }
                .quote-container.fade-out {
                    opacity: 0;
                }
                .speech-bubble {
                    position: relative;
                    background: #e8f0fe;
                    color: var(--_text-heading);
                    border: 1px solid rgba(26, 115, 232, 0.22);
                    border-radius: 1rem;
                    padding: 1.5rem 1.75rem;
                    font-family: Georgia, 'Times New Roman', serif;
                    font-size: 1.15rem;
                    line-height: 1.65;
                }
                .speech-bubble:after {
                    content: '';
                    position: absolute;
                    bottom: -14px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 0;
                    height: 0;
                    border-left: 12px solid transparent;
                    border-right: 12px solid transparent;
                    border-top: 14px solid #e8f0fe;
                }
                .btn-control {
                    background: #ffffff;
                    border: 1px solid rgba(26, 115, 232, 0.35);
                    color: var(--_primary);
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    transition: background-color 0.2s ease, color 0.2s ease;
                }
                .btn-control:hover {
                    background: var(--_primary);
                    border-color: var(--_primary);
                    color: #ffffff;
                }
                .progress {
                    background-color: #e8f0fe;
                    border-radius: 999px;
                }
                .progress-bar {
                    background-color: var(--_primary);
                }
                .character-name {
                    color: var(--_text-heading);
                    font-weight: 600;
                }
            </style>
            <div class="container">
                <div class="frames-card p-4 p-md-5">
                    <div class="row g-3 mb-4">
                        <div class="col-md-6">
                            <select id="category-select" class="form-select" aria-label="Category">
                                ${categories.map(cat => `<option value="${cat}" ${this.currentCategory === cat ? 'selected' : ''}>${cat}</option>`).join('')}
                            </select>
                        </div>
                        <div class="col-md-6">
                            <select id="character-select" class="form-select" aria-label="Character">
                                ${this.characters.map(char => `<option value="${char}" ${this.currentCharacter === char ? 'selected' : ''}>${char}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    <div class="card-body text-center quote-container">
                        <div class="speech-bubble mb-4">
                            <p class="mb-0">${quote}</p>
                        </div>
                        <img src="${this.currentCharacterData.image}" alt="${this.currentCharacter}" class="character-image mt-3">
                        <h4 class="character-name mt-3 mb-1">${this.currentCharacter}</h4>
                        <p class="text-muted small mb-0"><cite>${this.currentCategory}</cite></p>
                    </div>
                    <div class="card-footer bg-transparent border-0 d-flex justify-content-center align-items-center pt-4">
                        <button type="button" id="prev-btn" class="btn-control mx-2" aria-label="Previous quote"><i class="bi bi-arrow-left" aria-hidden="true"></i></button>
                        <div class="progress mx-3" style="width: 50%; height: 6px;">
                            <div id="timer-bar" class="progress-bar" role="progressbar" style="width: 0%;"></div>
                        </div>
                        <button type="button" id="next-btn" class="btn-control mx-2" aria-label="Next quote"><i class="bi bi-arrow-right" aria-hidden="true"></i></button>
                    </div>
                    <div class="text-muted small text-end mt-2">${this.currentPrivacy}</div>
                </div>
            </div>
        `;
        this.addEventListeners();
    }

    addEventListeners() {
        this.shadowRoot.getElementById('category-select').addEventListener('change', (e) => {
            this.currentCategory = e.target.value;
            this.currentCharacter = Object.keys(this.data.categories[this.currentCategory].characters)[0];
            this.currentQuoteIndex = 0;
            this.render();
            this.resetTimer();
        });

        this.shadowRoot.getElementById('character-select').addEventListener('change', (e) => {
            this.currentCharacter = e.target.value;
            this.currentQuoteIndex = 0;
            this.render();
            this.resetTimer();
        });

        this.shadowRoot.getElementById('prev-btn').addEventListener('click', () => this.showPrev());
        this.shadowRoot.getElementById('next-btn').addEventListener('click', () => this.showNext());
    }

    changeQuote(next = true) {
        const quoteContainer = this.shadowRoot.querySelector('.quote-container');
        if (!quoteContainer) return;
        quoteContainer.classList.add('fade-out');

        setTimeout(() => {
            if (next) {
                this.currentQuoteIndex = (this.currentQuoteIndex + 1) % this.quotes.length;
            } else {
                this.currentQuoteIndex = (this.currentQuoteIndex - 1 + this.quotes.length) % this.quotes.length;
            }
            this.render();
            this.resetTimer();
        }, 500);
    }

    showNext() {
        this.changeQuote(true);
    }

    showPrev() {
        this.changeQuote(false);
    }

    startTimer() {
        this.stopTimer();
        const timerBar = this.shadowRoot.getElementById('timer-bar');
        let width = 0;
        this.timer = setInterval(() => {
            if (width >= 100) {
                this.showNext();
            } else {
                width++;
                if (timerBar) timerBar.style.width = width + '%';
            }
        }, 100);
    }

    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
        }
    }

    resetTimer() {
        this.startTimer();
    }
}

if (!customElements.get('frames-component')) {
    customElements.define('frames-component', FramesComponent);
}
