// Product Data (Placeholder)
const products = [
  { id: 1, name: 'The Weekend Boot', price: 185.00, vendor: 'AeroStep', image: 'assets/boot_weekend.png', category: 'Boots' },
  { id: 2, name: 'Anyday Rainboot', price: 145.00, vendor: 'AeroStep', image: 'assets/boot_rain.png', category: 'Boots' },
  { id: 3, name: 'Modern Winter Boot', price: 210.00, vendor: 'AeroStep', image: 'assets/boot_winter.png', category: 'Boots' },
  { id: 4, name: 'Everyday Sneaker', price: 125.00, vendor: 'AeroStep', image: 'assets/sneaker_everyday.png', category: 'Sneakers' },
  { id: 5, name: 'Trail Runner Pro', price: 160.00, vendor: 'AeroStep', image: 'assets/sneaker_trail.png', category: 'Sneakers' },
  { id: 6, name: 'Cityscape Chelsea', price: 190.00, vendor: 'AeroStep', image: 'assets/boot_chelsea.png', category: 'Boots' },
  { id: 7, name: 'All-Weather High-top', price: 135.00, vendor: 'AeroStep', image: 'assets/sneaker_hightop.png', category: 'Sneakers' },
  { id: 8, name: 'Classic Loafer', price: 110.00, vendor: 'AeroStep', image: 'assets/slipon_loafer.png', category: 'Slip-ons' },
  { id: 9, name: 'Alpine Trekker', price: 220.00, vendor: 'AeroStep', image: 'assets/boot_trekker.png', category: 'Boots' },
  { id: 10, name: 'Urban Slip-on', price: 95.00, vendor: 'AeroStep', image: 'assets/slipon_urban.png', category: 'Slip-ons' },
  { id: 11, name: 'Canvas Low-top', price: 85.00, vendor: 'AeroStep', image: 'assets/sneaker_canvas.png', category: 'Sneakers' },
  { id: 12, name: 'Desert Chukka', price: 170.00, vendor: 'AeroStep', image: 'assets/boot_chukka.png', category: 'Boots' },
  { id: 13, name: 'Eco-Knit Trainer', price: 140.00, vendor: 'AeroStep', image: 'assets/sneaker_everyday.png', category: 'Sneakers' },
  { id: 14, name: 'Puffer Snow Boot', price: 200.00, vendor: 'AeroStep', image: 'assets/boot_winter.png', category: 'Boots' }
];

// Cart State
let cart = JSON.parse(localStorage.getItem('casualShoeCart')) || [];

// DOM Elements
const cartOverlay = document.getElementById('cartOverlay');
const cartDrawer = document.getElementById('cartDrawer');
const cartOpenBtn = document.getElementById('cartOpenBtn');
const cartCloseBtn = document.getElementById('cartCloseBtn');
const cartItemsContainer = document.getElementById('cartItems');
const cartCountElements = document.querySelectorAll('.cart-count');
const cartTotalElement = document.getElementById('cartTotal');
const mainHeader = document.getElementById('mainHeader');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
  setupEventListeners();
  setupHeroSlider();
  setupScrollVideo();
  renderProducts();
  renderProductDetails();
  renderCheckoutSummary();
  renderAccountPage();
});

function setupHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  if (slides.length > 1) {
    let currentSlide = 0;
    setInterval(() => {
      slides[currentSlide].classList.remove('active');
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide].classList.add('active');
    }, 5000);
  }
}

