/* ========================================
   EVENTSPACE — script.js
======================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ── Init Lucide Icons ──
  if (typeof lucide !== 'undefined') lucide.createIcons();

  // ── Sticky Navbar ──
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // ── Hamburger Menu ──
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close nav when link clicked
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // Close nav on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    }
  });

  // ── Active Nav Link on Scroll ──
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-link');

  const observerOptions = { rootMargin: '-30% 0px -60% 0px' };
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navItems.forEach(link => {
          link.classList.remove('active-link');
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.classList.add('active-link');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(s => sectionObserver.observe(s));

  // Style for active nav link (injected once)
  const style = document.createElement('style');
  style.textContent = `.active-link { color: var(--purple) !important; background: rgba(124,58,237,0.06) !important; }`;
  document.head.appendChild(style);

  // ── Scroll Reveal Animation ──
  const revealElements = document.querySelectorAll(
    '.venue-card, .amenity-card, .step-card, .testimonial-card, .why-feature, .contact-item'
  );

  const revealStyle = document.createElement('style');
  revealStyle.textContent = `
    .reveal { opacity: 0; transform: translateY(28px); transition: opacity 0.55s ease, transform 0.55s ease; }
    .reveal.visible { opacity: 1; transform: translateY(0); }
  `;
  document.head.appendChild(revealStyle);

  revealElements.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -60px 0px', threshold: 0.1 });

  revealElements.forEach(el => revealObserver.observe(el));

  // ── Set Default Date (tomorrow) ──
  const datePicker = document.querySelector('input[type="date"]');
  if (datePicker) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    datePicker.min = tomorrow.toISOString().split('T')[0];
    datePicker.value = tomorrow.toISOString().split('T')[0];
  }

  // ── Smooth scroll for all anchor links ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ── Hero badge subtle pulse ──
  const heroBadge = document.querySelector('.hero-badge');
  if (heroBadge) {
    const badgeStyle = document.createElement('style');
    badgeStyle.textContent = `
      @keyframes badgePulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(245,158,11,0.4); }
        50%       { box-shadow: 0 0 0 6px rgba(245,158,11,0); }
      }
      .hero-badge { animation: badgePulse 2.5s ease infinite; }
    `;
    document.head.appendChild(badgeStyle);
  }

  // ── Venue card "View Details" button ──
  document.querySelectorAll('.btn-sm').forEach(btn => {
    btn.addEventListener('click', function () {
      const card = this.closest('.venue-card');
      const name = card.querySelector('h3')?.textContent || 'this venue';
      showToast(`Opening details for "${name}"…`);
    });
  });

  // ── "View All Venues" link ──
  const viewAll = document.querySelector('.text-center .btn-outline');
  if (viewAll) {
    viewAll.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('Loading all venues…');
    });
  }

});

// ── Search Handler ──
function handleSearch() {
  const location = document.querySelector('.search-field select')?.value;
  const date     = document.querySelector('input[type="date"]')?.value;
  const capacity = document.querySelectorAll('.search-field select')[1]?.value;
  const eventType = document.querySelectorAll('.search-field select')[2]?.value;

  if (!location) { showToast('Please select a location.', 'warn'); return; }
  if (!date)     { showToast('Please pick a date.', 'warn'); return; }

  const msg = `Searching ${location}${capacity ? ' · ' + capacity : ''}${eventType ? ' · ' + eventType : ''}…`;
  showToast(msg);

  const btn = document.querySelector('.search-btn');
  if (btn) {
    btn.textContent = 'Searching…';
    btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg> Search';
      btn.disabled = false;
      if (typeof lucide !== 'undefined') lucide.createIcons();
      document.getElementById('venues')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 1200);
  }
}

// ── Contact Form Handler ──
function handleContactSubmit(e) {
  e.preventDefault();
  const successEl = document.getElementById('formSuccess');
  const submitBtn = e.target.querySelector('[type="submit"]');

  if (submitBtn) {
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;
  }

  setTimeout(() => {
    if (successEl) successEl.classList.add('show');
    if (submitBtn) {
      submitBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2 15 22 11 13 2 9l20-7z"/></svg> Send Message';
      submitBtn.disabled = false;
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
    e.target.reset();
    setTimeout(() => successEl?.classList.remove('show'), 5000);
  }, 1000);
}

// ── Toast Notification ──
function showToast(message, type = 'info') {
  const existing = document.querySelector('.es-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'es-toast';
  toast.textContent = message;

  const colors = { info: '#7C3AED', warn: '#F59E0B', error: '#EF4444' };

  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '28px',
    right: '28px',
    background: colors[type] || colors.info,
    color: '#fff',
    padding: '12px 22px',
    borderRadius: '50px',
    fontSize: '0.88rem',
    fontWeight: '600',
    boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
    zIndex: '9999',
    opacity: '0',
    transform: 'translateY(12px)',
    transition: 'opacity 0.3s ease, transform 0.3s ease',
    fontFamily: 'Inter, sans-serif',
    maxWidth: '320px',
  });

  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(12px)';
    setTimeout(() => toast.remove(), 350);
  }, 3200);
}
