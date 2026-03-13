/* ==============================================
   MAIN.JS — Šicí dílna — Shared JavaScript
   ==============================================
   All JS for every page lives in this single file.
   Uses if-guards so no errors on pages missing elements.
   ============================================== */

(function () {
  'use strict';

  /* ------------------------------------------
     1. STICKY NAV — scroll shadow + blur
     ------------------------------------------ */
  const nav = document.querySelector('.nav');
  if (nav) {
    function handleNavScroll() {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    }
    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();
  }

  /* ------------------------------------------
     2. MOBILE HAMBURGER MENU
     ------------------------------------------ */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      const isOpen = mobileMenu.classList.contains('open');
      mobileMenu.classList.toggle('open', !isOpen);
      hamburger.classList.toggle('active', !isOpen);
      hamburger.setAttribute('aria-expanded', String(!isOpen));
    });

    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------
     3. ACTIVE NAV LINK — read data-page
     ------------------------------------------ */
  const currentPage = document.body.getAttribute('data-page');
  if (currentPage) {
    // Map data-page values to nav link hrefs
    const pageMap = {
      index: 'index.html',
      sluzby: 'sluzby.html',
      stroje: 'stroje.html',
      galerie: 'galerie.html',
      videa: 'videa.html',
      kontakt: 'kontakt.html'
    };

    const targetHref = pageMap[currentPage];
    if (targetHref) {
      // Desktop nav links
      document.querySelectorAll('.nav__link').forEach(function (link) {
        const href = link.getAttribute('href');
        if (href === targetHref) {
          link.classList.add('active');
        }
      });
    }
  }

  /* ------------------------------------------
     4. SCROLL REVEAL — IntersectionObserver
     ------------------------------------------ */
  const revealEls = document.querySelectorAll('.fade-up, .fade-in');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ------------------------------------------
     5. STATS COUNTER — count-up animation
     ------------------------------------------ */
  const statNumbers = document.querySelectorAll('.stat-number');
  if (statNumbers.length) {
    let statsCounted = false;

    function formatNumber(num, separator) {
      if (!separator) return String(num);
      return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    }

    function animateCounter(el) {
      const target = parseInt(el.getAttribute('data-target'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const separator = el.getAttribute('data-separator') || '';
      const duration = 2000;
      const startTime = performance.now();

      function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        el.textContent = formatNumber(current, separator) + suffix;
        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = formatNumber(target, separator) + suffix;
        }
      }
      requestAnimationFrame(update);
    }

    if ('IntersectionObserver' in window) {
      const statsObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !statsCounted) {
              statsCounted = true;
              statNumbers.forEach(animateCounter);
              statsObserver.disconnect();
            }
          });
        },
        { threshold: 0.3 }
      );
      const statsSection = document.getElementById('stats');
      if (statsSection) statsObserver.observe(statsSection);
    } else {
      statNumbers.forEach(function (el) {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const separator = el.getAttribute('data-separator') || '';
        el.textContent = formatNumber(target, separator) + suffix;
      });
    }
  }

  /* ------------------------------------------
     6. GALLERY LIGHTBOX
     ------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxInner = lightbox ? lightbox.querySelector('.lightbox__inner') : null;
  const lightboxClose = lightbox ? lightbox.querySelector('.lightbox__close') : null;

  if (lightbox && lightboxInner) {
    // Open on portfolio/gallery card click
    document.querySelectorAll('.portfolio-card').forEach(function (card) {
      card.addEventListener('click', function () {
        // Copy the card's background to the lightbox
        const bg = window.getComputedStyle(card).backgroundColor;
        lightboxInner.style.backgroundColor = bg;
        
        // Try to find an img tag first
        const img = card.querySelector('img');
        if (img && img.src) {
          lightboxInner.style.backgroundImage = `url(${img.src})`;
        } else {
          // Fallback to background-image if no img tag exists
          const bgImage = window.getComputedStyle(card).backgroundImage;
          if (bgImage && bgImage !== 'none') {
            lightboxInner.style.backgroundImage = bgImage;
          } else {
            lightboxInner.style.backgroundImage = 'none';
          }
        }
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });

    // Close lightbox
    function closeLightbox() {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  /* ------------------------------------------
     7. GALLERY FILTER
     ------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-grid .portfolio-card');

  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        // Update active class
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');

        galleryItems.forEach(function (item) {
          if (filter === 'all' || item.getAttribute('data-category') === filter) {
            item.classList.remove('hidden');
          } else {
            item.classList.add('hidden');
          }
        });
      });
    });
  }

  /* ------------------------------------------
     8. CONTACT FORM VALIDATION
     ------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      let isValid = true;
      const requiredFields = contactForm.querySelectorAll('[required]');

      requiredFields.forEach(function (field) {
        field.classList.remove('error');
        if (!field.value.trim()) {
          field.classList.add('error');
          isValid = false;
        }
        // Simple email check
        if (field.type === 'email' && field.value.trim()) {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(field.value.trim())) {
            field.classList.add('error');
            isValid = false;
          }
        }
      });

      if (isValid && formSuccess) {
        contactForm.style.display = 'none';
        formSuccess.classList.add('visible');
      }
    });

    // Remove error on focus
    contactForm.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('focus', function () {
        field.classList.remove('error');
      });
    });
  }

  /* ------------------------------------------
     9. FAQ ACCORDION
     ------------------------------------------ */
  const faqItems = document.querySelectorAll('.faq-item__question');
  if (faqItems.length) {
    faqItems.forEach(function (question) {
      question.addEventListener('click', function () {
        const item = question.closest('.faq-item');
        const isOpen = item.classList.contains('open');

        // Close all first
        document.querySelectorAll('.faq-item').forEach(function (i) {
          i.classList.remove('open');
        });

        // Toggle clicked one
        if (!isOpen) {
          item.classList.add('open');
        }
      });
    });
  }

})();