function setupScrollVideo() {
  const videoSection = document.getElementById('scrollVideoSection');
  const video = document.getElementById('heroScrollVideo');
  const textContent = document.getElementById('heroTextContent');
  
  if (!videoSection || !video) return;

  // Attempt to force the video to load its metadata and frames so it can be scrubbed
  video.pause();
  video.currentTime = 0;

  // The actual scrubbing logic using requestAnimationFrame for smoothness
  let isScrolling = false;
  
  window.addEventListener('scroll', () => {
      isScrolling = true;
  }, { passive: true });

  function scrubVideo() {
      if (isScrolling) {
          const rect = videoSection.getBoundingClientRect();
          const windowHeight = window.innerHeight;
          
          // Calculate progress of the section passing through the viewport
          // rect.top is the distance from the top of viewport to the top of the section
          // When rect.top == windowHeight, it's just entering from the bottom.
          // When rect.bottom == 0, it has just left the top.
          const totalScrollDistance = windowHeight + rect.height;
          const currentScroll = windowHeight - rect.top;
          
          let rawProgress = currentScroll / totalScrollDistance;
          
          // Clamp progress between 0 and 1
          rawProgress = Math.max(0, Math.min(1, rawProgress));
          
          // Introduce a delay: wait until 30% of the scroll distance before playing
          let effectiveProgress = 0;
          const delayThreshold = 0.3;
          if (rawProgress > delayThreshold) {
              effectiveProgress = (rawProgress - delayThreshold) / (1 - delayThreshold);
          }
          
          // Fade out the text gradually
          if (textContent) {
              if (rawProgress > 0.4) {
                  textContent.style.opacity = '0';
              } else {
                  textContent.style.opacity = '1';
              }
          }

          // Map effectiveProgress to video duration
          if (!isNaN(video.duration) && video.duration > 0) {
              // Using a tiny offset from the end to avoid looping/stopping issues
              const targetTime = effectiveProgress * (video.duration - 0.05);
              
              // Only update if the difference is noticeable to prevent micro-stutters
              if (Math.abs(video.currentTime - targetTime) > 0.05) {
                  video.currentTime = targetTime;
              }
          }
          
          isScrolling = false;
      }
      
      requestAnimationFrame(scrubVideo);
  }
  
  // Start the render loop
  requestAnimationFrame(scrubVideo);
}

function setupEventListeners() {
  if (cartOpenBtn) cartOpenBtn.addEventListener('click', openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
  
  // Sticky Header Logic
  if (mainHeader) {
      window.addEventListener('scroll', () => {
          if (window.scrollY > 50) {
              mainHeader.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)';
          } else {
              mainHeader.style.boxShadow = 'none';
          }
      });
  }

  // Size Selection Logic
  const sizeBtns = document.querySelectorAll('.pdp-info .size-btn');
  sizeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
          sizeBtns.forEach(b => b.classList.remove('selected'));
          e.target.classList.add('selected');
      });
  });

  // Category Filtering Logic
  const categoryFilters = document.querySelectorAll('#categoryFilters input[type="checkbox"]');
  if (categoryFilters.length > 0) {
      categoryFilters.forEach(filter => {
          filter.addEventListener('change', (e) => {
              // If 'All' is checked, uncheck others. If others are checked, uncheck 'All'.
              if (e.target.value === 'All' && e.target.checked) {
                  categoryFilters.forEach(f => { if (f.value !== 'All') f.checked = false; });
              } else if (e.target.checked) {
                  document.querySelector('#categoryFilters input[value="All"]').checked = false;
              }
              
              // If nothing is checked, check 'All'
              const anyChecked = Array.from(categoryFilters).some(f => f.checked);
              if (!anyChecked) {
                  document.querySelector('#categoryFilters input[value="All"]').checked = true;
              }
              
              
              renderProducts();
          });
      });
  }

  // Search Logic
  const searchInputs = document.querySelectorAll('.search-container input');
  const urlParams = new URLSearchParams(window.location.search);
  const searchQuery = urlParams.get('search');
  
  searchInputs.forEach(input => {
      // Pre-fill the search bar if there is a query
      if (searchQuery) {
          input.value = searchQuery;
      }
      
      input.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
              const query = e.target.value.trim();
              if (query) {
                  window.location.href = `products.html?search=${encodeURIComponent(query)}`;
              } else {
                  window.location.href = `products.html`;
              }
          }
      });
  });

  // User Account Logic
  const userBtns = document.querySelectorAll('button[aria-label="User Account"]');
  userBtns.forEach(btn => {
      btn.addEventListener('click', () => {
          window.location.href = 'account.html';
      });
  });
}

// Cart Functions
function openCart() {
  if (cartOverlay && cartDrawer) {
    cartOverlay.classList.add('open');
    cartDrawer.classList.add('open');
  }
}

