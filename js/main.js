const WHATSAPP_NUMBER = '918423402108';
const BUSINESS_NAME = 'Glen service centre Ahmedabad & Gandhinagar';

/* Mobile drawer toggle */
const menuButton = document.querySelector('.menu-toggle');
const mobileDrawer = document.querySelector('#mobile-drawer');

function closeMenu() {
  if (!menuButton || !mobileDrawer) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  mobileDrawer.classList.remove('open');
}

if (menuButton && mobileDrawer) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    mobileDrawer.classList.toggle('open', !isOpen);
  });

  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileDrawer.classList.contains('open')) {
      closeMenu();
      menuButton.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (
      mobileDrawer.classList.contains('open') &&
      !mobileDrawer.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeMenu();
    }
  });
}

/* Pill Navbar active state + scroll spy */
const pillLinks = Array.from(document.querySelectorAll('.nav-pill-track a[href^="#"]'));
const observedSections = pillLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

function setActivePill(id) {
  pillLinks.forEach((link) => {
    link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
  });
}

pillLinks.forEach((link) => {
  link.addEventListener('click', () => {
    const targetId = (link.getAttribute('href') || '').replace('#', '');
    if (targetId) setActivePill(targetId);
  });
});

if ('IntersectionObserver' in window && observedSections.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target?.id) {
        setActivePill(visible[0].target.id);
      }
    },
    { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
  );
  observedSections.forEach((section) => observer.observe(section));
}

/* Dynamic copyright year & date min */
const yearEl = document.querySelector('#year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

const dateInput = document.querySelector('#book-date');
if (dateInput) {
  const now = new Date();
  const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  dateInput.min = localToday;
}

/* Inline footer phone copy button */
const copyPhoneBtn = document.querySelector('#copy-phone-btn');
if (copyPhoneBtn) {
  copyPhoneBtn.addEventListener('click', async () => {
    const text = copyPhoneBtn.getAttribute('data-copy-text') || '+91 84234 02108';
    try {
      await navigator.clipboard.writeText(text);
      copyPhoneBtn.textContent = 'Copied';
      setTimeout(() => {
        copyPhoneBtn.textContent = 'Copy';
      }, 2000);
    } catch {
      copyPhoneBtn.textContent = 'Failed';
    }
  });
}

/* Booking form & pre-fill helpers */
const bookingForm = document.querySelector('#booking-form');
const nameInput = document.querySelector('#book-name');
const phoneInput = document.querySelector('#book-phone');
const applianceSelect = document.querySelector('#book-appliance');
const issueSelect = document.querySelector('#book-issue');
const areaInput = document.querySelector('#book-area');
const slotSelect = document.querySelector('#book-slot');
const detailsInput = document.querySelector('#book-details');
const contextNote = document.querySelector('#form-context-note');
const errorBox = document.querySelector('#form-error');
const resultBox = document.querySelector('#quote-result');
const previewBox = document.querySelector('#quote-preview');
const openWaLink = document.querySelector('#open-whatsapp-link');
const copyBtn = document.querySelector('#copy-quote-btn');
const applianceChips = document.querySelectorAll('[data-appliance-chip]');

function syncApplianceChips(value) {
  applianceChips.forEach((chip) => {
    const matches = chip.getAttribute('data-appliance-chip') === value;
    chip.setAttribute('aria-pressed', String(matches));
  });
}

function scrollToContact(focusEl) {
  const contactSection = document.querySelector('#contact');
  if (contactSection) {
    contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (focusEl) {
    setTimeout(() => focusEl.focus({ preventScroll: true }), 260);
  }
}

applianceChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const value = chip.getAttribute('data-appliance-chip') || '';
    const isPressed = chip.getAttribute('aria-pressed') === 'true';
    if (isPressed) {
      chip.setAttribute('aria-pressed', 'false');
      if (applianceSelect) applianceSelect.value = '';
    } else {
      syncApplianceChips(value);
      if (applianceSelect) applianceSelect.value = value;
    }
  });
});

