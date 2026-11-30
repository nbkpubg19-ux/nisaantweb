/**
 * R.K. Tech Ceramic Lab - Main Application Script
 * Handles:
 * 1. Accessible Mobile Hamburger Navigation Drawer
 * 2. Interactive Dual-Surface Plate Inspector (Product Page)
 * 3. B2B Sample & Quotation Request Form (Email)
 * 4. Back-to-Top Button & Scroll Reveal Animations
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNavigation();
  initSurfaceInspector();
  initB2BInquiryForm();
  initBackToTop();
  initScrollReveal();
});

/**
 * 1. Accessible Mobile Menu Toggle
 */
function initMobileNavigation() {
  const toggleBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!toggleBtn || !mobileMenu) return;

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
    mobileMenu.classList.toggle('is-open', !isExpanded);
  });

  // Close mobile menu on Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      toggleBtn.setAttribute('aria-expanded', 'false');
      mobileMenu.classList.remove('is-open');
      toggleBtn.focus();
    }
  });
}

/**
 * 2. Interactive Dual-Surface Plate Inspector (product.html)
 */
function initSurfaceInspector() {
  const btnFront = document.getElementById('btn-surface-front');
  const btnBack = document.getElementById('btn-surface-back');
  const box = document.getElementById('interactive-plate-box');
  const label = document.getElementById('plate-surface-label');
  const desc = document.getElementById('plate-surface-desc');

  if (!btnFront || !btnBack || !box || !label || !desc) return;

  function setPlateSurface(side) {
    if (side === 'front') {
      box.className = 'inspector-plate clay-front-texture';
      label.textContent = 'Front Side: Smooth Friction-Free Contact Surface';
      desc.innerHTML =
        '<strong>Front Side:</strong> Ultra-smooth, uniform clay surface supports the sanitaryware base without sticking, preventing bottom cracks and alumina wash defects.';
      btnFront.setAttribute('aria-pressed', 'true');
      btnBack.setAttribute('aria-pressed', 'false');
    } else {
      box.className = 'inspector-plate clay-back-waffle';
      label.textContent = 'Back Side: Reinforced Diamond Waffle Grid';
      desc.innerHTML =
        '<strong>Back Side:</strong> Precision diamond-ribbed grid architecture increases mechanical strength and promotes uniform thermal gas flow under the setter plate.';
      btnFront.setAttribute('aria-pressed', 'false');
      btnBack.setAttribute('aria-pressed', 'true');
    }
  }

  btnFront.addEventListener('click', () => setPlateSurface('front'));
  btnBack.addEventListener('click', () => setPlateSurface('back'));
}

/**
 * 3. B2B Inquiry & Sample Request Form (contact.html)
 */
function initB2BInquiryForm() {
  const form = document.getElementById('b2b-form');

  if (!form) return;

  function getFormSummary() {
    const name = document.getElementById('f-name')?.value.trim() || '';
    const company = document.getElementById('f-company')?.value.trim() || '';
    const role = document.getElementById('f-role')?.value.trim() || '';
    const email = document.getElementById('f-email')?.value.trim() || '';
    const message = document.getElementById('f-message')?.value.trim() || '';
    const checkedSizes =
      Array.from(document.querySelectorAll('input[name="size"]:checked'))
        .map((cb) => cb.value)
        .join(', ') || 'Not specified';
    const checkedThicknesses =
      Array.from(document.querySelectorAll('input[name="thickness"]:checked'))
        .map((cb) => cb.value)
        .join(', ') || 'Not specified';

    return {
      name,
      company,
      role,
      email,
      checkedSizes,
      checkedThicknesses,
      message,
      text: `Hello R.K. Tech Ceramic Lab,\n\nNew Website Inquiry:\n• Name: ${name}\n• Company: ${company}\n• Designation: ${role || 'N/A'}\n• Email: ${email}\n• Interested Sizes: ${checkedSizes}\n• Thickness: ${checkedThicknesses}\n• Details: ${message || 'Requesting trial sample / quotation.'}`
    };
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = getFormSummary();
    const subject = `Setter Plate Inquiry from ${data.company} (${data.name})`;
    const mailtoUrl = `mailto:rktechceramic@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(data.text)}`;
    window.location.href = mailtoUrl;
  });
}

/**
 * 4. Back-to-Top Button
 */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (!backToTopBtn) return;

  window.addEventListener(
    'scroll',
    () => {
      if (window.scrollY > 360) {
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
      }
    },
    { passive: true }
  );

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/**
 * 5. Animated Section Reveals on Scroll
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (!revealElements.length) return;

  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach((el) => observer.observe(el));
}