function closeCart() {
  if (cartOverlay && cartDrawer) {
    cartOverlay.classList.remove('open');
    cartDrawer.classList.remove('open');
  }
}

function addToCart(productId, quantity = 1, size = '38') {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItemIndex = cart.findIndex(item => item.id === productId && item.size === size);
  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += quantity;
  } else {
    cart.push({ ...product, quantity, size });
  }

  saveCart();
  updateCartUI();
  openCart();
}

function addToCartFromPDP(productId) {
  const selectedSizeBtn = document.querySelector('.pdp-info .size-btn.selected');
  const size = selectedSizeBtn ? selectedSizeBtn.textContent.trim() : '38';
  addToCart(productId, 1, size);
}

function removeFromCart(productId, size) {
  cart = cart.filter(item => !(item.id === productId && item.size === size));
  saveCart();
  updateCartUI();
  if (window.location.pathname.includes('checkout')) {
    renderCheckoutSummary();
  }
}

function updateQuantity(productId, size, change) {
  const item = cart.find(i => i.id === productId && i.size === size);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(productId, size);
    } else {
      saveCart();
      updateCartUI();
      if (window.location.pathname.includes('checkout')) {
        renderCheckoutSummary();
      }
    }
  }
}

function saveCart() {
  localStorage.setItem('casualShoeCart', JSON.stringify(cart));
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  cartCountElements.forEach(el => el.textContent = totalItems);
  
  if (cartTotalElement) {
    cartTotalElement.textContent = `$${totalPrice.toFixed(2)}`;
  }

  if (cartItemsContainer) {
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p style="text-align:center; color:var(--text-muted); margin-top:2rem;">Your cart is currently empty.</p>';
    } else {
      cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-details">
            <h4 class="cart-item-title">${item.name}</h4>
            <p class="cart-item-variant">Size: ${item.size}</p>
            <p class="cart-item-price">$${item.price.toFixed(2)}</p>
            <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 0.5rem;">
                <div class="qty-selector">
                  <button class="qty-btn" onclick="updateQuantity(${item.id}, '${item.size}', -1)">-</button>
                  <input type="text" class="qty-input" value="${item.quantity}" readonly>
                  <button class="qty-btn" onclick="updateQuantity(${item.id}, '${item.size}', 1)">+</button>
                </div>
                <button onclick="removeFromCart(${item.id}, '${item.size}')" style="color:var(--text-muted); font-size:0.75rem; text-decoration:underline;">Remove</button>
            </div>
          </div>
        </div>
      `).join('');
    }
  }
}

// Render Products (Homepage / Products Page)
function renderProducts() {
  const productGrid = document.getElementById('productGrid');
  if (!productGrid) return;

  const isHome = window.location.pathname.endsWith('index.html') || window.location.pathname === '/';
  
  // Get search query
  const urlParams = new URLSearchParams(window.location.search);
  const searchQuery = urlParams.get('search')?.toLowerCase();

  let displayProducts = products;

  // Apply Search filter
  if (searchQuery) {
      displayProducts = displayProducts.filter(p => p.name.toLowerCase().includes(searchQuery));
  }

  // Apply Category filter if on products page
  if (!isHome) {
      const categoryFilters = document.querySelectorAll('#categoryFilters input[type="checkbox"]:checked');
      if (categoryFilters.length > 0) {
          const selectedCategories = Array.from(categoryFilters).map(f => f.value);
          if (!selectedCategories.includes('All')) {
              displayProducts = displayProducts.filter(p => selectedCategories.includes(p.category));
          }
      }
  } else if (!searchQuery) {
      // Limit to 4 items on home page
      displayProducts = displayProducts.slice(0, 4);
  }

  if (displayProducts.length === 0) {
      productGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No products found matching your search.</p>`;
      return;
  }

  productGrid.innerHTML = displayProducts.map(p => `
    <div class="product-card group">
      <a href="product.html?id=${p.id}" class="product-img-wrapper" style="display:block;">
        <span class="product-badge">${p.category}</span>
        <img src="${p.image}" alt="${p.name}" class="product-img main-img">
      </a>
      <div class="product-info">
        <div class="product-vendor">${p.vendor}</div>
        <a href="product.html?id=${p.id}"><h3 class="product-title">${p.name}</h3></a>
        <div class="product-price">$${p.price.toFixed(2)}</div>
        <button class="btn btn-primary" style="width:100%; margin-top:1rem; padding:0.5rem;" onclick="addToCart(${p.id})">Quick Add</button>
      </div>
    </div>
  `).join('');
}

