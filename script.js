/* ================================================================
   FIO — FOUR INTO ONE  |  Premium Startup JavaScript
   ================================================================ */

'use strict';

/* ── DOM Helpers ──────────────────────────────────────────────── */
const qs  = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];

let currentPage = 'home';

/* ============================================================
   1. LOADING ANIMATION
   ============================================================ */
function initLoader() {
  const loader = qs('#page-loader');
  if (!loader) return;

  // Animate the logo letters in sequentially
  const letters = qsa('.loader-letter', loader);
  letters.forEach((l, i) => {
    l.style.animationDelay = `${i * 0.08}s`;
  });

  // Hide loader after assets load (or 2.2s max)
  const hide = () => {
    loader.classList.add('loader-out');
    setTimeout(() => {
      loader.style.display = 'none';
      // Trigger hero content entrance
      qs('#hero')?.classList.add('hero-entered');
    }, 600);
  };

  if (document.readyState === 'complete') {
    setTimeout(hide, 1200);
  } else {
    window.addEventListener('load', () => setTimeout(hide, 800));
    setTimeout(hide, 2400); // fallback
  }
}

/* ============================================================
   2. SCROLL PROGRESS BAR
   ============================================================ */
function initScrollProgress() {
  const bar = qs('#scroll-progress');
  if (!bar) return;

  const update = () => {
    const scrollTop  = window.scrollY;
    const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ============================================================
   3. STICKY NAVBAR  (scroll shrink + blur)
   ============================================================ */
function initNavbar() {
  const navbar    = qs('#navbar');
  const hamburger = qs('#hamburger');
  const mobileMenu = qs('#mobile-menu');

  const onScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hamburger
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // All [data-page] links
  qsa('[data-page]').forEach(el => {
    el.addEventListener('click', () => {
      navigateTo(el.dataset.page);
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ============================================================
   4. SMOOTH SECTION TRANSITIONS  (page navigation)
   ============================================================ */
function navigateTo(page) {
  if (page === currentPage) return;

  const prevPage = currentPage;
  currentPage = page;

  if (page === 'home') {
    // Slide active overlay out
    const active = qs('.page-overlay.active');
    if (active) {
      active.classList.add('slide-out');
      setTimeout(() => {
        active.classList.remove('active', 'slide-out');
        document.body.classList.remove('overlay-open');
        document.body.style.overflow = '';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 380);
    } else {
      document.body.classList.remove('overlay-open');
      document.body.style.overflow = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  } else {
    // Hide previous overlay if any
    qsa('.page-overlay.active').forEach(o => {
      o.classList.remove('active');
    });

    const overlay = qs(`#page-${page}`);
    if (overlay) {
      overlay.scrollTop = 0;
      overlay.classList.add('slide-in');
      overlay.classList.add('active');
      document.body.classList.add('overlay-open');
      document.body.style.overflow = 'hidden';

      requestAnimationFrame(() => {
        overlay.classList.remove('slide-in');
      });
    }
  }

  updateActiveNavLink(page);
}

function updateActiveNavLink(page) {
  qsa('.nav-link[data-page]').forEach(l => {
    l.classList.toggle('active', l.dataset.page === page);
  });
}

/* ============================================================
   5. SCROLL REVEAL  (with per-element delay)
   ============================================================ */
function initScrollReveal() {
  const targets = qsa('.reveal, .reveal-stagger');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  targets.forEach(t => observer.observe(t));
}

/* ============================================================
   6. COUNTER ANIMATION
   ============================================================ */
function animateCounter(el, target, suffix = '', duration = 2000, prefix = '') {
  const start = performance.now();
  const isDecimal = String(target).includes('.');

  (function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 4);
    const val = isDecimal ? (ease * target).toFixed(1) : Math.round(ease * target);
    
    // Format with commas if it's a large integer
    const displayVal = !isDecimal ? val.toLocaleString() : val;
    
    el.textContent = prefix + displayVal + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  })(performance.now());
}

function initCounters() {
  const statEls = qsa('[data-count]');
  if (!statEls.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        animateCounter(
          el, 
          parseFloat(el.dataset.count), 
          el.dataset.suffix || '', 
          2000, 
          el.dataset.prefix || ''
        );
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statEls.forEach(el => obs.observe(el));
}

/* ============================================================
   7. CURSOR GLOW (desktop)
   ============================================================ */
function initCursorGlow() {
  if (window.matchMedia('(hover: none)').matches) return;

  const glow = document.createElement('div');
  glow.id = 'cursor-glow';
  Object.assign(glow.style, {
    position: 'fixed',
    width: '500px', height: '500px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(79,110,247,0.07) 0%, transparent 65%)',
    pointerEvents: 'none',
    zIndex: '9999',
    transform: 'translate(-50%, -50%)',
    left: '-999px', top: '-999px',
    transition: 'left 0.15s ease, top 0.15s ease',
  });
  document.body.appendChild(glow);

  document.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  }, { passive: true });
}

/* ============================================================
   8. 3D PRODUCT CARD TILT
   ============================================================ */
function initTilt() {
  qsa('.product-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 14;
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 14;
      card.style.transform =
        `perspective(900px) rotateX(${-y}deg) rotateY(${x}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s ease';
      setTimeout(() => card.style.transition = '', 500);
    });
  });
}

/* ============================================================
   9. PREMIUM HERO ANIMATIONS (Spotlight & Float)
   ============================================================ */
function initPremiumHero() {
  const hero = qs('#hero');
  if (!hero || window.matchMedia('(hover: none)').matches) return;

  const spotlight = qs('#hero-spotlight');
  const visualCards = qs('#hero-visual');
  const cards = qsa('.hero-pcard');

  // Mouse tracking for spotlight
  hero.addEventListener('mousemove', (e) => {
    if (spotlight) {
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      spotlight.style.transform = `translate(calc(-50% + ${x * 0.15}px), calc(-50% + ${y * 0.15}px))`;
    }
    
    // Parallax on the entire visual stack
    if(visualCards) {
      const rect = visualCards.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width/2) * 0.05;
      const y = (e.clientY - rect.top - rect.height/2) * 0.05;
      visualCards.style.transform = `perspective(1200px) rotateY(${x}deg) rotateX(${-y}deg)`;
    }
  });

  hero.addEventListener('mouseleave', () => {
    if (spotlight) {
      spotlight.style.transform = `translate(-50%, -50%)`;
      spotlight.style.transition = 'transform 0.5s ease';
      setTimeout(() => spotlight.style.transition = '', 500);
    }
    if (visualCards) {
      visualCards.style.transform = `perspective(1200px) rotateY(0deg) rotateX(0deg)`;
      visualCards.style.transition = 'transform 1s ease';
      setTimeout(() => visualCards.style.transition = '', 1000);
    }
  });
}

/* ============================================================
   10. CONTACT FORM
   ============================================================ */
function initContactForm() {
  const form = qs('#contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const original = btn.innerHTML;
    btn.innerHTML = '<span>Sending…</span>';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = '✓ Message Sent!';
      btn.style.background = 'linear-gradient(135deg,#4ade80,#22d3ee)';
      form.reset();
      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.background = '';
        btn.disabled = false;
      }, 3500);
    }, 1400);
  });
}

/* ============================================================
   11. PRODUCT IMAGE HOVER ZOOM (glassmorphism overlay)
   ============================================================ */
function initProductImageEffects() {
  qsa('.product-img-wrap').forEach(wrap => {
    const img = wrap.querySelector('img');
    if (!img) return;
    wrap.addEventListener('mousemove', e => {
      const rect = wrap.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 8;
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 8;
      img.style.transform = `scale(1.06) translate(${x}px, ${y}px)`;
    });
    wrap.addEventListener('mouseleave', () => {
      img.style.transform = '';
    });
  });
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initScrollProgress();
  initNavbar();
  initScrollReveal();
  initCounters();
  initCursorGlow();
  initTilt();
  initPremiumHero();
  initContactForm();
  initProductImageEffects();

  // Overlay close buttons
  qsa('.overlay-close').forEach(btn => {
    btn.addEventListener('click', () => navigateTo('home'));
  });

  // Hero CTAs
  qs('#hero-cta-primary')?.addEventListener('click',    () => navigateTo('contact'));
  qs('#hero-cta-secondary')?.addEventListener('click',  () => navigateTo('products'));

  // CTA band buttons
  qsa('[data-page]').forEach(el => {
    // Already handled in initNavbar; footer/cta links get it for free
  });

  // Footer year
  const yr = qs('#footer-year');
  if (yr) yr.textContent = new Date().getFullYear();
});
