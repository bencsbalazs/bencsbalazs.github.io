class SlideshowComponent extends HTMLElement {
  constructor() {
    super();
    this.images = [];
    this.swiper = null;
    this.adjustHeight = this.adjustHeight.bind(this);
  }

  async connectedCallback() {
    await this.loadImages();
    this.render();
    this.initSlider();
    setTimeout(this.adjustHeight, 100);
    window.addEventListener('resize', this.adjustHeight);
  }

  disconnectedCallback() {
    window.removeEventListener('resize', this.adjustHeight);
  }

  adjustHeight() {
    const navbar = document.querySelector('frame-component[type="header"]');
    const navbarHeight = navbar ? navbar.offsetHeight : 64;
    const swiperEl = this.querySelector('.swiper');
    if (swiperEl) {
      swiperEl.style.height = `clamp(360px, calc(100vh - ${navbarHeight + 120}px), 680px)`;
    }
  }

  async loadImages() {
    this.images = [];
    for (let i = 1; i <= 15; i++) {
      this.images.push(`./${i}.webp`);
    }

    // Fisher-Yates shuffle
    for (let i = this.images.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.images[i], this.images[j]] = [this.images[j], this.images[i]];
    }

    this.slides = this.images
      .map(
        (src, index) => `
          <div class="swiper-slide">
            <img src="${src}" alt="Smiling face ${index + 1}" loading="lazy" />
          </div>
        `
      )
      .join('');
  }

  render() {
    this.innerHTML = `
      <style>
        slideshow-component {
          display: block;
          width: 100%;
          --swiper-theme-color: #1a73e8;
        }
        slideshow-component .swiper {
          width: 100%;
          height: 62vh;
          border-radius: 0.75rem;
          background: #f8f9fa;
        }
        slideshow-component .swiper-slide {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 1rem;
        }
        slideshow-component .swiper-slide img {
          display: block;
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          border-radius: 0.75rem;
        }
      </style>
      <div class="swiper">
        <div class="swiper-wrapper">
          ${this.slides}
        </div>
        <div class="swiper-pagination"></div>
        <div class="swiper-button-prev"></div>
        <div class="swiper-button-next"></div>
        <div class="swiper-scrollbar"></div>
      </div>
    `;
  }

  initSlider() {
    const swiperEl = this.querySelector('.swiper');
    if (swiperEl) {
      this.swiper = new Swiper(swiperEl, {
        direction: 'horizontal',
        loop: true,
        autoplay: {
          delay: 3000,
          disableOnInteraction: false,
        },
        pagination: {
          el: this.querySelector('.swiper-pagination'),
        },
        navigation: {
          nextEl: this.querySelector('.swiper-button-next'),
          prevEl: this.querySelector('.swiper-button-prev'),
        },
        scrollbar: {
          el: this.querySelector('.swiper-scrollbar'),
        },
      });
    }
  }
}

if (!customElements.get('slideshow-component')) {
  customElements.define('slideshow-component', SlideshowComponent);
}
