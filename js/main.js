/* ============================================================
   AKSHAY HARLALKA — Main JS
   ============================================================ */

'use strict';

/* --- Logo at-top scroll state -------------------------------- */
(function initAtTop() {
  const header = document.getElementById('site-header');
  if (!header) return;
  function check() {
    header.classList.toggle('at-top', window.scrollY < 80);
  }
  check();
  window.addEventListener('scroll', check, { passive: true });
})();

/* --- Mobile Navigation --------------------------------------- */
const mobileToggle = document.querySelector('.mobile-toggle');
const mobileNav    = document.querySelector('.mobile-nav');

if (mobileToggle && mobileNav) {
  const closeMobileNav = () => {
    mobileNav.classList.remove('is-open');
    mobileToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  };

  mobileToggle.setAttribute('aria-expanded', 'false');

  mobileToggle.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('is-open');
    mobileToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('nav-open', isOpen);
  });

  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!mobileToggle.contains(e.target) && !mobileNav.contains(e.target)) {
      closeMobileNav();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileNav();
  });
}

/* --- Active nav link (scroll-based for single page) -------- */
(function setActiveNav() {
  const navLinks = document.querySelectorAll('.nav-link');
  if (!navLinks.length) return;

  // Set initial active state
  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id], div[id]');
    let current = '';

    // Find which section is most visible in viewport
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      // If section is in upper half of viewport
      if (rect.top <= window.innerHeight / 2 && rect.bottom > 0) {
        current = section.id;
      }
    });

    // Update nav links
    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${current}`) {
        link.classList.add('active');
      }
    });

    // Fallback: if no section detected, highlight home
    if (!current) {
      navLinks.forEach(link => {
        if (link.getAttribute('href') === '#home') {
          link.classList.add('active');
        }
      });
    }
  }

  // Update on scroll with throttling
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateActiveLink);
      ticking = true;
      setTimeout(() => { ticking = false; }, 100);
    }
  }, { passive: true });

  // Initial call
  updateActiveLink();
})();

/* --- Fade-up on scroll -------------------------------------- */
(function initFadeUp() {
  const els = document.querySelectorAll('.fade-up');
  if (!els.length) return;

  // Fallback: reveal all if IntersectionObserver not supported
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });

  els.forEach(el => observer.observe(el));

  // Safety fallback: reveal any elements still hidden after 1.2s
  // (catches elements already in viewport on first paint)
  setTimeout(() => {
    document.querySelectorAll('.fade-up:not(.in-view)').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        el.classList.add('in-view');
      }
    });
  }, 120);
})();

/* --- Smooth-scroll for anchor links ------------------------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* --- Newsletter form mock ----------------------------------- */
const nlForm = document.querySelector('.newsletter-form');
if (nlForm) {
  nlForm.addEventListener('submit', e => {
    e.preventDefault();
    const input = nlForm.querySelector('.newsletter-input');
    const btn   = nlForm.querySelector('.newsletter-submit');
    if (input && input.value) {
      btn.textContent = 'Subscribed ✓';
      btn.style.background = 'rgba(255,255,255,0.15)';
      btn.style.color = 'rgba(255,255,255,0.7)';
      input.value = '';
      input.disabled = true;
      btn.disabled = true;
    }
  });
}

/* --- Portfolio slider --------------------------------------- */
(function initPortfolioSlider() {
  const slider   = document.getElementById('portfolioSlider');
  const prevBtn  = document.getElementById('sliderPrev');
  const nextBtn  = document.getElementById('sliderNext');
  const dotsWrap = document.getElementById('sliderDots');
  if (!slider || !prevBtn || !nextBtn || !dotsWrap) return;

  const cards = Array.from(slider.querySelectorAll('.portfolio-card'));

  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider-dot';
    dot.setAttribute('aria-label', `Go to project ${i + 1}`);
    dot.addEventListener('click', () => scrollToCard(i));
    dotsWrap.appendChild(dot);
  });

  function visibleCount() {
    if (window.innerWidth >= 1100) return 3;
    if (window.innerWidth >= 640)  return 2;
    return 1;
  }

  function scrollToCard(index) {
    const card = cards[index];
    if (!card) return;
    slider.scrollTo({ left: card.offsetLeft - slider.offsetLeft, behavior: 'smooth' });
  }

  function currentIndex() {
    if (!cards[0]) return 0;
    const step = cards[0].offsetWidth + 28;
    return Math.round(slider.scrollLeft / step);
  }

  function updateUI() {
    const idx     = currentIndex();
    const maxIdx  = cards.length - visibleCount();
    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx >= maxIdx;
    dotsWrap.querySelectorAll('.slider-dot').forEach((d, i) => {
      d.classList.toggle('active', i === idx);
    });
  }

  prevBtn.addEventListener('click', () => {
    const step = cards[0].offsetWidth + 28;
    slider.scrollBy({ left: -step, behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', () => {
    const step = cards[0].offsetWidth + 28;
    slider.scrollBy({ left: step, behavior: 'smooth' });
  });

  slider.addEventListener('scroll', () => requestAnimationFrame(updateUI), { passive: true });
  window.addEventListener('resize', updateUI, { passive: true });
  updateUI();
})();

/* --- Contact form mock -------------------------------------- */
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const btn = contactForm.querySelector('[type="submit"]');
    btn.textContent = 'Message sent ✓';
    btn.disabled = true;
  });
}

/* --- Insights Newsletter Inline ------------------------------ */
(function initInsightsNewsletter() {
  const form = document.querySelector('.insights-newsletter-form');
  if (!form) return;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    const input = form.querySelector('input[type="email"]');
    const btn = form.querySelector('button[type="submit"]');
    const email = input.value.trim();

    if (!email) {
      btn.textContent = 'Please enter an email';
      btn.style.color = '#ef4444';
      setTimeout(() => {
        btn.textContent = 'Subscribe';
        btn.style.color = '';
      }, 2000);
      return;
    }

    // Disable button and show loading state
    btn.disabled = true;
    btn.textContent = 'Subscribing...';

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (response.ok) {
        btn.textContent = 'Subscribed ✓';
        btn.style.background = '#22c55e';
        btn.style.borderColor = '#22c55e';
        input.value = '';
        input.disabled = true;

        // Show message briefly then reset after 5 seconds
        setTimeout(() => {
          input.disabled = false;
          btn.disabled = false;
          btn.textContent = 'Subscribe';
          btn.style.background = '';
          btn.style.borderColor = '';
        }, 5000);
      } else {
        btn.textContent = 'Error - try again';
        btn.style.color = '#ef4444';
        btn.disabled = false;
        setTimeout(() => {
          btn.textContent = 'Subscribe';
          btn.style.color = '';
        }, 3000);
      }
    } catch (error) {
      console.error('Subscription error:', error);
      btn.textContent = 'Error - try again';
      btn.style.color = '#ef4444';
      btn.disabled = false;
      setTimeout(() => {
        btn.textContent = 'Subscribe';
        btn.style.color = '';
      }, 3000);
    }
  });
})();
