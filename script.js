const menuButton = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');

function closeMenu() {
  if (!menuButton || !mainNav) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  mainNav.classList.remove('open');
}

if (menuButton && mainNav) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    mainNav.classList.toggle('open', !isOpen);
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mainNav.classList.contains('open')) {
      closeMenu();
      menuButton.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (
      mainNav.classList.contains('open') &&
      !mainNav.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeMenu();
    }
  });
}

const yearEl = document.querySelector('#year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

const dateInput = document.querySelector('#quote-date');
if (dateInput) {
  const now = new Date();
  const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  dateInput.min = localToday;
}

const quoteForm = document.querySelector('#quote-form');
const serviceSelect = document.querySelector('#quote-service');
const fromInput = document.querySelector('#quote-from');
const toInput = document.querySelector('#quote-to');
const nameInput = document.querySelector('#quote-name');
const phoneInput = document.querySelector('#quote-phone');
const moveSizeInput = document.querySelector('#quote-move-size');
const contextNote = document.querySelector('#form-context-note');
const errorBox = document.querySelector('#form-error');
const resultBox = document.querySelector('#quote-result');
const previewBox = document.querySelector('#quote-preview');
const openWaLink = document.querySelector('#open-whatsapp-link');
const copyBtn = document.querySelector('#copy-quote-btn');

function scrollToQuote(focusEl) {
  const quoteSection = document.querySelector('#quote');
  if (quoteSection) {
    quoteSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (focusEl) {
    setTimeout(() => focusEl.focus({ preventScroll: true }), 260);
  }
}

document.querySelectorAll('[data-select-service]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const selected = btn.getAttribute('data-select-service');
    if (serviceSelect && selected) {
      serviceSelect.value = selected;
    }
    if (contextNote && selected) {
      contextNote.textContent = `Pre-selected service: ${selected}. Complete your route below.`;
    }
    scrollToQuote(nameInput);
  });
});

const routeChips = document.querySelectorAll('[data-route-from]');
routeChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const fromVal = chip.getAttribute('data-route-from') || '';
    const toVal = chip.getAttribute('data-route-to') || '';

    routeChips.forEach((other) => other.classList.remove('active'));
    chip.classList.add('active');

    if (fromInput) fromInput.value = fromVal;
    if (toInput) toInput.value = toVal;
    if (contextNote) {
      contextNote.textContent = toVal
        ? `Route set to ${fromVal} -> ${toVal}. Add your contact details to continue.`
        : `Pickup set to ${fromVal}. Enter your destination city below.`;
    }

    scrollToQuote(toVal ? nameInput : toInput);
  });
});

const sizeChips = document.querySelectorAll('[data-move-size]');
sizeChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const value = chip.getAttribute('data-move-size') || '';
    const isPressed = chip.getAttribute('aria-pressed') === 'true';

    sizeChips.forEach((other) => other.setAttribute('aria-pressed', 'false'));
    if (isPressed) {
      if (moveSizeInput) moveSizeInput.value = '';
    } else {
      chip.setAttribute('aria-pressed', 'true');
      if (moveSizeInput) moveSizeInput.value = value;
    }
  });
});

if (quoteForm) {
  quoteForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = (nameInput?.value || '').trim();
    const phone = (phoneInput?.value || '').trim();
    const service = (serviceSelect?.value || '').trim();
    const from = (fromInput?.value || '').trim();
    const to = (toInput?.value || '').trim();
    const date = (dateInput?.value || '').trim();
    const moveSize = (moveSizeInput?.value || '').trim();
    const details = (document.querySelector('#quote-details')?.value || '').trim();

    const digitsOnly = phone.replace(/\D/g, '');
    let validationError = '';

    if (!name) {
      validationError = 'Please enter your name.';
      nameInput?.focus();
    } else if (digitsOnly.length < 10) {
      validationError = 'Please enter a valid 10-digit phone number.';
      phoneInput?.focus();
    } else if (!service) {
      validationError = 'Please select the service you need.';
      serviceSelect?.focus();
    } else if (!from || !to) {
      validationError = 'Please enter both your pickup and destination locations.';
      (!from ? fromInput : toInput)?.focus();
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

    const message = [
      'Hello KD Movers and Packers, I would like a moving quote.',
      '',
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Service: ${service}`,
      moveSize ? `Move size: ${moveSize}` : '',
      `Moving from: ${from}`,
      `Moving to: ${to}`,
      date ? `Preferred move date: ${date}` : '',
      details ? `Additional details: ${details}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = `https://wa.me/919599848914?text=${encodeURIComponent(message)}`;

    if (previewBox && openWaLink && resultBox) {
      previewBox.textContent = message;
      openWaLink.href = waUrl;
      resultBox.hidden = false;
    }

    window.open(waUrl, '_blank', 'noopener,noreferrer');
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
