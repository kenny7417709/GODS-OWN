/* =========================================================
   Coca-Cola site — shared behaviour for every page
   Each module checks its elements exist, so this file is
   safe to include on all pages (index + subpages).
   ========================================================= */

/* ─── Navbar: solid background once the page is scrolled ─── */
const nav = document.getElementById('nav');
if (nav) {
  const syncNav = () => nav.classList.toggle('scrolled', window.scrollY > 80);
  window.addEventListener('scroll', syncNav, { passive: true });
  syncNav();
}

/* ─── Mobile menu ─── */
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const productModal = document.getElementById('productModal');

const menuIsOpen = () => hamburger && hamburger.classList.contains('active');

const closeMenu = () => {
  if (!menuIsOpen()) return;
  hamburger.classList.remove('active');
  navLinks.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
  if (!productModal || !productModal.classList.contains('open')) {
    document.body.style.overflow = '';
  }
};

const openMenu = () => {
  hamburger.classList.add('active');
  navLinks.classList.add('active');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
};

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    menuIsOpen() ? closeMenu() : openMenu();
  });
  hamburger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      menuIsOpen() ? closeMenu() : openMenu();
    }
  });
  // Following a link always dismisses the overlay
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
  // Close the menu if the viewport grows past the mobile breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) closeMenu();
  });
}

/* ─── Product modal (index.html / products.html) ─── */
if (productModal) {
  const modalImg = document.getElementById('modalImg');
  const modalTag = document.getElementById('modalTag');
  const modalTitle = document.getElementById('modalTitle');
  const modalFacts = document.getElementById('modalFacts');
  const modalDesc = document.getElementById('modalDesc');
  const modalClose = document.getElementById('modalClose');
  let lastFocused = null;

  const openModal = (card) => {
    const img = card.querySelector('img');
    lastFocused = document.activeElement;
    modalImg.src = img.src;
    modalImg.alt = img.alt;
    modalTag.textContent = card.dataset.tag;
    modalTitle.textContent = card.dataset.name;
    modalFacts.innerHTML = '';
    (card.dataset.facts || '').split('|').forEach((fact) => {
      if (!fact) return;
      const chip = document.createElement('span');
      chip.textContent = fact;
      modalFacts.appendChild(chip);
    });
    modalDesc.textContent = card.dataset.desc;
    productModal.classList.add('open');
    productModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  };

  const closeModal = () => {
    productModal.classList.remove('open');
    productModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  };

  document.querySelectorAll('.product-card').forEach((card) => {
    card.addEventListener('click', () => openModal(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(card);
      }
    });
  });
  modalClose.addEventListener('click', closeModal);
  document.getElementById('modalBackdrop').addEventListener('click', closeModal);
  document.getElementById('modalCta').addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && productModal.classList.contains('open')) closeModal();
  });

  // Keep keyboard focus inside the modal while it's open
  productModal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !productModal.classList.contains('open')) return;
    const focusables = productModal.querySelectorAll('button:not([tabindex="-1"]), a[href]');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
} else {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* ─── Product filters (products.html) ─── */
const filterButtons = document.querySelectorAll('[data-filter]');
if (filterButtons.length) {
  const cards = document.querySelectorAll('.products-grid .product-card');
  const empty = document.querySelector('.filter-empty');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filter = btn.dataset.filter;
      let shown = 0;
      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
        if (match) shown++;
      });
      if (empty) empty.style.display = shown ? 'none' : 'block';
    });
  });
}

/* ─── FAQ accordion (contact.html) ─── */
document.querySelectorAll('.faq-q').forEach((question) => {
  question.addEventListener('click', () => {
    const item = question.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach((openItem) => {
      openItem.classList.remove('open');
      openItem.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });
    if (!wasOpen) {
      item.classList.add('open');
      question.setAttribute('aria-expanded', 'true');
    }
  });
});

