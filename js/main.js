/* ==========================================================================
   SHRI PRECAST INDUSTRIES — Interactive Client Scripts (js/main.js)
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUM = '917299930079';
  const basePath = document.body.dataset.basePath || '';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 0. Opt-in Motion Class & Progressive Dialog Light Dismiss ---------- */
  if (!prefersReducedMotion.matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-motion-ready');
  }

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutsideDialog = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutsideDialog(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutsideDialog(e, dialog)) {
          dialog.close();
        }
      });
    });
  }

  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });
  });

  /* ---------- 1. Sticky Header ---------- */
  const header = document.getElementById('site-header');
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  /* ---------- 2. Mega-Menu & Mobile Slide-Out Drawer ---------- */
  const megaItem = document.querySelector('.has-mega');
  const megaTrigger = document.getElementById('products-mega-trigger');
  if (megaItem && megaTrigger) {
    const setMega = (open) => {
      megaItem.classList.toggle('is-open', open);
      megaTrigger.setAttribute('aria-expanded', String(open));
    };
    megaTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      setMega(!megaItem.classList.contains('is-open'));
    });
    document.addEventListener('click', (e) => {
      if (!megaItem.contains(e.target)) setMega(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMega(false);
    });
  }

  const mobileMenuBtn = document.getElementById('mobile-menu-open');
  const mobileCloseBtn = document.getElementById('mobile-menu-close');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileBackdrop = document.getElementById('mobile-drawer-backdrop');
  const mobileAccordionBtn = document.getElementById('mobile-products-toggle');
  const mobileProductsSub = document.getElementById('mobile-products-sub');

  const toggleDrawer = (open) => {
    if (!mobileDrawer || !mobileBackdrop) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileBackdrop.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', String(open));
    if (open && mobileCloseBtn) {
      mobileCloseBtn.focus();
    } else if (!open && mobileMenuBtn) {
      mobileMenuBtn.focus();
    }
  };

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => toggleDrawer(true));
  if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', () => toggleDrawer(false));
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', () => toggleDrawer(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      toggleDrawer(false);
    }
  });

  if (mobileAccordionBtn && mobileProductsSub) {
    mobileAccordionBtn.addEventListener('click', () => {
      const open = !mobileProductsSub.classList.contains('is-open');
      mobileProductsSub.classList.toggle('is-open', open);
      mobileAccordionBtn.setAttribute('aria-expanded', String(open));
    });
  }

  /* ---------- 3. Hero Slider (2-Slide + Pause/Play + Thumbnail) ---------- */
  const heroSection = document.getElementById('hero-slider');
  if (heroSection) {
    const slides = Array.from(heroSection.querySelectorAll('.hero-slide'));
    const dots = Array.from(heroSection.querySelectorAll('.hero-dot'));
    const prevBtn = document.getElementById('hero-prev');
    const nextBtn = document.getElementById('hero-next');
    const pauseBtn = document.getElementById('hero-pause');
    const previewBtns = Array.from(heroSection.querySelectorAll('.hero-preview-thumb'));

    let current = 0;
    let isPaused = prefersReducedMotion.matches;
    let timerId = null;

    const showSlide = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === current);
        dot.setAttribute('aria-current', i === current ? 'true' : 'false');
      });
    };

    const syncPauseLabel = () => {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-label', isPaused ? 'Play slideshow' : 'Pause slideshow');
      pauseBtn.title = isPaused ? 'Play slideshow' : 'Pause slideshow';
      pauseBtn.innerHTML = isPaused
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
    };

    const stopTimer = () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    };

    const startTimer = () => {
      stopTimer();
      if (!isPaused && slides.length > 1) {
        timerId = setInterval(() => showSlide(current + 1), 6000);
      }
    };

    if (prevBtn) prevBtn.addEventListener('click', () => { showSlide(current - 1); startTimer(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { showSlide(current + 1); startTimer(); });
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => { showSlide(idx); startTimer(); });
    });
    previewBtns.forEach((btn) => {
      btn.addEventListener('click', () => { showSlide(current + 1); startTimer(); });
    });
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        isPaused = !isPaused;
        syncPauseLabel();
        if (isPaused) stopTimer();
        else startTimer();
      });
    }

    heroSection.addEventListener('mouseenter', stopTimer);
    heroSection.addEventListener('mouseleave', startTimer);

    showSlide(0);
    syncPauseLabel();
    startTimer();
  }

  /* ---------- 4. Products Horizontal Carousel ---------- */
  const carouselTrack = document.getElementById('products-carousel-track');
  const carouselPrev = document.getElementById('carousel-prev');
  const carouselNext = document.getElementById('carousel-next');
  if (carouselTrack) {
    const getStep = () => {
      const card = carouselTrack.querySelector('.carousel-card');
      return card ? card.getBoundingClientRect().width + 24 : 360;
    };
    if (carouselPrev) {
      carouselPrev.addEventListener('click', () => {
        carouselTrack.scrollBy({ left: -getStep(), behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' });
      });
    }
    if (carouselNext) {
      carouselNext.addEventListener('click', () => {
        carouselTrack.scrollBy({ left: getStep(), behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' });
      });
    }
  }

  /* ---------- 5. Testimonials Slider ---------- */
  const testimonialWrap = document.getElementById('testimonial-slider');
  if (testimonialWrap) {
    const tSlides = Array.from(testimonialWrap.querySelectorAll('.testimonial-slide'));
    const tDots = Array.from(testimonialWrap.querySelectorAll('.testimonial-dot'));
    const tPrev = document.getElementById('testimonial-prev');
    const tNext = document.getElementById('testimonial-next');
    let tIdx = 0;

    const showTestimonial = (idx) => {
      tIdx = (idx + tSlides.length) % tSlides.length;
      tSlides.forEach((s, i) => s.classList.toggle('is-active', i === tIdx));
      tDots.forEach((d, i) => d.classList.toggle('is-active', i === tIdx));
    };

    if (tPrev) tPrev.addEventListener('click', () => showTestimonial(tIdx - 1));
    if (tNext) tNext.addEventListener('click', () => showTestimonial(tIdx + 1));
    tDots.forEach((dot, i) => dot.addEventListener('click', () => showTestimonial(i)));
    showTestimonial(0);
  }

  /* ---------- 6. Customer Marquee Pause/Play ---------- */
  const marqueeTrack = document.getElementById('clients-marquee-track');
  const marqueeToggle = document.getElementById('marquee-toggle');
  if (marqueeTrack && marqueeToggle) {
    let paused = false;
    marqueeToggle.addEventListener('click', () => {
      paused = !paused;
      marqueeTrack.classList.toggle('is-paused', paused);
      marqueeToggle.textContent = paused ? 'Play logos' : 'Pause logos';
    });
  }

  /* ---------- 7. Scroll-Triggered Reveals (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-heading');
  if (revealEls.length) {
    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }

  /* ---------- 8. Live-Filter Product Search Dialog ---------- */
  const searchDialog = document.getElementById('search-dialog');
  const searchOpenBtn = document.getElementById('search-open-btn');
  const searchInput = document.getElementById('product-search-input');
  const searchResults = document.getElementById('search-results-list');
  const searchDataEl = document.getElementById('site-products-data');

  let allProducts = [];
  if (searchDataEl) {
    try {
      allProducts = JSON.parse(searchDataEl.textContent || '[]');
    } catch {
      allProducts = [];
    }
  }

  const renderSearchResults = (query) => {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    const matches = q
      ? allProducts.filter((p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q)
        )
      : allProducts.slice(0, 8);

    if (!matches.length) {
      searchResults.innerHTML = '<p>No matching precast products found. Try searching "Kerb", "Bench", "Wall", or "Drain".</p>';
      return;
    }

    searchResults.innerHTML = matches
      .map(
        (p) => `
        <a class="search-result-item" href="${basePath}products/${p.slug}.html">
          <img src="${basePath}${p.image}" alt="${p.alt}" width="52" height="52" loading="lazy">
          <div>
            <div class="search-result-name">${p.name}</div>
            <div class="search-result-cat">${p.category}</div>
          </div>
        </a>`
      )
      .join('');
  };

  if (searchOpenBtn && searchDialog) {
    searchOpenBtn.addEventListener('click', () => {
      renderSearchResults('');
      searchDialog.showModal();
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => renderSearchResults(e.target.value));
  }

  /* ---------- 9. Products Catalog & Gallery Filter + Lightbox ---------- */
  const setupFilterGrid = (barId, itemSelector) => {
    const bar = document.getElementById(barId);
    if (!bar) return;
    const pills = Array.from(bar.querySelectorAll('.filter-pill'));
    const items = Array.from(document.querySelectorAll(itemSelector));
    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const cat = pill.dataset.filter || 'all';
        pills.forEach((p) => p.classList.toggle('is-active', p === pill));
        items.forEach((item) => {
          const itemCat = item.dataset.category || '';
          const match = cat === 'all' || itemCat === cat;
          item.classList.toggle('is-hidden', !match);
        });
      });
    });
  };

  setupFilterGrid('catalog-filter-bar', '.catalog-card');
  setupFilterGrid('gallery-filter-bar', '.gallery-item');

  const lightboxDialog = document.getElementById('lightbox-dialog');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-title');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  if (lightboxDialog && lightboxImg) {
    const galleryBtns = Array.from(document.querySelectorAll('.gallery-item'));
    let activeIdx = 0;

    const getVisibleGallery = () => galleryBtns.filter((b) => !b.classList.contains('is-hidden'));

    const openLightbox = (btn) => {
      const visible = getVisibleGallery();
      activeIdx = Math.max(0, visible.indexOf(btn));
      const img = btn.querySelector('img');
      if (img) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
      }
      if (lightboxCaption) {
        lightboxCaption.textContent = btn.dataset.caption || (img ? img.alt : 'Project Photo');
      }
      if (!lightboxDialog.open) lightboxDialog.showModal();
    };

    const stepLightbox = (delta) => {
      const visible = getVisibleGallery();
      if (!visible.length) return;
      activeIdx = (activeIdx + delta + visible.length) % visible.length;
      openLightbox(visible[activeIdx]);
    };

    galleryBtns.forEach((btn) => btn.addEventListener('click', () => openLightbox(btn)));
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));
  }

  /* ---------- 10. Contact Form Validation & WhatsApp Quick-Submit ---------- */
  const contactForm = document.getElementById('contact-inquiry-form');
  if (contactForm) {
    const statusBox = document.getElementById('contact-form-status');
    const waSubmitBtn = document.getElementById('contact-whatsapp-submit');

    const getValues = () => ({
      name: (document.getElementById('c-name')?.value || '').trim(),
      email: (document.getElementById('c-email')?.value || '').trim(),
      phone: (document.getElementById('c-phone')?.value || '').trim(),
      subject: (document.getElementById('c-subject')?.value || '').trim(),
      message: (document.getElementById('c-message')?.value || '').trim(),
    });

    const validate = () => {
      const vals = getValues();
      let valid = true;

      const setErr = (id, msg) => {
        const el = document.getElementById(id);
        if (el) el.textContent = msg;
        if (msg) valid = false;
      };

      setErr('err-name', vals.name.length >= 2 ? '' : 'Please enter your full name.');
      setErr('err-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vals.email) ? '' : 'Please enter a valid email address.');
      setErr('err-phone', /^[0-9+\s-]{8,15}$/.test(vals.phone) ? '' : 'Please enter a valid phone number.');
      setErr('err-subject', vals.subject.length >= 2 ? '' : 'Please enter an enquiry subject.');

      return { valid, vals };
    };

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const { valid, vals } = validate();
      if (!statusBox) return;

      if (!valid) {
        statusBox.className = 'form-status is-error';
        statusBox.textContent = 'Please check the highlighted required fields above.';
        return;
      }

      statusBox.className = 'form-status is-success';
      statusBox.textContent = `Thank you, ${vals.name}! Your inquiry for "${vals.subject}" has been prepared. For fastest response, you can also send it directly on WhatsApp or call +91 72999 30079.`;
      contactForm.reset();
    });

    if (waSubmitBtn) {
      waSubmitBtn.addEventListener('click', () => {
        const { valid, vals } = validate();
        if (!valid) {
          if (statusBox) {
            statusBox.className = 'form-status is-error';
            statusBox.textContent = 'Please fill in Name, Email, Phone, and Subject before sending via WhatsApp.';
          }
          return;
        }
        const text = `Hello Shri Precast Industries,%0A*Name:* ${encodeURIComponent(vals.name)}%0A*Phone:* ${encodeURIComponent(vals.phone)}%0A*Email:* ${encodeURIComponent(vals.email)}%0A*Subject:* ${encodeURIComponent(vals.subject)}%0A*Message:* ${encodeURIComponent(vals.message || 'Please share pricing and specifications.')}`;
        window.open(`https://wa.me/${WHATSAPP_NUM}?text=${text}`, '_blank', 'noopener,noreferrer');
      });
    }
  }

  /* ---------- 11. Floating Mini Chat Widget ---------- */
  const chatToggle = document.getElementById('mini-chat-toggle');
  const chatClose = document.getElementById('mini-chat-close');
  const chatCard = document.getElementById('mini-chat-card');
  if (chatToggle && chatCard) {
    const setChat = (open) => {
      chatCard.classList.toggle('is-open', open);
      chatToggle.setAttribute('aria-expanded', String(open));
    };
    chatToggle.addEventListener('click', () => setChat(!chatCard.classList.contains('is-open')));
    if (chatClose) chatClose.addEventListener('click', () => setChat(false));
  }
})();
