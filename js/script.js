document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const opened = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(opened));
      menuButton.textContent = opened ? "×" : "☰";
    });
  }

  // Reveal sections as they enter the viewport.
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        revealObserver.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  // Product category filters.
  const filterButtons = document.querySelectorAll("[data-filter]");
  const productCards = document.querySelectorAll(".product-card[data-category]");
  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(b => b.classList.remove("active"));
      button.classList.add("active");
      const selected = button.dataset.filter;
      productCards.forEach(card => {
        card.classList.toggle("hidden", selected !== "all" && card.dataset.category !== selected);
      });
    });
  });

  // Shopping cart demo with localStorage.
  const cartKey = "elanModeCart";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(cartKey)) || []; } catch { cart = []; }
  const cartDrawer = document.querySelector(".cart-drawer");
  const cartItems = document.querySelector(".cart-items");
  const cartCount = document.querySelectorAll(".cart-count");
  const cartTotal = document.querySelector(".cart-total-value");
  const toast = document.querySelector(".toast");

  function saveCart() {
    localStorage.setItem(cartKey, JSON.stringify(cart));
    renderCart();
  }
  function money(value) { return "RM" + value.toFixed(2); }
  function renderCart() {
    cartCount.forEach(el => el.textContent = cart.reduce((sum, item) => sum + item.qty, 0));
    if (cartItems) {
      if (!cart.length) cartItems.innerHTML = '<p class="empty-cart">Your bag is currently empty.</p>';
      else cartItems.innerHTML = cart.map((item, index) =>
        `<div class="cart-row"><div><strong>${item.name}</strong><br>${money(item.price)} × ${item.qty}</div><div><strong>${money(item.price * item.qty)}</strong><br><button data-remove="${index}">Remove</button></div></div>`
      ).join("");
      cartItems.querySelectorAll("[data-remove]").forEach(btn => btn.addEventListener("click", () => {
        cart.splice(Number(btn.dataset.remove), 1); saveCart();
      }));
    }
    if (cartTotal) cartTotal.textContent = money(cart.reduce((sum, item) => sum + item.price * item.qty, 0));
  }
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  }
  document.querySelectorAll(".add-btn").forEach(button => {
    button.addEventListener("click", () => {
      const card = button.closest(".product-card");
      if (!card) return;
      const name = card.dataset.name;
      const price = Number(card.dataset.price);
      const existing = cart.find(item => item.name === name);
      if (existing) existing.qty++;
      else cart.push({name, price, qty: 1});
      saveCart();
      showToast(name + " added to your bag.");
    });
  });
  document.querySelectorAll("[data-open-cart]").forEach(btn => btn.addEventListener("click", () => {
    if (cartDrawer) cartDrawer.classList.add("open");
  }));
  document.querySelectorAll("[data-close-cart]").forEach(btn => btn.addEventListener("click", () => {
    if (cartDrawer) cartDrawer.classList.remove("open");
  }));
  renderCart();


  // Search bar: send the keyword to the dedicated searchable catalogue page.
  document.querySelectorAll('.nav-search').forEach(form => form.addEventListener('submit', event => {
    const field = form.querySelector('input[name="q"]');
    if (!field.value.trim()) { event.preventDefault(); field.focus(); }
  }));

  // Login pop-up (front-end demonstration only; no account data is stored).
  const loginModal = document.querySelector('#loginModal');
  document.querySelectorAll('[data-open-login]').forEach(button => button.addEventListener('click', () => {
    if (loginModal) { loginModal.classList.add('open'); loginModal.setAttribute('aria-hidden','false'); }
  }));
  document.querySelectorAll('[data-close-login]').forEach(button => button.addEventListener('click', () => {
    if (loginModal) { loginModal.classList.remove('open'); loginModal.setAttribute('aria-hidden','true'); }
  }));
  if (loginModal) loginModal.addEventListener('click', event => {
    if (event.target === loginModal) { loginModal.classList.remove('open'); loginModal.setAttribute('aria-hidden','true'); }
  });
  const loginForm = document.querySelector('#loginForm');
  if (loginForm) loginForm.addEventListener('submit', event => {
    event.preventDefault();
    const message = loginForm.querySelector('.form-message');
    message.textContent = 'Thank you! This sample login interaction is successful. No account has been created.';
    message.style.color = '#28734f';
    loginForm.reset();
  });

  // Homepage image slider with automatic rotation and manual controls.
  const slides = [...document.querySelectorAll('.hero-slide')];
  if (slides.length > 1) {
    let current = 0;
    const dots = [...document.querySelectorAll('[data-slide-to]')];
    const showSlide = index => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide,i) => slide.classList.toggle('active', i === current));
      dots.forEach((dot,i) => dot.classList.toggle('active', i === current));
    };
    document.querySelector('[data-slide-next]')?.addEventListener('click', () => showSlide(current + 1));
    document.querySelector('[data-slide-prev]')?.addEventListener('click', () => showSlide(current - 1));
    dots.forEach(dot => dot.addEventListener('click', () => showSlide(Number(dot.dataset.slideTo))));
    setInterval(() => showSlide(current + 1), 5000);
  }

  // Search results page: match product names and descriptions.
  const searchInput = document.querySelector('#catalogSearch');
  if (searchInput) {
    const params = new URLSearchParams(window.location.search);
    searchInput.value = params.get('q') || '';
    const resultCards = [...document.querySelectorAll('.product-card[data-name]')];
    const resultLabel = document.querySelector('#searchResultLabel');
    const runSearch = () => {
      const term = searchInput.value.trim().toLowerCase();
      let shown = 0;
      resultCards.forEach(card => {
        const match = !term || (card.dataset.name + ' ' + card.innerText).toLowerCase().includes(term);
        card.classList.toggle('hidden', !match);
        if (match) shown++;
      });
      if (resultLabel) resultLabel.textContent = `${shown} product(s) found${term ? ` for “${term}”` : ''}.`;
    };
    searchInput.addEventListener('input', runSearch);
    runSearch();
  }

  // FAQ accordion.
  document.querySelectorAll(".faq-question").forEach(button => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      item.classList.toggle("open");
      button.setAttribute("aria-expanded", String(item.classList.contains("open")));
    });
  });

  // Contact form: client-side validation and demo confirmation.
  const contactForm = document.querySelector("#contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();
      const output = contactForm.querySelector(".form-message");
      if (!contactForm.checkValidity()) {
        output.textContent = "Please complete all required fields with a valid email.";
        output.style.color = "#a33";
        contactForm.reportValidity();
        return;
      }
      output.textContent = "Thank you! Your demo message has been received.";
      alert("Thank you for contacting ÉLAN MODE! We appreciate your message.");
      output.style.color = "#28734f";
      contactForm.reset();
    });
  }

  // Newsletter demo.
  const newsletter = document.querySelector("#newsletterForm");
  if (newsletter) newsletter.addEventListener("submit", event => {
    event.preventDefault();
    const input = newsletter.querySelector("input");
    const message = newsletter.nextElementSibling;
    if (input.checkValidity()) {
      message.textContent = "Thank you for joining the ÉLAN MODE community!";
      newsletter.reset();
    } else input.reportValidity();
  });
});
