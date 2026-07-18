
document.addEventListener('DOMContentLoaded', () => {

  /* ===== Menú hamburguesa ===== */
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  menuBtn.addEventListener('click', () => {
    menuBtn.classList.toggle('open');
    mobileMenu.classList.toggle('hidden');
    mobileMenu.classList.toggle('flex');
  });

  document.querySelectorAll('#mobileMenu a').forEach(link => {
    link.addEventListener('click', () => {
      menuBtn.classList.remove('open');
      mobileMenu.classList.add('hidden');
      mobileMenu.classList.remove('flex');
    });
  });

  /* ===== Modo claro / oscuro ===== */
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeToggleMobile = document.getElementById('themeToggleMobile');

  function applyTheme(theme) {
    htmlEl.classList.toggle('light', theme === 'light');
    localStorage.setItem('bytecore-theme', theme);
  }

  applyTheme(localStorage.getItem('bytecore-theme') || 'dark');

  function toggleTheme() {
    applyTheme(htmlEl.classList.contains('light') ? 'dark' : 'light');
  }

  themeToggle.addEventListener('click', toggleTheme);
  themeToggleMobile.addEventListener('click', toggleTheme);

  /* ===== Toast de notificación ===== */
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.remove('hidden');
    requestAnimationFrame(() => toast.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.classList.add('hidden'), 250);
    }, 2200);
  }

  
  let cart = [];

  const cartToggle = document.getElementById('cartToggle');
  const cartToggleMobile = document.getElementById('cartToggleMobile');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartDrawer = document.getElementById('cartDrawer');
  const closeCartBtn = document.getElementById('closeCart');
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyMsg = document.getElementById('cartEmptyMsg');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartCount = document.getElementById('cartCount');
  const cartCountMobile = document.getElementById('cartCountMobile');
  const checkoutBtn = document.getElementById('checkoutBtn');

  function openCart() {
    cartOverlay.classList.remove('hidden');
    requestAnimationFrame(() => {
      cartOverlay.classList.add('show');
      cartDrawer.classList.add('show');
    });
  }

  function closeCartDrawer() {
    cartOverlay.classList.remove('show');
    cartDrawer.classList.remove('show');
    setTimeout(() => cartOverlay.classList.add('hidden'), 300);
  }

  cartToggle.addEventListener('click', openCart);
  cartToggleMobile.addEventListener('click', openCart);
  closeCartBtn.addEventListener('click', closeCartDrawer);
  cartOverlay.addEventListener('click', closeCartDrawer);

  function findItem(name) {
    return cart.find(i => i.name === name);
  }

  function addToCart(name, price) {
    const item = findItem(name);
    if (item) {
      item.qty += 1;
    } else {
      cart.push({ name, price, qty: 1 });
    }
    renderCart();
    showToast(`"${name}" agregado al carrito`);
  }

  function changeQty(name, delta) {
    const item = findItem(name);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(i => i.name !== name);
    }
    renderCart();
  }

  function removeItem(name) {
    cart = cart.filter(i => i.name !== name);
    renderCart();
  }

  function renderCart() {
    // Contador del ícono del carrito
    const totalUnits = cart.reduce((sum, i) => sum + i.qty, 0);
    [cartCount, cartCountMobile].forEach(el => {
      el.textContent = String(totalUnits);
      el.classList.toggle('hidden', totalUnits === 0);
    });

    // Lista de productos
    cartItemsEl.innerHTML = '';
    if (cart.length === 0) {
      cartItemsEl.appendChild(cartEmptyMsg);
    } else {
      cart.forEach(item => {
        const subtotal = item.price * item.qty;
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
          <div class="cart-item-top">
            <div>
              <p class="cart-item-name">${item.name}</p>
              <p class="cart-item-unit">S/ ${item.price} c/u</p>
            </div>
            <button type="button" class="cart-remove-btn" aria-label="Quitar producto">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m-8 0l1 13a1 1 0 001 1h6a1 1 0 001-1l1-13" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
          <div class="cart-item-bottom">
            <div class="cart-qty-group">
              <button type="button" class="cart-qty-btn cart-qty-minus">−</button>
              <span class="cart-qty-value">${item.qty}</span>
              <button type="button" class="cart-qty-btn cart-qty-plus">+</button>
            </div>
            <span class="cart-item-subtotal">S/ ${subtotal}</span>
          </div>
        `;

        row.querySelector('.cart-remove-btn').addEventListener('click', () => removeItem(item.name));
        row.querySelector('.cart-qty-minus').addEventListener('click', () => changeQty(item.name, -1));
        row.querySelector('.cart-qty-plus').addEventListener('click', () => changeQty(item.name, 1));

        cartItemsEl.appendChild(row);
      });
    }

    
    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    cartTotalEl.textContent = `S/ ${total}`;
  }

  
  document.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const name = card.dataset.name;
      const price = Number(card.dataset.price);
      addToCart(name, price);
    });
  });


  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      showToast('Tu carrito está vacío');
      return;
    }
    openPaymentModal();
  });

  renderCart();

  
  const paymentOverlay = document.getElementById('paymentOverlay');
  const paymentModal = document.getElementById('paymentModal');
  const closePaymentBtn = document.getElementById('closePayment');
  const paymentTotalEl = document.getElementById('paymentTotal');

  const tabCard = document.getElementById('tabCard');
  const tabYape = document.getElementById('tabYape');
  const cardForm = document.getElementById('cardForm');
  const yapeForm = document.getElementById('yapeForm');

  function cartTotal() {
    return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  }

  function openPaymentModal() {
    paymentTotalEl.textContent = `S/ ${cartTotal()}`;
    paymentOverlay.classList.remove('hidden');
    paymentModal.classList.remove('hidden');
    requestAnimationFrame(() => {
      paymentOverlay.classList.add('show');
      paymentModal.classList.add('show');
    });
  }

  function closePaymentModal() {
    paymentOverlay.classList.remove('show');
    paymentModal.classList.remove('show');
    setTimeout(() => {
      paymentOverlay.classList.add('hidden');
      paymentModal.classList.add('hidden');
    }, 250);
    cardForm.reset();
    yapeForm.reset();
    clearAllErrors();
  }

  closePaymentBtn.addEventListener('click', closePaymentModal);
  paymentOverlay.addEventListener('click', closePaymentModal);

  // Pestañas Tarjeta / Yape
  tabCard.addEventListener('click', () => {
    tabCard.classList.add('active');
    tabYape.classList.remove('active');
    cardForm.classList.remove('hidden');
    yapeForm.classList.add('hidden');
    clearAllErrors();
  });

  tabYape.addEventListener('click', () => {
    tabYape.classList.add('active');
    tabCard.classList.remove('active');
    yapeForm.classList.remove('hidden');
    cardForm.classList.add('hidden');
    clearAllErrors();
  });

  /* ----- Utilidades de validación ----- */
  function setError(inputId, errorId, message) {
    document.getElementById(errorId).textContent = message;
    document.getElementById(inputId).classList.toggle('input-error', Boolean(message));
  }

  function clearAllErrors() {
    document.querySelectorAll('.payment-error').forEach(el => (el.textContent = ''));
    document.querySelectorAll('.payment-form .form-input').forEach(el => el.classList.remove('input-error'));
  }

  /* ----- Formato automático: número de tarjeta (0000 0000 0000 0000) ----- */
  const cardNumberInput = document.getElementById('cardNumber');
  cardNumberInput.addEventListener('input', () => {
    const digits = cardNumberInput.value.replace(/\D/g, '').slice(0, 16);
    cardNumberInput.value = digits.replace(/(.{4})/g, '$1 ').trim();
  });

  /* ----- Formato automático: vencimiento (MM/AA) ----- */
  const cardExpiryInput = document.getElementById('cardExpiry');
  cardExpiryInput.addEventListener('input', () => {
    let digits = cardExpiryInput.value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      digits = digits.slice(0, 2) + '/' + digits.slice(2);
    }
    cardExpiryInput.value = digits;
  });

  /* ----- Solo dígitos: CVV, celular Yape, código Yape ----- */
  ['cardCvv', 'yapePhone', 'yapeCode'].forEach(id => {
    const input = document.getElementById(id);
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '');
    });
  });

  /* ----- Envío del formulario de Tarjeta ----- */
  cardForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearAllErrors();

    const number = document.getElementById('cardNumber').value.replace(/\s/g, '');
    const name = document.getElementById('cardName').value.trim();
    const expiry = document.getElementById('cardExpiry').value.trim();
    const cvv = document.getElementById('cardCvv').value.trim();
    let valid = true;

    if (!/^\d{16}$/.test(number)) {
      setError('cardNumber', 'cardNumberError', 'Ingresa los 16 dígitos de la tarjeta.');
      valid = false;
    }

    if (name.length < 3 || !/^[A-Za-zÀ-ÿ\s]+$/.test(name)) {
      setError('cardName', 'cardNameError', 'Ingresa el nombre tal como aparece en la tarjeta.');
      valid = false;
    }

    const expiryMatch = expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!expiryMatch) {
      setError('cardExpiry', 'cardExpiryError', 'Formato MM/AA.');
      valid = false;
    } else {
      const month = Number(expiryMatch[1]);
      const year = Number('20' + expiryMatch[2]);
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      const expired = year < currentYear || (year === currentYear && month < currentMonth);
      if (month < 1 || month > 12) {
        setError('cardExpiry', 'cardExpiryError', 'Mes inválido.');
        valid = false;
      } else if (expired) {
        setError('cardExpiry', 'cardExpiryError', 'La tarjeta está vencida.');
        valid = false;
      }
    }

    if (!/^\d{3}$/.test(cvv)) {
      setError('cardCvv', 'cardCvvError', 'CVV de 3 dígitos.');
      valid = false;
    }

    if (valid) completePurchase();
  });

  /* ----- Envío del formulario de Yape ----- */
  yapeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearAllErrors();

    const phone = document.getElementById('yapePhone').value.trim();
    const code = document.getElementById('yapeCode').value.trim();
    let valid = true;

    if (!/^9\d{8}$/.test(phone)) {
      setError('yapePhone', 'yapePhoneError', 'Ingresa un celular válido (9 dígitos, empieza con 9).');
      valid = false;
    }

    if (!/^\d{6}$/.test(code)) {
      setError('yapeCode', 'yapeCodeError', 'El código de aprobación tiene 6 dígitos.');
      valid = false;
    }

    if (valid) completePurchase();
  });

  /* ----- Finaliza la compra  (usada por ambos métodos de pago) ----- */
  function completePurchase() {
    const total = cartTotal();
    showToast(`¡Pago por S/ ${total} exitoso! Gracias por tu preferencia.`);
    cart = [];
    renderCart();
    closePaymentModal();
    closeCartDrawer();
  }

  /* ===== Carrusel de testimonios ===== */
  const track = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  function scrollAmount() {
    const card = track.querySelector('.testimonial-card');
    return card ? card.offsetWidth + 24 : 300;
  }

  prevBtn.addEventListener('click', () => {
    track.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', () => {
    track.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
  });

  /* ===== Formulario de contacto ===== */
  const contactForm = document.getElementById('contactForm');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('¡Gracias por tu mensaje! Te contactaremos pronto.');
    contactForm.reset();
  });

});