if (applianceSelect) {
  applianceSelect.addEventListener('change', () => {
    syncApplianceChips(applianceSelect.value);
  });
}

document.querySelectorAll('[data-select-appliance]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const appliance = btn.getAttribute('data-select-appliance') || '';
    const issue = btn.getAttribute('data-select-issue') || '';

    if (applianceSelect && appliance) {
      applianceSelect.value = appliance;
      syncApplianceChips(appliance);
    }
    if (issueSelect && issue) {
      issueSelect.value = issue;
    }
    if (contextNote && appliance) {
      contextNote.textContent = issue
        ? `Pre-selected: ${appliance} (${issue}). Complete your details below.`
        : `Pre-selected: ${appliance}. Complete the remaining details below.`;
    }
    scrollToContact(nameInput);
  });
});

const areaButtons = document.querySelectorAll('[data-area-pick]');
areaButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const selectedArea = btn.getAttribute('data-area-pick') || '';
    areaButtons.forEach((other) => other.classList.remove('active'));
    btn.classList.add('active');

    if (areaInput) areaInput.value = selectedArea;
    if (contextNote && selectedArea) {
      contextNote.textContent = `Area set to ${selectedArea}. Add your appliance issue and mobile number.`;
    }
    scrollToContact(nameInput);
  });
});

function buildWhatsAppUrl(lines) {
  const message = lines.filter(Boolean).join('\n');
  return {
    message,
    url: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
  };
}

if (bookingForm) {
  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = (nameInput?.value || '').trim();
    const phone = (phoneInput?.value || '').trim();
    const appliance = (applianceSelect?.value || '').trim();
    const issue = (issueSelect?.value || '').trim();
    const area = (areaInput?.value || '').trim();
    const date = (dateInput?.value || '').trim();
    const slot = (slotSelect?.value || '').trim();
    const details = (detailsInput?.value || '').trim();
    const digitsOnly = phone.replace(/\D/g, '');

    let validationError = '';
    if (!name) {
      validationError = 'Please enter your name.';
      nameInput?.focus();
    } else if (digitsOnly.length < 10) {
      validationError = 'Please enter a valid 10-digit mobile number.';
      phoneInput?.focus();
    } else if (!appliance) {
      validationError = 'Please select your appliance above.';
      document.querySelector('[data-appliance-chip]')?.focus();
    } else if (!issue) {
      validationError = 'Please select the issue or service needed.';
      issueSelect?.focus();
    } else if (!area) {
      validationError = 'Please enter your area, society, or landmark.';
      areaInput?.focus();
    }

    if (validationError) {
      if (errorBox) {
        errorBox.textContent = validationError;
        errorBox.hidden = false;
      }
      return;
    }

    if (errorBox) {
      errorBox.hidden = true;
      errorBox.textContent = '';
    }

    const { message, url } = buildWhatsAppUrl([
      `Hello ${BUSINESS_NAME}, I would like to book a doorstep service visit.`,
      '',
      `Name: ${name}`,
      `Mobile: ${phone}`,
      `Appliance: ${appliance}`,
      `Issue / Service: ${issue}`,
      `Area / Address: ${area}`,
      date ? `Preferred date: ${date}` : '',
      slot ? `Preferred slot: ${slot}` : '',
      details ? `Notes: ${details}` : ''
    ]);

    if (previewBox && openWaLink && resultBox) {
      previewBox.textContent = message;
      openWaLink.href = url;
      resultBox.hidden = false;
    }

    window.open(url, '_blank', 'noopener,noreferrer');
  });
}

if (copyBtn && previewBox) {
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(previewBox.textContent || '');
      copyBtn.textContent = 'Copied';
      setTimeout(() => {
        copyBtn.textContent = 'Copy message';
      }, 2000);
    } catch {
      copyBtn.textContent = 'Copy failed';
    }
  });
}
