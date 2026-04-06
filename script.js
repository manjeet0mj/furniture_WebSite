/* =============================================
   LuxaHome Furniture — script.js
   ============================================= */

// ---- Utility ----
const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

// ---- Navbar Scroll ----
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
    $('backToTop').classList.add('visible');
  } else {
    navbar.classList.remove('scrolled');
    $('backToTop').classList.remove('visible');
  }

  // Active nav link highlighting
  const sections = ['home','products','categories','about','contact'];
  let current = '';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 120) current = id;
  });
  $$('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) link.classList.add('active');
  });
});

// ---- Hamburger Menu ----
const hamburger = $('hamburger');
const navLinks = $('navLinks');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('active');
});
// Close menu when link clicked
$$('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('active');
  });
});

// ---- Search Toggle ----
const searchBtn = $('searchBtn');
const searchOverlay = $('searchOverlay');
const searchClose = $('searchClose');
const searchInput = $('searchInput');

searchBtn.addEventListener('click', () => {
  searchOverlay.classList.toggle('active');
  if (searchOverlay.classList.contains('active')) searchInput.focus();
});
searchClose.addEventListener('click', () => searchOverlay.classList.remove('active'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') searchOverlay.classList.remove('active');
});

// Search functionality
searchInput.addEventListener('input', () => {
  const query = searchInput.value.toLowerCase().trim();
  if (!query) {
    $$('.product-card').forEach(c => c.classList.remove('hidden'));
    return;
  }
  $$('.product-card').forEach(card => {
    const name = card.querySelector('.prod-name')?.textContent.toLowerCase() || '';
    const cat = card.querySelector('.prod-category')?.textContent.toLowerCase() || '';
    const match = name.includes(query) || cat.includes(query);
    card.classList.toggle('hidden', !match);
    if (match) {
      const prodSection = document.getElementById('products');
      if (prodSection) prodSection.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ---- Hero Slider ----
const slides = $$('.slide');
const dots = $$('.dot');
let currentSlide = 0;
let sliderInterval;

function goToSlide(index) {
  slides[currentSlide].classList.remove('active');
  dots[currentSlide].classList.remove('active');
  currentSlide = (index + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  dots[currentSlide].classList.add('active');
}

function startSlider() {
  sliderInterval = setInterval(() => goToSlide(currentSlide + 1), 5000);
}

$('prevSlide').addEventListener('click', () => {
  clearInterval(sliderInterval);
  goToSlide(currentSlide - 1);
  startSlider();
});
$('nextSlide').addEventListener('click', () => {
  clearInterval(sliderInterval);
  goToSlide(currentSlide + 1);
  startSlider();
});
dots.forEach(dot => {
  dot.addEventListener('click', () => {
    clearInterval(sliderInterval);
    goToSlide(parseInt(dot.dataset.index));
    startSlider();
  });
});

// Touch/Swipe support for slider
let touchStartX = 0;
document.querySelector('.hero').addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });
document.querySelector('.hero').addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].screenX;
  if (Math.abs(diff) > 50) {
    clearInterval(sliderInterval);
    goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
    startSlider();
  }
}, { passive: true });

startSlider();

// ---- Product Tabs ----
const tabBtns = $$('.tab-btn');
const productCards = $$('.product-card');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    productCards.forEach(card => {
      if (filter === 'all' || card.dataset.cat === filter) {
        card.classList.remove('hidden');
        card.style.animation = 'fadeInUp 0.4s ease both';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// ---- Product Modal ----
function openModal(name, price, img, desc) {
  $('modalName').textContent = name;
  $('modalPrice').textContent = price;
  $('modalImg').src = img;
  $('modalImg').alt = name;
  $('modalDesc').textContent = desc;
  $('modalOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(e) {
  if (!e || e.target === $('modalOverlay') || e.currentTarget.classList.contains('modal-close')) {
    $('modalOverlay').classList.remove('active');
    document.body.style.overflow = '';
  }
}

// ---- Cart ----
let cartItems = [];
let cartCount = 3;

$('cartBtn').addEventListener('click', () => toggleCart());

function toggleCart(e) {
  if (e && e.target !== e.currentTarget) return;
  const sidebar = $('cartSidebar');
  const overlay = $('cartOverlay');
  sidebar.classList.toggle('active');
  overlay.classList.toggle('active');
  document.body.style.overflow = sidebar.classList.contains('active') ? 'hidden' : '';
}

function addToCart(name, price) {
  cartItems.push({ name, price });
  cartCount++;
  document.querySelector('.cart-badge').textContent = cartCount;

  renderCart();
  showToast(`✅ "${name}" added to cart!`);
}

function renderCart() {
  const container = $('cartItems');
  const footer = $('cartFooter');
  const emptyMsg = $('cartEmpty');

  if (cartItems.length === 0) {
    emptyMsg.style.display = 'block';
    footer.style.display = 'none';
    return;
  }

  emptyMsg.style.display = 'none';
  footer.style.display = 'block';

  // Calculate total (strip non-numeric)
  let total = 0;
  cartItems.forEach(item => {
    const numStr = item.price.replace(/[^\d]/g, '');
    const num = parseInt(numStr) || 0;
    total += num;
  });

  // Render items
  const itemsHtml = cartItems.map((item, i) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <span>${item.price}</span>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${i})">
        <i class="fas fa-trash-alt"></i>
      </button>
    </div>
  `).join('');

  // Preserve empty msg element and replace rest
  container.innerHTML = '';
  const emptyDiv = document.createElement('div');
  emptyDiv.id = 'cartEmpty';
  emptyDiv.className = 'cart-empty';
  emptyDiv.style.display = 'none';
  emptyDiv.innerHTML = `<i class="fas fa-shopping-bag"></i><p>Your cart is empty</p><a href="#products" onclick="toggleCart()">Browse Products</a>`;
  container.appendChild(emptyDiv);
  container.insertAdjacentHTML('beforeend', itemsHtml);

  $('cartTotal').textContent = `₹${total.toLocaleString('en-IN')}`;
}

function removeFromCart(index) {
  const removed = cartItems.splice(index, 1)[0];
  cartCount = Math.max(0, cartCount - 1);
  document.querySelector('.cart-badge').textContent = cartCount;
  renderCart();
  showToast(`🗑️ "${removed.name}" removed.`);
}

function checkout() {
  if (cartItems.length === 0) {
    showToast('⚠️ Your cart is empty!');
    return;
  }
  showToast('🎉 Redirecting to checkout...');
  setTimeout(() => {
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    toggleCart();
  }, 1000);
}

// ---- Wishlist ----
function addToWishlist(btn) {
  const icon = btn.querySelector('i');
  if (icon.classList.contains('far')) {
    icon.classList.remove('far');
    icon.classList.add('fas');
    btn.style.color = '#e74c3c';
    showToast('❤️ Added to wishlist!');
  } else {
    icon.classList.remove('fas');
    icon.classList.add('far');
    btn.style.color = '';
    showToast('💔 Removed from wishlist.');
  }
}

// ---- Toast ----
let toastTimer;
function showToast(msg) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---- Newsletter ----
function subscribeNewsletter(e) {
  e.preventDefault();
  const email = $('newsEmail').value;
  const btn = $('subscribeBtn');
  btn.textContent = 'Subscribed! ✓';
  btn.style.background = 'linear-gradient(135deg,#27ae60,#2ecc71)';
  showToast(`📧 Thanks! We'll send updates to ${email}`);
  setTimeout(() => {
    $('newsletterForm').reset();
    btn.innerHTML = 'SUBSCRIBE <i class="fas fa-paper-plane"></i>';
    btn.style.background = '';
  }, 3000);
}

// ---- Contact Form ----
function submitContact(e) {
  e.preventDefault();
  const btn = $('submitBtn');
  const name = $('fullName').value;

  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
    btn.style.background = 'linear-gradient(135deg,#27ae60,#2ecc71)';
    showToast(`✅ Thank you ${name}! We'll contact you soon.`);

    setTimeout(() => {
      $('contactForm').reset();
      btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
      btn.style.background = '';
      btn.disabled = false;
    }, 3000);
  }, 1800);
}

// ---- Back To Top ----
$('backToTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ---- Smooth scroll for anchor links ----
$$('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = link.getAttribute('href');
    if (target === '#') return;
    const el = document.querySelector(target);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ---- Intersection Observer for animations ----
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

$$('.product-card, .deal-small, .testi-card, .info-card, .feat-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(el);
});

console.log('%cLuxaHome Furniture Website Loaded ✨', 'color:#c9a84c;font-size:14px;font-weight:bold;');
