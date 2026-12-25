const WHATSAPP_NUMBER = '918755688951';
const CENTRE_NAME = 'Sevak Nasha Mukti Kendra Agra';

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

/* Inline footer phone copy button */
const copyPhoneBtn = document.querySelector('#copy-phone-btn');
if (copyPhoneBtn) {
  copyPhoneBtn.addEventListener('click', async () => {
    const text = copyPhoneBtn.getAttribute('data-copy-text') || '+91 87556 88951';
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

/* Confidential enquiry form & pre-fill helpers */
const enquiryForm = document.querySelector('#enquiry-form');
const nameInput = document.querySelector('#enquiry-name');
const phoneInput = document.querySelector('#enquiry-phone');
const supportInput = document.querySelector('#enquiry-support');
const issueSelect = document.querySelector('#enquiry-issue');
const areaInput = document.querySelector('#enquiry-area');
const forSelect = document.querySelector('#enquiry-for');
const timeSelect = document.querySelector('#enquiry-time');
const notesInput = document.querySelector('#enquiry-notes');
const contextNote = document.querySelector('#form-context-note');
const errorBox = document.querySelector('#form-error');
const resultBox = document.querySelector('#enquiry-result');
const previewBox = document.querySelector('#enquiry-preview');
const openWaLink = document.querySelector('#open-whatsapp-link');
const copyBtn = document.querySelector('#copy-enquiry-btn');
const supportChips = document.querySelectorAll('[data-support-chip]');

function syncSupportChips(value) {
  supportChips.forEach((chip) => {
    const matches = chip.getAttribute('data-support-chip') === value;
    chip.setAttribute('aria-pressed', String(matches));
  });
  if (supportInput) {
    supportInput.value = value || '';
  }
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

supportChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const value = chip.getAttribute('data-support-chip') || '';
    const isPressed = chip.getAttribute('aria-pressed') === 'true';
    syncSupportChips(isPressed ? '' : value);
  });
});

document.querySelectorAll('[data-select-support]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const support = btn.getAttribute('data-select-support') || '';
    const issue = btn.getAttribute('data-select-issue') || '';

    if (support) {
      syncSupportChips(support);
    }
    if (issueSelect && issue) {
      issueSelect.value = issue;
    }
    if (contextNote && support) {
      contextNote.textContent = issue
        ? `Selected: ${support}. Complete your contact details to open WhatsApp.`
        : `Selected: ${support}. Complete your details below.`;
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
      contextNote.textContent = `Area set to ${selectedArea}. Add your details to start a private WhatsApp chat.`;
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

if (enquiryForm) {
  enquiryForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = (nameInput?.value || '').trim();
    const phone = (phoneInput?.value || '').trim();
    const support = (supportInput?.value || '').trim();
    const issue = (issueSelect?.value || '').trim();
    const area = (areaInput?.value || '').trim();
    const forWhom = (forSelect?.value || '').trim();
    const time = (timeSelect?.value || '').trim();
    const notes = (notesInput?.value || '').trim();
    const digitsOnly = phone.replace(/\D/g, '');

    let validationError = '';
    if (!support) {
      validationError = 'Please select the type of support needed above.';
      document.querySelector('[data-support-chip]')?.focus();
    } else if (!name) {
      validationError = 'Please enter your name or initials.';
      nameInput?.focus();
    } else if (digitsOnly.length < 10) {
      validationError = 'Please enter a valid 10-digit mobile number.';
      phoneInput?.focus();
    } else if (!issue) {
      validationError = 'Please choose how we can help.';
      issueSelect?.focus();
    } else if (!area) {
      validationError = 'Please enter your city or locality.';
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
      `Hello ${CENTRE_NAME}, I would like confidential guidance regarding de-addiction support.`,
      '',
      `Name: ${name}`,
      `Mobile: ${phone}`,
      `Enquiring for: ${forWhom}`,
      `Support type: ${support}`,
      `Requirement: ${issue}`,
      `City / Locality: ${area}`,
      time ? `Preferred time: ${time}` : '',
      notes ? `Note: ${notes}` : ''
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
