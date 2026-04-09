/* ============================================
   BOMA Lifestyle Hotel — Interactions & Motion
   ============================================ */

(function () {
  'use strict';

  // --- Scroll Reveal (IntersectionObserver) ---
  const revealElements = document.querySelectorAll('.reveal');
  let revealIndex = 0;

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Staggered delay for sibling reveals
          const parent = entry.target.parentElement;
          const siblings = parent
            ? Array.from(parent.querySelectorAll(':scope > .reveal'))
            : [];
          const idx = siblings.indexOf(entry.target);
          const delay = idx >= 0 ? idx * 80 : 0;

          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, delay);

          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // --- Navigation scroll state ---
  const nav = document.getElementById('nav');
  let lastScroll = 0;

  function updateNav() {
    const scrollY = window.scrollY;
    if (scrollY > 80) {
      nav.classList.add('is-scrolled');
    } else {
      nav.classList.remove('is-scrolled');
    }
    lastScroll = scrollY;
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  // --- Mobile menu ---
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('navMobile');
  const mobileLinks = document.querySelectorAll('.nav__mobile-link, .nav__mobile-cta');

  function toggleMobileMenu() {
    const isOpen = burger.classList.contains('is-open');
    burger.classList.toggle('is-open');
    mobileMenu.classList.toggle('is-open');
    document.body.style.overflow = isOpen ? '' : 'hidden';
  }

  burger.addEventListener('click', toggleMobileMenu);

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (burger.classList.contains('is-open')) {
        toggleMobileMenu();
      }
    });
  });

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = nav.offsetHeight + 32;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // --- Parallax hero background ---
  const heroBg = document.querySelector('.hero__bg');
  if (heroBg) {
    window.addEventListener(
      'scroll',
      () => {
        const scrollY = window.scrollY;
        if (scrollY < window.innerHeight) {
          heroBg.style.transform = `translateY(${scrollY * 0.3}px) scale(${1 + scrollY * 0.0002})`;
        }
      },
      { passive: true }
    );
  }

  // --- Form interaction ---
  const form = document.getElementById('contactForm');
  if (form) {
    // Focus state labels
    const inputs = form.querySelectorAll('.form__input');
    inputs.forEach((input) => {
      input.addEventListener('focus', () => {
        input.parentElement.classList.add('is-focused');
      });
      input.addEventListener('blur', () => {
        input.parentElement.classList.remove('is-focused');
        if (input.value) {
          input.parentElement.classList.add('has-value');
        } else {
          input.parentElement.classList.remove('has-value');
        }
      });
    });

    // Form submission
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('.form__submit');
      const originalContent = btn.innerHTML;

      btn.innerHTML = '<span>Demande envoyee</span>';
      btn.style.background = 'var(--color-forest)';
      btn.style.pointerEvents = 'none';

      setTimeout(() => {
        btn.innerHTML = originalContent;
        btn.style.background = '';
        btn.style.pointerEvents = '';
        form.reset();
      }, 3000);
    });
  }

  // --- Magnetic hover effect on CTA buttons ---
  const magneticBtns = document.querySelectorAll('.nav__cta, .form__submit');
  magneticBtns.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  // --- Image lazy loading with fade ---
  const bgImages = document.querySelectorAll('[style*="background-image"]');
  const imgObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          imgObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  bgImages.forEach((el) => {
    if (!el.closest('.hero__bg')) {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
      imgObserver.observe(el);
    }
  });

  // --- Counter animation for hero stats ---
  const stats = document.querySelectorAll('.hero__stat-number');
  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          statsObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  stats.forEach((stat) => statsObserver.observe(stat));

  function animateCounter(el) {
    const text = el.textContent;
    const hasDecimal = text.includes('.');
    const hasSuffix = text.match(/[a-zA-Z]+$/);
    const suffix = hasSuffix ? hasSuffix[0] : '';
    const numStr = text.replace(/[a-zA-Z]+$/, '');
    const target = parseFloat(numStr);

    if (isNaN(target)) return;

    const duration = 1400;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out expo
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = target * eased;

      if (hasDecimal) {
        el.textContent = current.toFixed(1) + suffix;
      } else {
        el.textContent = Math.round(current) + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = text;
      }
    }

    requestAnimationFrame(update);
  }
})();
