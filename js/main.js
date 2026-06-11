/* =========================================
   LITTLE YODA - STATIC SITE
   main.js - Vanilla JS
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ---- Footer: dynamic year ----
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- Navbar: add shadow on scroll ----
  const nav = document.getElementById('mainNav');
  if (nav) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        nav.classList.add('shadow');
      } else {
        nav.classList.remove('shadow');
      }
    }, { passive: true });
  }

  // ---- Smooth scroll for anchor links ----
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Close mobile nav if open
      const navCollapse = document.getElementById('navbarNav');
      if (navCollapse && navCollapse.classList.contains('show')) {
        navCollapse.classList.remove('show');
      }
    });
  });

  // ---- Contact form: validate + submit via Web3Forms ----
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async e => {
      e.preventDefault();

      const fields = contactForm.querySelectorAll('[required]');
      let valid = true;

      fields.forEach(field => {
        field.classList.remove('is-invalid');
        if (!field.value.trim()) {
          field.classList.add('is-invalid');
          valid = false;
        }
        if (field.type === 'email' && field.value && !isValidEmail(field.value)) {
          field.classList.add('is-invalid');
          valid = false;
        }
      });

      if (!valid) return;

      const submitBtn = contactForm.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      const data = new FormData();
      data.append('name',    document.getElementById('contactName').value);
      data.append('email',   document.getElementById('contactEmail').value);
      data.append('phone',   document.getElementById('contactPhone').value);
      data.append('company', document.getElementById('contactCompany').value);
      data.append('message', document.getElementById('contactMessage').value);

      try {
        const res  = await fetch('forms/contact.php', { method: 'POST', body: data });
        const json = await res.json();

        if (json.success) {
          contactForm.style.display = 'none';
          const successEl = document.getElementById('formSuccess');
          if (successEl) successEl.classList.remove('d-none');
        } else {
          throw new Error(json.message);
        }
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send';
        alert('Something went wrong — please email us directly at hello@littleyoda.co.uk');
      }
    });
  }

  // ---- Webinar signup form ----
  const webinarForm = document.getElementById('webinarForm');
  if (webinarForm) {
    webinarForm.addEventListener('submit', e => {
      e.preventDefault();
      const emailEl = document.getElementById('webinarEmail');
      const nameEl  = document.getElementById('webinarName');

      let valid = true;
      [nameEl, emailEl].forEach(el => {
        el.classList.remove('is-invalid');
        if (!el.value.trim()) { el.classList.add('is-invalid'); valid = false; }
      });
      if (emailEl.value && !isValidEmail(emailEl.value)) {
        emailEl.classList.add('is-invalid'); valid = false;
      }

      if (valid) {
        webinarForm.innerHTML = '<p class="text-white fw-semibold text-center mb-0"><i class="bi bi-check-circle-fill me-2"></i>You\'re on the list! We\'ll be in touch.</p>';
      }
    });
  }

  // ---- Utility: email validation ----
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

});

// ---- Booking modal: dynamically inject TidyCal embed ----
document.addEventListener('DOMContentLoaded', () => {
  const BOOKING_PATHS = {
    google: 'nurhaji/book-a-google-ads-consultation-call20250307001307',
    meta:   'nurhaji/meta-ads20250307001307'
  };
  const BOOKING_TITLES = {
    google: 'Book a Google Ads Call',
    meta:   'Book a Meta Ads Call'
  };

  const modalEl   = document.getElementById('bookingModal');
  const container = document.getElementById('bookingContainer');
  const titleEl   = document.getElementById('bookingModalTitle');
  if (!modalEl) return;

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-booking]');
    if (!btn) return;
    const type = btn.dataset.booking;

    titleEl.textContent = BOOKING_TITLES[type];
    container.innerHTML = '<div class="tidycal-embed" data-path="' + BOOKING_PATHS[type] + '"></div>';

    const old = document.getElementById('tidycal-script');
    if (old) old.remove();
    const s = document.createElement('script');
    s.id  = 'tidycal-script';
    s.src = 'https://asset-tidycal.b-cdn.net/js/embed.js';
    document.body.appendChild(s);

    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  });
});
