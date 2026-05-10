/* ============================================================
   A Wild Flower — interactive behavior
   - Sticky navbar shading on scroll
   - Mobile nav toggle
   - Active section highlighting
   - Reveal-on-scroll animations
   - Contact form handling (mailto fallback, no backend)
   ============================================================ */

(() => {
  'use strict';

  /* ---------- Navbar: scroll shading ---------- */
  const navbar = document.getElementById('navbar');
  const setNavState = () => {
    if (window.scrollY > 60) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  };
  window.addEventListener('scroll', setNavState, { passive: true });
  setNavState();

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  const closeMenu = () => {
    navToggle.classList.remove('open');
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.classList.toggle('open');
    navMenu.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  /* ---------- Active nav link via IntersectionObserver ---------- */
  const sections = document.querySelectorAll('section[id], header[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const setActiveLink = (id) => {
    navLinks.forEach((l) => l.classList.remove('active'));
    const match = document.querySelector(`.nav-link[href="#${id}"]`);
    if (match) match.classList.add('active');
  };

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );
  sections.forEach((s) => navObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealTargets = document.querySelectorAll('.section, .hero-content');
  revealTargets.forEach((el) => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealTargets.forEach((el) => revealObserver.observe(el));

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Gallery lightbox ---------- */
  const lightbox        = document.getElementById('lightbox');
  const lightboxImage   = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose   = document.getElementById('lightboxClose');
  const lightboxPrev    = document.getElementById('lightboxPrev');
  const lightboxNext    = document.getElementById('lightboxNext');
  const galleryImgs     = Array.from(
    document.querySelectorAll('.gallery-item img')
  );

  let currentIndex = 0;

  const renderLightbox = (index) => {
    const img = galleryImgs[index];
    if (!img) return;
    lightboxImage.src = img.src;
    lightboxImage.alt = img.alt || '';
    lightboxCaption.textContent = img.alt || '';
    lightboxCounter.textContent = `${index + 1} / ${galleryImgs.length}`;
  };

  const openLightbox = (index) => {
    if (!lightbox || !galleryImgs.length) return;
    currentIndex = index;
    renderLightbox(currentIndex);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
  };

  const stepLightbox = (dir) => {
    if (!galleryImgs.length) return;
    currentIndex = (currentIndex + dir + galleryImgs.length) % galleryImgs.length;
    renderLightbox(currentIndex);
  };

  galleryImgs.forEach((img, i) => {
    // make focusable for keyboard users
    const item = img.closest('.gallery-item');
    if (item) {
      item.setAttribute('role', 'button');
      item.setAttribute('tabindex', '0');
      item.setAttribute('aria-label', `Open image ${i + 1} in gallery viewer`);
      item.addEventListener('click', () => openLightbox(i));
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(i);
        }
      });
    }
  });

  if (lightbox) {
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', () => stepLightbox(-1));
    lightboxNext.addEventListener('click', () => stepLightbox(1));

    // click outside image closes
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    // keyboard: Esc closes, arrows navigate (only when open)
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape')         closeLightbox();
      else if (e.key === 'ArrowLeft')  stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    });
  }

  /* ---------- Back to top ---------- */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    const toggleBackToTop = () => {
      if (window.scrollY > 400) backToTop.classList.add('visible');
      else backToTop.classList.remove('visible');
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Contact form ---------- */
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');

  const setFeedback = (msg, isError = false) => {
    feedback.textContent = msg;
    feedback.classList.toggle('error', isError);
  };

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();

      if (!name || !email || !message) {
        setFeedback('Please fill in all fields before sending.', true);
        return;
      }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        setFeedback('Please enter a valid email address.', true);
        return;
      }

      // No backend: open the visitor's mail client with a prefilled message.
      const subject = encodeURIComponent(`Inquiry from ${name}`);
      const body = encodeURIComponent(
        `${message}\n\n— ${name}\n${email}`
      );
      window.location.href =
        `mailto:wildflowerjune@gmail.com?subject=${subject}&body=${body}`;

      setFeedback('Thank you — opening your email to send your message.');
      form.reset();
    });
  }
})();