/* ─── Contact form validation (contact.html) ─── */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const success = contactForm.querySelector('.form-success');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;

    contactForm.querySelectorAll('.field[data-required]').forEach((field) => {
      const input = field.querySelector('input, select, textarea');
      const value = input.value.trim();
      let valid = value !== '';
      if (valid && input.type === 'email') {
        valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      }
      field.classList.toggle('error', !valid);
      if (!valid && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      if (success) success.classList.remove('show');
      return;
    }

    contactForm.reset();
    if (success) success.classList.add('show');
    success && success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // Clear a field's error state as soon as the user edits it
  contactForm.querySelectorAll('.field input, .field select, .field textarea').forEach((input) => {
    input.addEventListener('input', () => {
      input.closest('.field').classList.remove('error');
    });
  });
}

/* ─── Registration form (register.html) ─── */
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  const success = registerForm.querySelector('.form-success');
  const pw = document.getElementById('regPassword');
  const confirmPw = document.getElementById('regConfirm');
  const pwFill = document.getElementById('pwFill');
  const pwLabel = document.getElementById('pwLabel');

  // ── live password strength meter ──
  const strengthOf = (value) => {
    let score = 0;
    if (value.length >= 8) score++;
    if (value.length >= 12) score++;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    return score;
  };

  const LEVELS = [
    { width: '0%',   color: '#dc2626', label: 'Use 8+ characters with a mix of letters and numbers' },
    { width: '25%',  color: '#dc2626', label: 'Weak password' },
    { width: '50%',  color: '#f59e0b', label: 'Fair password' },
    { width: '75%',  color: '#16a34a', label: 'Good password' },
    { width: '100%', color: '#16a34a', label: 'Strong password' },
    { width: '100%', color: '#16a34a', label: 'Excellent password' }
  ];

  const updateStrength = () => {
    const value = pw.value;
    const level = value ? LEVELS[Math.max(1, Math.min(strengthOf(value), 5))] : LEVELS[0];
    pwFill.style.width = value ? level.width : '0%';
    pwFill.style.background = level.color;
    pwLabel.textContent = level.label;
    pwLabel.style.color = value ? level.color : '';
  };

  // ── validation on submit ──
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;

    registerForm.querySelectorAll('.field[data-required]').forEach((field) => {
      const input = field.querySelector('input, select, textarea');
      const slot = field.querySelector('.field-error');
      let message = '';

      if (input.type === 'checkbox') {
        if (!input.checked) message = 'Please accept the terms to continue.';
      } else {
        const value = input.value.trim();
        if (!value) {
          message = field.dataset.requiredMessage || 'Please fill in this field.';
        } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          message = 'Please enter a valid email address.';
        } else if (input.id === 'regPassword' && value.length < 8) {
          message = 'Password must be at least 8 characters.';
        } else if (input.id === 'regConfirm' && value !== pw.value) {
          message = "Passwords don't match.";
        }
      }

      field.classList.toggle('error', !!message);
      if (message && slot) slot.textContent = message;
      if (message && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      if (success) success.classList.remove('show');
      return;
    }

    registerForm.reset();
    updateStrength();
    if (success) {
      success.classList.add('show');
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  // ── clear errors as the user types, keep strength in sync ──
  registerForm.querySelectorAll('.field input, .field select, .field textarea').forEach((input) => {
    const clear = () => input.closest('.field').classList.remove('error');
    input.addEventListener('input', clear);
    input.addEventListener('change', clear);
  });
  if (pw) pw.addEventListener('input', updateStrength);
  if (confirmPw) confirmPw.addEventListener('input', () => {
    if (confirmPw.value === pw.value) confirmPw.closest('.field').classList.remove('error');
  });
  updateStrength();
}

/* ─── Show / hide password toggles (register.html) ─── */
document.querySelectorAll('.pw-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    if (!input) return;

    const start = input.selectionStart;
    const end = input.selectionEnd;
    const willShow = input.type === 'password';

    input.type = willShow ? 'text' : 'password';
    btn.textContent = willShow ? 'Hide' : 'Show';
    btn.setAttribute('aria-pressed', String(willShow));
    btn.setAttribute('aria-label', willShow ? 'Hide password' : 'Show password');

    // Keep the caret where the user left it
    try {
      input.focus({ preventScroll: true });
      if (willShow && start != null) input.setSelectionRange(start, end);
    } catch (e) { /* selection APIs unavailable */ }
  });
});