// Render Product Details (Product Detail Page)
function renderProductDetails() {
  const isPdp = window.location.pathname.endsWith('product.html');
  if (!isPdp) return;

  const urlParams = new URLSearchParams(window.location.search);
  const productId = parseInt(urlParams.get('id'));
  
  if (!productId) return;

  const product = products.find(p => p.id === productId);
  if (!product) return;

  const pdpVendor = document.getElementById('pdpVendor');
  const pdpTitle = document.getElementById('pdpTitle');
  const pdpPrice = document.getElementById('pdpPrice');
  const mainPdpImg = document.getElementById('mainPdpImg');
  const addToCartBtn = document.getElementById('addToCartBtn');
  const thumbImgs = document.querySelectorAll('.pdp-thumb img');
  
  if (pdpVendor) pdpVendor.textContent = product.vendor;
  if (pdpTitle) pdpTitle.textContent = product.name;
  if (pdpPrice) pdpPrice.textContent = `$${product.price.toFixed(2)}`;
  if (mainPdpImg) mainPdpImg.src = product.image;
  
  if (addToCartBtn) {
      addToCartBtn.textContent = `Add to Cart - $${product.price.toFixed(2)}`;
      addToCartBtn.setAttribute('onclick', `addToCartFromPDP(${product.id})`);
  }

  // Update thumbnails to show variations (using random products to simulate variations)
  const shuffledProducts = [...products].filter(p => p.id !== product.id).sort(() => 0.5 - Math.random());
  
  thumbImgs.forEach((img, index) => {
      const parentThumb = img.parentElement;
      if (index === 0) {
          img.src = product.image;
          parentThumb.setAttribute('onclick', `document.getElementById('mainPdpImg').src='${product.image}'`);
      } else {
          const randomProd = shuffledProducts[index - 1];
          if (randomProd) {
              img.src = randomProd.image;
              parentThumb.setAttribute('onclick', `document.getElementById('mainPdpImg').src='${randomProd.image}'`);
          }
      }
  });
}

