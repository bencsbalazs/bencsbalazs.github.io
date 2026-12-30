/**
 * @class FeedbacksSection
 * @description A web component that displays human-friendly testimonial cards from a JSON source,
 * styled via the compiled site SCSS stylesheet.
 *
 * @property {string} src - The URL to the JSON file containing the feedbacks data.
 */
class FeedbacksSection extends HTMLElement {
    #loadedSrc = null;
    #feedbacks = null;

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    async connectedCallback() {
        const src = this.getAttribute('src');
        if (this.#feedbacks && this.#loadedSrc === src) {
            return;
        }
        try {
            const feedbacks = await this.fetchFeedbacks();
            this.#loadedSrc = src;
            this.#feedbacks = feedbacks;
            this.render(feedbacks);
        } catch (error) {
            console.error('Failed to render feedbacks section:', error);
            this.shadowRoot.innerHTML = `
                <link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css">
                <p class="text-danger text-center">Failed to load feedbacks. Please try again later.</p>
            `;
        }
    }

    /**
     * @description Fetches the feedbacks data from the JSON source.
     * @returns {Promise<Array>} A promise that resolves to an array of feedback objects.
     */
    async fetchFeedbacks() {
        const src = this.getAttribute('src');
        if (!src) {
            throw new Error('The "src" attribute is required.');
        }

        const response = await fetch(src);
        if (!response.ok) {
            throw new Error(`Failed to fetch feedbacks: ${response.statusText}`);
        }
        return response.json();
    }

    /**
     * @description Extracts 1–2 uppercase initials from an author name/role for the avatar badge.
     * @param {string} name - Author name or role.
     * @returns {string} Initials string.
     */
    #getInitials(name = '') {
        const parts = String(name).trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return '?';
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }

    /**
     * @description Renders the feedbacks section using the compiled site SCSS styles.
     * @param {Array} feedbacks - An array of feedback objects.
     */
    render(feedbacks) {
        const feedbacksHTML = feedbacks.map(feedback => this.createFeedbackItemHTML(feedback)).join('');

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" integrity="sha384-XGjxtQfXaH2tnPFa9x+ruJTuLE3Aa6LhHSWRr1XeTyhezb4abCG4ccI5AkVDxqC+" crossorigin="anonymous">
            <link rel="stylesheet" href="/assets/css/style.css">
            <style>
                :host {
                    display: block;
                }
                :host([hidden]) {
                    display: none;
                }
            </style>
            <div class="feedbacks-grid">
                ${feedbacksHTML}
            </div>
        `;
    }

    /**
     * @description Creates the HTML for a single testimonial card without altering the text content.
     * @param {object} feedback - The feedback object.
     * @returns {string} The HTML string for the feedback card.
     */
    createFeedbackItemHTML(feedback) {
        const { text, name, company } = feedback;
        const plainLength = String(text || '').replace(/<[^>]+>/g, '').length;
        const isFeatured = plainLength > 450;
        const cardClass = isFeatured ? 'feedback-card feedback-card--featured' : 'feedback-card';
        const initials = this.#getInitials(name);

        return `
            <figure class="${cardClass}" part="card">
                <div class="feedback-body">
                    <span class="feedback-quote-mark" aria-hidden="true">&ldquo;</span>
                    <blockquote class="feedback-blockquote">
                        <p class="feedback-quote">${text}</p>
                    </blockquote>
                </div>
                <figcaption class="feedback-author">
                    <span class="feedback-avatar" aria-hidden="true">${initials}</span>
                    <div class="feedback-author-meta">
                        <span class="feedback-author-name">${name}</span>
                        <cite class="feedback-author-company">${company}</cite>
                    </div>
                    <i class="bi bi-chat-quote-fill feedback-author-badge" aria-hidden="true"></i>
                </figcaption>
            </figure>
        `;
    }
}

export default FeedbacksSection;