/* ─── Animated goal bars (sustainability.html) ─── */
const goalFills = document.querySelectorAll('.goal-fill');
if (goalFills.length) {
  const fill = (el) => { el.style.width = el.dataset.value || '0%'; };
  if ('IntersectionObserver' in window) {
    const goalObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          fill(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    goalFills.forEach((el) => goalObserver.observe(el));
  } else {
    goalFills.forEach(fill);
  }
}

/* ─── Order page (order.html) ─── */
const orderForm = document.getElementById('orderForm');
if (orderForm) {
  const summaryItems = document.getElementById('summaryItems');
  const subtotalEl = document.getElementById('sumSubtotal');
  const deliveryEl = document.getElementById('sumDelivery');
  const totalEl = document.getElementById('sumTotal');
  const itemsError = document.getElementById('itemsError');
  const success = orderForm.querySelector('.form-success');
  const FREE_DELIVERY_AT = 25000;
  const DELIVERY_FEE = 2500;

  const money = (n) => '₦' + n.toLocaleString('en-NG', { maximumFractionDigits: 2 });

  const rows = () => Array.from(orderForm.querySelectorAll('.order-item')).map((item) => ({
    name: item.dataset.name,
    price: parseFloat(item.dataset.price),
    qty: Math.min(99, Math.max(0, parseInt(item.querySelector('.qty input').value, 10) || 0)),
    el: item
  }));

  const updateSummary = () => {
    let subtotal = 0;
    const lines = [];
    rows().forEach((row) => {
      row.el.classList.toggle('selected', row.qty > 0);
      if (!row.qty) return;
      const lineTotal = row.price * row.qty;
      subtotal += lineTotal;
      const line = document.createElement('div');
      line.className = 'summary-line';
      const label = document.createElement('span');
      label.textContent = row.name + ' × ' + row.qty;
      const amount = document.createElement('span');
      amount.textContent = money(lineTotal);
      line.append(label, amount);
      lines.push(line);
    });

    summaryItems.innerHTML = '';
    if (lines.length) {
      lines.forEach((line) => summaryItems.appendChild(line));
    } else {
      const empty = document.createElement('p');
      empty.className = 'summary-empty';
      empty.textContent = 'No items yet — add a drink to get started.';
      summaryItems.appendChild(empty);
    }

    const delivery = subtotal === 0 ? 0 : (subtotal >= FREE_DELIVERY_AT ? 0 : DELIVERY_FEE);
    subtotalEl.textContent = money(subtotal);
    deliveryEl.textContent = subtotal === 0 ? '—' : (delivery === 0 ? 'FREE' : money(delivery));
    totalEl.textContent = money(subtotal + delivery);
    if (lines.length && itemsError) itemsError.classList.remove('show');
  };

  // quantity steppers
  orderForm.querySelectorAll('.qty-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.closest('.qty').querySelector('input');
      const current = parseInt(input.value, 10) || 0;
      const next = btn.dataset.action === 'inc' ? current + 1 : current - 1;
      input.value = Math.min(99, Math.max(0, next));
      updateSummary();
    });
  });
  orderForm.querySelectorAll('.qty input').forEach((input) => {
    input.addEventListener('input', updateSummary);
    input.addEventListener('change', () => {
      let value = parseInt(input.value, 10);
      if (isNaN(value) || value < 0) value = 0;
      if (value > 99) value = 99;
      input.value = value;
      updateSummary();
    });
  });

  // clear field errors while typing
  orderForm.querySelectorAll('.field input, .field textarea').forEach((input) => {
    input.addEventListener('input', () => input.closest('.field').classList.remove('error'));
  });

  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;

    const hasItems = rows().some((row) => row.qty > 0);
    itemsError.classList.toggle('show', !hasItems);
    if (!hasItems) firstInvalid = orderForm.querySelector('.qty input');

    orderForm.querySelectorAll('.field[data-required]').forEach((field) => {
      const input = field.querySelector('input, textarea');
      const value = input.value.trim();
      let message = '';
      if (!value) {
        message = field.dataset.requiredMessage || 'Please fill in this field.';
      } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message = 'Please enter a valid email address.';
      } else if (input.id === 'orderPhone' && value.replace(/\D/g, '').length < 7) {
        message = 'Please enter a valid phone number.';
      }
      field.classList.toggle('error', !!message);
      if (message && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      if (success) success.classList.remove('show');
      return;
    }

    const reference = 'COKE-' + Math.floor(10000 + Math.random() * 90000);
    orderForm.reset();
    updateSummary();
    if (success) {
      success.innerHTML = '';
      success.append(
        document.createTextNode('✓ Order placed! Your reference is '),
        Object.assign(document.createElement('strong'), { textContent: '#' + reference }),
        document.createTextNode(" — we've emailed you the confirmation.")
      );
      success.classList.add('show');
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  updateSummary();
}

/* ─── Bulk order page (bulk-order.html) ─── */
const bulkForm = document.getElementById('bulkForm');
if (bulkForm) {
  const bulkSummaryItems = document.getElementById('bulkSummaryItems');
  const bulkSubtotalEl = document.getElementById('bulkSubtotal');
  const bulkDiscountEl = document.getElementById('bulkDiscount');
  const bulkDiscountLabelEl = document.getElementById('bulkDiscountLabel');
  const bulkDeliveryEl = document.getElementById('bulkDelivery');
  const bulkTotalEl = document.getElementById('bulkTotal');
  const bulkItemsError = document.getElementById('bulkItemsError');
  const bulkSuccess = bulkForm.querySelector('.bulk-success');
  const FREE_DELIVERY_AT = 100000;
  const DELIVERY_FEE = 5000;

  const money = (n) => '₦' + n.toLocaleString('en-NG', { maximumFractionDigits: 2 });

  const discountTiers = [
    { min: 100, max: 249, percent: 5, label: 'Volume (5% off)' },
    { min: 250, max: 499, percent: 10, label: 'Wholesale (10% off)' },
    { min: 500, max: Infinity, percent: 15, label: 'Distributor (15% off)' }
  ];

  const bulkRows = () => Array.from(bulkForm.querySelectorAll('.bulk-item')).map((item) => ({
    name: item.dataset.name,
    price: parseFloat(item.dataset.price),
    qty: Math.min(999, Math.max(0, parseInt(item.querySelector('.bulk-qty input').value, 10) || 0)),
    el: item
  }));

  const tierFor = (totalQty) => {
    for (const tier of discountTiers) {
      if (totalQty >= tier.min && totalQty <= tier.max) return tier;
    }
    return null;
  };

  const updateBulkSummary = () => {
    let subtotal = 0;
    let totalQty = 0;
    const lines = [];
    bulkRows().forEach((row) => {
      row.el.classList.toggle('selected', row.qty > 0);
      if (!row.qty) return;
      const lineTotal = row.price * row.qty;
      subtotal += lineTotal;
      totalQty += row.qty;
      const line = document.createElement('div');
      line.className = 'summary-line';
      const label = document.createElement('span');
      label.textContent = row.name + ' × ' + row.qty;
      const amount = document.createElement('span');
      amount.textContent = money(lineTotal);
      line.append(label, amount);
      lines.push(line);
    });

    bulkSummaryItems.innerHTML = '';
    if (lines.length) {
      lines.forEach((line) => bulkSummaryItems.appendChild(line));
    } else {
      const empty = document.createElement('p');
      empty.className = 'summary-empty';
      empty.textContent = 'No items yet — add a drink to get started.';
      bulkSummaryItems.appendChild(empty);
    }

    const tier = tierFor(totalQty);
    const discountPercent = tier ? tier.percent : 0;
    const discountAmount = Math.round(subtotal * (discountPercent / 100));
    const discountedSubtotal = subtotal - discountAmount;
    const delivery = discountedSubtotal === 0 ? 0 : (discountedSubtotal >= FREE_DELIVERY_AT ? 0 : DELIVERY_FEE);
    const total = discountedSubtotal + delivery;

    bulkSubtotalEl.textContent = money(subtotal);
    if (discountPercent > 0) {
      bulkDiscountLabelEl.textContent = tier.label;
      bulkDiscountEl.textContent = '-' + money(discountAmount);
      bulkDiscountEl.style.color = 'var(--red)';
      bulkDiscountEl.style.fontWeight = '700';
    } else {
      bulkDiscountLabelEl.textContent = 'Bulk discount';
      bulkDiscountEl.textContent = '—';
      bulkDiscountEl.style.color = '';
      bulkDiscountEl.style.fontWeight = '';
    }
    bulkDeliveryEl.textContent = discountedSubtotal === 0 ? '—' : (delivery === 0 ? 'FREE' : money(delivery));
    bulkTotalEl.textContent = money(total);
    if (lines.length && bulkItemsError) bulkItemsError.classList.remove('show');
  };

  // quantity steppers
  bulkForm.querySelectorAll('.qty-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.closest('.bulk-qty').querySelector('input');
      const current = parseInt(input.value, 10) || 0;
      const next = btn.dataset.action === 'inc' ? current + 1 : current - 1;
      input.value = Math.min(999, Math.max(0, next));
      updateBulkSummary();
    });
  });
  bulkForm.querySelectorAll('.bulk-qty input').forEach((input) => {
    input.addEventListener('input', updateBulkSummary);
    input.addEventListener('change', () => {
      let value = parseInt(input.value, 10);
      if (isNaN(value) || value < 0) value = 0;
      if (value > 999) value = 999;
      input.value = value;
      updateBulkSummary();
    });
  });

  // clear field errors while typing
  bulkForm.querySelectorAll('.field input, .field textarea').forEach((input) => {
    input.addEventListener('input', () => input.closest('.field').classList.remove('error'));
  });

  bulkForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;

    const hasItems = bulkRows().some((row) => row.qty > 0);
    bulkItemsError.classList.toggle('show', !hasItems);
    if (!hasItems) firstInvalid = bulkForm.querySelector('.bulk-qty input');

    bulkForm.querySelectorAll('.field[data-required]').forEach((field) => {
      const input = field.querySelector('input, textarea');
      const value = input.value.trim();
      let message = '';
      if (!value) {
        message = field.dataset.requiredMessage || 'Please fill in this field.';
      } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message = 'Please enter a valid email address.';
      } else if (input.id === 'bulkPhone' && value.replace(/\D/g, '').length < 7) {
        message = 'Please enter a valid phone number.';
      }
      field.classList.toggle('error', !!message);
      if (message && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      if (bulkSuccess) bulkSuccess.classList.remove('show');
      return;
    }

    const reference = 'BULK-' + Math.floor(10000 + Math.random() * 90000);
    bulkForm.reset();
    updateBulkSummary();
    if (bulkSuccess) {
      bulkSuccess.innerHTML = '';
      bulkSuccess.append(
        document.createTextNode('✓ Bulk order placed! Your reference is '),
        Object.assign(document.createElement('strong'), { textContent: '#' + reference }),
        document.createTextNode(" — our wholesale team will contact you to confirm delivery.")
      );
      bulkSuccess.classList.add('show');
      bulkSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  updateBulkSummary();
}

/* ─── Scroll reveal ─── */
const reveals = document.querySelectorAll('.reveal');
if (reveals.length) {
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }
}