// Render Checkout Summary
function renderCheckoutSummary() {
  const summaryContainer = document.getElementById('checkoutItems');
  const subtotalContainer = document.getElementById('checkoutSubtotal');
  const totalContainer = document.getElementById('checkoutTotal');
  
  if (!summaryContainer || !subtotalContainer || !totalContainer) return;

  if (cart.length === 0) {
    window.location.href = 'index.html'; // Redirect if empty
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = 0.00; // Free shipping
  const total = subtotal + shipping;

  summaryContainer.innerHTML = cart.map(item => `
    <div style="display:flex; justify-content:space-between; margin-bottom:1rem; align-items:center;">
        <div style="display:flex; gap:1rem; align-items:center;">
            <div style="position:relative;">
                <img src="${item.image}" style="width:60px; height:60px; border-radius:8px; background:var(--neutral-light); border:1px solid var(--neutral-gray);">
                <span style="position:absolute; top:-8px; right:-8px; background:var(--primary); color:white; border-radius:50%; width:20px; height:20px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:bold;">${item.quantity}</span>
            </div>
            <div>
                <div style="font-weight:700;">${item.name}</div>
                <div style="font-size:0.875rem; color:var(--text-muted);">Size: ${item.size}</div>
            </div>
        </div>
        <div style="font-weight:700;">$${(item.price * item.quantity).toFixed(2)}</div>
    </div>
  `).join('');
  
  subtotalContainer.textContent = `$${subtotal.toFixed(2)}`;
  totalContainer.textContent = `$${total.toFixed(2)}`;
}

// Account Logic
function renderAccountPage() {
    const accountContainer = document.getElementById('accountContainer');
    if (!accountContainer) return;

    const isLoggedIn = localStorage.getItem('casualShoeAuth') === 'true';

    if (isLoggedIn) {
        accountContainer.innerHTML = `
            <div style="width: 100%; max-width: 800px; display: flex; flex-direction: column; align-items: center;">
                <h1 style="font-size: 2.5rem; margin-bottom: 3rem; text-align: center;">My Dashboard</h1>
                <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 4rem; width: 100%;">
                    <div>
                        <h3 style="margin-bottom: 1.5rem; border-bottom: 1px solid var(--neutral-gray); padding-bottom: 0.5rem;">Profile</h3>
                        <p style="color: var(--text-main); margin-bottom: 0.5rem; font-weight: 500;">Alex Doe</p>
                        <p style="color: var(--text-muted); margin-bottom: 1.5rem; font-size: 0.875rem;">alex@example.com</p>
                        <button class="btn" style="padding: 0.5rem 1rem; border: 1px solid var(--neutral-gray); background: transparent; color: var(--text-main); cursor: pointer;" onclick="logout()">Sign Out</button>
                    </div>
                    <div>
                        <h3 style="margin-bottom: 1.5rem; border-bottom: 1px solid var(--neutral-gray); padding-bottom: 0.5rem;">Recent Orders</h3>
                        <div style="border: 1px solid var(--neutral-gray); border-radius: var(--radius-sm); padding: 1.5rem; background: white;">
                            <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--neutral-gray); padding-bottom: 1rem; margin-bottom: 1rem;">
                                <div>
                                    <strong style="font-size: 1.1rem;">Order #10924</strong>
                                    <p style="font-size: 0.875rem; color: var(--text-muted); margin-top: 0.25rem;">Placed on Oct 12, 2026</p>
                                </div>
                                <div style="text-align: right;">
                                    <strong>$185.00</strong>
                                    <p style="font-size: 0.875rem; color: #2E7D32; font-weight: 500; margin-top: 0.25rem;">Processing</p>
                                </div>
                            </div>
                            <div style="display: flex; gap: 1rem; align-items: center;">
                                <img src="assets/shoe1.png" style="width: 60px; height: 60px; border-radius: 4px; background: var(--secondary); object-fit: cover;">
                                <div>
                                    <div style="font-weight: 600;">The Weekend Boot</div>
                                    <div style="font-size: 0.875rem; color: var(--text-muted); margin-top: 0.25rem;">Size: 39 | Qty: 1</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else {
        accountContainer.innerHTML = `
            <div style="width: 100%; max-width: 450px; padding: 3rem; background: white; border: 1px solid var(--neutral-gray); border-radius: var(--radius-sm);">
                <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem; text-align: center;">My Account</h1>
                <p style="text-align: center; color: var(--text-muted); margin-bottom: 2.5rem; font-size: 0.95rem;">Sign in to access your orders and saved items.</p>
                
                <form onsubmit="login(event)" style="display: flex; flex-direction: column; gap: 1.5rem;">
                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <label for="email" style="font-size: 0.875rem; font-weight: 500;">Email Address</label>
                        <input type="email" id="email" value="alex@example.com" required style="width: 100%; padding: 0.875rem; border: 1px solid var(--neutral-gray); border-radius: var(--radius-sm); font-family: var(--font-body); outline: none;">
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <label for="password" style="font-size: 0.875rem; font-weight: 500;">Password</label>
                        <input type="password" id="password" value="password123" required style="width: 100%; padding: 0.875rem; border: 1px solid var(--neutral-gray); border-radius: var(--radius-sm); font-family: var(--font-body); outline: none;">
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem; padding: 1rem;">SIGN IN</button>
                </form>
                
                <div style="display: flex; justify-content: space-between; margin-top: 1.5rem; font-size: 0.875rem;">
                    <a href="#" style="color: var(--text-muted); text-decoration: underline;">Create Account</a>
                    <a href="#" style="color: var(--text-muted); text-decoration: underline;">Forgot Password?</a>
                </div>
            </div>
        `;
    }
}

window.login = function(e) {
    e.preventDefault();
    localStorage.setItem('casualShoeAuth', 'true');
    renderAccountPage();
};

window.logout = function() {
    localStorage.removeItem('casualShoeAuth');
    renderAccountPage();
};
