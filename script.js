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

const heroForm = document.querySelector('#hero-quote-form');
const heroFromInput = document.querySelector('#hero-from');
const heroToInput = document.querySelector('#hero-to');
const heroServiceSelect = document.querySelector('#hero-service');
const heroPhoneInput = document.querySelector('#hero-phone');
const heroMoveSizeInput = document.querySelector('#hero-move-size');
const heroErrorBox = document.querySelector('#hero-error');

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

function wireMoveSizeChips(selector, hiddenInput) {
  const chips = document.querySelectorAll(selector);
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const value = chip.getAttribute('data-move-size') || chip.getAttribute('data-hero-size') || '';
      const isPressed = chip.getAttribute('aria-pressed') === 'true';
      chips.forEach((other) => other.setAttribute('aria-pressed', 'false'));
      if (isPressed) {
        if (hiddenInput) hiddenInput.value = '';
      } else {
        chip.setAttribute('aria-pressed', 'true');
        if (hiddenInput) hiddenInput.value = value;
      }
    });
  });
}

wireMoveSizeChips('[data-move-size]', moveSizeInput);
wireMoveSizeChips('[data-hero-size]', heroMoveSizeInput);

function buildWhatsAppUrl(lines) {
  const message = lines.filter(Boolean).join('\n');
  return {
    message,
    url: `https://wa.me/919599848914?text=${encodeURIComponent(message)}`
  };
}

if (heroForm) {
  heroForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const from = (heroFromInput?.value || '').trim();
    const to = (heroToInput?.value || '').trim();
    const service = (heroServiceSelect?.value || '').trim();
    const phone = (heroPhoneInput?.value || '').trim();
    const moveSize = (heroMoveSizeInput?.value || '').trim();
    const digitsOnly = phone.replace(/\D/g, '');

    let err = '';
    if (!from || !to) {
      err = 'Please enter both pickup and drop locations.';
      (!from ? heroFromInput : heroToInput)?.focus();
    } else if (digitsOnly.length < 10) {
      err = 'Please enter a valid 10-digit mobile number.';
      heroPhoneInput?.focus();
    }

    if (err) {
      if (heroErrorBox) {
        heroErrorBox.textContent = err;
        heroErrorBox.hidden = false;
      }
      return;
    }

    if (heroErrorBox) {
      heroErrorBox.hidden = true;
      heroErrorBox.textContent = '';
    }

    const { url } = buildWhatsAppUrl([
      'Hello KD Movers and Packers, I would like a moving quote.',
      '',
      `Phone: ${phone}`,
      `Move type / service: ${service}`,
      moveSize ? `Move size: ${moveSize}` : '',
      `Moving from: ${from}`,
      `Moving to: ${to}`
    ]);

    window.open(url, '_blank', 'noopener,noreferrer');
  });
}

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

    const { message, url } = buildWhatsAppUrl([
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
