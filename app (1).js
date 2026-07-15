const STORAGE_KEY = "digitalmart-pro-state";
const CATALOG_VERSION = 2;

const baseAppCatalog = [
  { name: "CapCut", category: "Editor", price: 39000 },
  { name: "Apple Music", category: "Music", price: 32000 },
  { name: "Canva", category: "Design", price: 45000 },
  { name: "WeTV", category: "Entertainment", price: 30000 },
  { name: "Loklok", category: "Entertainment", price: 28000 },
  { name: "Duolingo", category: "Education", price: 34000 },
  { name: "Wink", category: "Photo", price: 26000 },
  { name: "Ibis Paint", category: "Design", price: 27000 },
  { name: "PicsArt", category: "Photo", price: 29000 },
  { name: "Remini", category: "Photo", price: 31000 },
  { name: "IQIYI", category: "Entertainment", price: 30000 },
  { name: "Bstation", category: "Entertainment", price: 25000 },
  { name: "Zoom", category: "Productivity", price: 55000 },
  { name: "Gemini", category: "AI", price: 69000 },
  { name: "VPN Master", category: "Utility", price: 22000 },
  { name: "iLovePDF", category: "Utility", price: 21000 },
  { name: "WA Plus", category: "Communication", price: 24000 },
  { name: "Netflix", category: "Entertainment", price: 48000 },
  { name: "Spotify", category: "Music", price: 33000 },
  { name: "GPT Go", category: "AI", price: 59000 },
  { name: "GPT Plus", category: "AI", price: 99000 },
  { name: "Disney+", category: "Entertainment", price: 42000 },
  { name: "Wibuku", category: "Books", price: 23000 },
  { name: "Melolo", category: "Lifestyle", price: 25000 },
  { name: "Vidio Mobile", category: "Entertainment", price: 31000 },
  { name: "Youku", category: "Entertainment", price: 29000 },
  { name: "Telegram Premium", category: "Communication", price: 47000 },
];

const iconShapes = [
  "play",
  "music",
  "spark",
  "grid",
  "lens",
  "book",
  "chat",
  "ring",
  "diamond",
  "shield",
  "wave",
  "plus",
];

const iconPalettes = [
  ["#111827", "#5b5cf0"],
  ["#0f172a", "#06b6d4"],
  ["#1f2937", "#ec4899"],
  ["#052e16", "#22c55e"],
  ["#3b0764", "#8b5cf6"],
  ["#7c2d12", "#f97316"],
  ["#1e3a8a", "#38bdf8"],
  ["#4c0519", "#f43f5e"],
  ["#422006", "#f59e0b"],
  ["#083344", "#14b8a6"],
];

const defaultProducts = createCatalog(baseAppCatalog);
const defaultInventory = createDefaultInventory(defaultProducts);

const defaultState = {
  catalogVersion: CATALOG_VERSION,
  adminSession: false,
  cart: [],
  balance: 0,
  paymentSettings: {
    owner: "Admin DigitalMart",
    qris: "12345",
    ewallet: "12345",
    va: "12345",
    bank: "SeaBank 12345 a/n Admin DigitalMart",
  },
  products: defaultProducts,
  inventory: defaultInventory,
  orders: [],
  withdrawals: [],
};

let selectedPaymentCard = "QRIS";

function cloneData(value) {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

function createCatalog(baseCatalog) {
  const uniqueMap = new Map();
  baseCatalog.forEach((item) => {
    const key = item.name.toLowerCase();
    if (!uniqueMap.has(key)) uniqueMap.set(key, item);
  });

  return [...uniqueMap.values()].map((item, index) => ({
    id: `p${index + 1}`,
    name: item.name,
    category: item.category,
    price: item.price,
    description: `Produk digital ${item.name} dengan alur checkout cepat dan pengiriman instan.`,
    features: ["Checkout cepat", "Stok realtime", "Riwayat order tersimpan"],
    icon: buildIconSeed(item.name, index),
  }));
}

function createDefaultInventory(products) {
  return products.reduce((acc, product, index) => {
    acc[product.id] = Array.from({ length: (index % 3) + 1 }, (_, stockIndex) => ({
      username: `${slugify(product.name)}${String(stockIndex + 1).padStart(2, "0")}@mail.com`,
      secret: `${slugify(product.name).toUpperCase()}-${String(stockIndex + 1).padStart(3, "0")}`,
      note: `${(index % 2) + 1} bulan`,
    }));
    return acc;
  }, {});
}

function buildIconSeed(name, index = 0) {
  const hash = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) + index * 13;
  return {
    shape: iconShapes[hash % iconShapes.length],
    colors: iconPalettes[hash % iconPalettes.length],
  };
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 10) || "item";
}

let state = loadState();

const elements = {
  storePage: document.getElementById("storePage"),
  adminPage: document.getElementById("adminPage"),
  productGrid: document.getElementById("productGrid"),
  categoryFilter: document.getElementById("categoryFilter"),
  searchInput: document.getElementById("searchInput"),
  heroProductCount: document.getElementById("heroProductCount"),
  heroStockCount: document.getElementById("heroStockCount"),
  cartDrawer: document.getElementById("cartDrawer"),
  overlay: document.getElementById("overlay"),
  cartItems: document.getElementById("cartItems"),
  cartTotalValue: document.getElementById("cartTotalValue"),
  cartCountBadge: document.getElementById("cartCountBadge"),
  checkoutModal: document.getElementById("checkoutModal"),
  successModal: document.getElementById("successModal"),
  checkoutSummary: document.getElementById("checkoutSummary"),
  paymentDestination: document.getElementById("paymentDestination"),
  paymentInfoPanel: document.getElementById("paymentInfoPanel"),
  successContent: document.getElementById("successContent"),
  adminLoginView: document.getElementById("adminLoginView"),
  adminDashboardView: document.getElementById("adminDashboardView"),
  adminLoginForm: document.getElementById("adminLoginForm"),
  adminId: document.getElementById("adminId"),
  adminPassword: document.getElementById("adminPassword"),
  stockProduct: document.getElementById("stockProduct"),
  stockForm: document.getElementById("stockForm"),
  productForm: document.getElementById("productForm"),
  paymentSettingsForm: document.getElementById("paymentSettingsForm"),
  inventoryList: document.getElementById("inventoryList"),
  ordersTable: document.getElementById("ordersTable"),
  withdrawList: document.getElementById("withdrawList"),
  withdrawForm: document.getElementById("withdrawForm"),
  summaryProducts: document.getElementById("summaryProducts"),
  summaryStocks: document.getElementById("summaryStocks"),
  summaryOrders: document.getElementById("summaryOrders"),
  summaryBalance: document.getElementById("summaryBalance"),
};

init();

function init() {
  bindEvents();
  renderAll();
  route();
}

function bindEvents() {
  window.addEventListener("hashchange", route);

  document.getElementById("openCartBtn").addEventListener("click", openCart);
  document.getElementById("closeCartBtn").addEventListener("click", closeAllPanels);
  document.getElementById("closeCheckoutBtn").addEventListener("click", closeAllPanels);
  document.getElementById("closeSuccessBtn").addEventListener("click", closeAllPanels);
  document.getElementById("checkoutBtn").addEventListener("click", openCheckout);
  document.getElementById("logoutAdminBtn").addEventListener("click", logoutAdmin);
  document.getElementById("resetDemoBtn").addEventListener("click", resetDemoData);

  elements.overlay.addEventListener("click", closeAllPanels);
  elements.searchInput.addEventListener("input", renderProducts);
  elements.categoryFilter.addEventListener("change", renderProducts);
  elements.adminLoginForm.addEventListener("submit", handleAdminLogin);
  elements.stockForm.addEventListener("submit", handleAddStock);
  elements.productForm.addEventListener("submit", handleAddProduct);
  elements.paymentSettingsForm.addEventListener("submit", handlePaymentSettings);
  elements.withdrawForm.addEventListener("submit", handleWithdraw);
  document.getElementById("checkoutForm").addEventListener("submit", handleCheckout);
  document.getElementById("paymentMethod").addEventListener("change", renderPaymentDestination);
  document.querySelectorAll("[data-payment-card]").forEach((card) => {
    card.addEventListener("click", () => {
      selectedPaymentCard = card.dataset.paymentCard;
      renderPaymentShowcase();
    });
  });
}

function route() {
  const isAdmin = window.location.hash === "#admin";
  elements.storePage.classList.toggle("active", !isAdmin);
  elements.adminPage.classList.toggle("active", isAdmin);
  renderAdminAccess();
}

function renderAll() {
  renderCategoryOptions();
  renderProducts();
  renderCart();
  renderCheckoutSummary();
  renderPaymentDestination();
  renderPaymentShowcase();
  renderAdminAccess();
  renderHeroStats();
}

function renderCategoryOptions() {
  const categories = [...new Set(state.products.map((item) => item.category))];
  elements.categoryFilter.innerHTML =
    '<option value="Semua">Semua kategori</option>' +
    categories.map((category) => `<option value="${category}">${category}</option>`).join("");

  elements.stockProduct.innerHTML = state.products
    .map((product) => `<option value="${product.id}">${product.name}</option>`)
    .join("");
}

function renderProducts() {
  const searchTerm = elements.searchInput.value.toLowerCase().trim();
  const selectedCategory = elements.categoryFilter.value;

  const filtered = state.products.filter((product) => {
    const matchesCategory = selectedCategory === "Semua" || product.category === selectedCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  if (!filtered.length) {
    elements.productGrid.innerHTML = `
      <div class="empty-state">
        <strong>Produk tidak ditemukan</strong>
        <p>Coba kata kunci lain atau ganti filter kategori.</p>
      </div>
    `;
    return;
  }

  elements.productGrid.innerHTML = filtered
    .map((product) => {
      const stockCount = getStockCount(product.id);
      return `
        <article class="product-card">
          <div class="product-top">
            <div class="product-logo">${renderProductLogo(product)}</div>
            <div class="stock-chip">
              <strong>${stockCount} stok</strong>
              <span>${stockCount > 0 ? "Siap kirim" : "Habis"}</span>
            </div>
          </div>

          <div>
            <div class="product-title">${product.name}</div>
            <p class="product-meta">${product.category} • ${product.description}</p>
          </div>

          <div class="price-row">
            <strong>${formatRupiah(product.price)}</strong>
            <span class="tag">${product.category}</span>
          </div>

          <ul>
            ${product.features.map((feature) => `<li>${feature}</li>`).join("")}
          </ul>

          <button class="primary-btn full" onclick="addToCart('${product.id}')"
            ${stockCount === 0 ? "disabled" : ""}>
            ${stockCount === 0 ? "Stok habis" : "Beli sekarang"}
          </button>
        </article>
      `;
    })
    .join("");
}

function renderHeroStats() {
  elements.heroProductCount.textContent = state.products.length;
  elements.heroStockCount.textContent = totalStockCount();
}

function renderProductLogo(product) {
  const icon = product.icon || buildIconSeed(product.name);
  const [start, end] = icon.colors;
  const shape = renderIconShape(icon.shape);

  return `
    <svg viewBox="0 0 52 52" aria-hidden="true" class="logo-svg">
      <defs>
        <linearGradient id="g-${product.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${start}" />
          <stop offset="100%" stop-color="${end}" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="52" height="52" rx="16" fill="url(#g-${product.id})"></rect>
      ${shape}
    </svg>
  `;
}

function renderIconShape(shape) {
  switch (shape) {
    case "play":
      return `<path d="M21 16L37 26L21 36V16Z" fill="white" opacity="0.95"></path>`;
    case "music":
      return `<path d="M31 14V31.5C29.7 30.6 28 30 26.2 30C22.8 30 20 32.1 20 34.8C20 37.5 22.8 39.6 26.2 39.6C29.6 39.6 32.4 37.5 32.4 34.8V21.2L38 19.8V15.2L31 17.1V14Z" fill="white"></path>`;
    case "spark":
      return `<path d="M26 11L29.6 21L40 26L29.6 31L26 41L22.4 31L12 26L22.4 21L26 11Z" fill="white" opacity="0.94"></path>`;
    case "grid":
      return `<rect x="14" y="14" width="10" height="10" rx="3" fill="white"></rect><rect x="28" y="14" width="10" height="10" rx="3" fill="white" opacity="0.88"></rect><rect x="14" y="28" width="10" height="10" rx="3" fill="white" opacity="0.88"></rect><rect x="28" y="28" width="10" height="10" rx="3" fill="white"></rect>`;
    case "lens":
      return `<circle cx="26" cy="26" r="12" fill="none" stroke="white" stroke-width="4"></circle><circle cx="26" cy="26" r="4" fill="white"></circle>`;
    case "book":
      return `<path d="M15 17C15 15.3 16.3 14 18 14H34C35.7 14 37 15.3 37 17V37H19C16.8 37 15 35.2 15 33V17Z" fill="white" opacity="0.94"></path><path d="M20 18H32" stroke="#00000022" stroke-width="2"></path><path d="M20 23H32" stroke="#00000022" stroke-width="2"></path>`;
    case "chat":
      return `<path d="M14 17C14 14.8 15.8 13 18 13H34C36.2 13 38 14.8 38 17V29C38 31.2 36.2 33 34 33H24L18 39V33H18C15.8 33 14 31.2 14 29V17Z" fill="white"></path>`;
    case "ring":
      return `<circle cx="26" cy="26" r="12" fill="none" stroke="white" stroke-width="6"></circle><circle cx="26" cy="26" r="4" fill="white" opacity="0.9"></circle>`;
    case "diamond":
      return `<path d="M26 12L38 24L26 40L14 24L26 12Z" fill="white"></path>`;
    case "shield":
      return `<path d="M26 12L37 16V24C37 31 32.6 36.8 26 40C19.4 36.8 15 31 15 24V16L26 12Z" fill="white"></path>`;
    case "wave":
      return `<path d="M13 30C17 20 21 20 25 30C29 40 33 40 39 22" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"></path>`;
    case "plus":
    default:
      return `<path d="M23 15H29V23H37V29H29V37H23V29H15V23H23V15Z" fill="white"></path>`;
  }
}

function renderCart() {
  if (!state.cart.length) {
    elements.cartItems.innerHTML = `
      <div class="empty-state">
        <strong>Keranjang masih kosong</strong>
        <p>Pilih produk digital dari katalog untuk mulai checkout.</p>
      </div>
    `;
  } else {
    elements.cartItems.innerHTML = state.cart
      .map((item) => {
        const product = getProduct(item.productId);
        return `
          <div class="cart-item">
            <div class="cart-item-top">
              <div>
                <strong>${product.name}</strong>
                <p>${formatRupiah(product.price)} per item</p>
              </div>
              <strong>${formatRupiah(product.price * item.quantity)}</strong>
            </div>
            <div class="cart-controls">
              <button class="small-btn" onclick="changeQty('${item.productId}', -1)">-</button>
              <button class="small-btn">${item.quantity}</button>
              <button class="small-btn" onclick="changeQty('${item.productId}', 1)">+</button>
              <button class="small-btn remove-btn" onclick="removeFromCart('${item.productId}')">Hapus</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  elements.cartCountBadge.textContent = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  elements.cartTotalValue.textContent = formatRupiah(getCartTotal());
  renderCheckoutSummary();
}

function renderCheckoutSummary() {
  if (!state.cart.length) {
    elements.checkoutSummary.innerHTML = `
      <div class="empty-state">
        <strong>Belum ada item</strong>
        <p>Tambahkan produk ke keranjang untuk lanjut checkout.</p>
      </div>
    `;
    return;
  }

  elements.checkoutSummary.innerHTML = `
    <div class="checkout-summary-box">
      ${state.cart
        .map((item) => {
          const product = getProduct(item.productId);
          return `
            <div class="summary-line">
              <span>${product.name} x${item.quantity}</span>
              <strong>${formatRupiah(product.price * item.quantity)}</strong>
            </div>
          `;
        })
        .join("")}
      <div class="summary-total">
        <span>Total bayar</span>
        <strong>${formatRupiah(getCartTotal())}</strong>
      </div>
    </div>
  `;
}

function renderPaymentDestination() {
  const method = document.getElementById("paymentMethod")?.value || "QRIS";
  const detail = getAdminPaymentDetail(method);

  elements.paymentDestination.innerHTML = `
    <h4>Tujuan payment admin</h4>
    <p>Pembayaran pembeli diarahkan ke data penerimaan milik admin yang disimpan di web.</p>
    <code>${detail}</code>
  `;
}

function renderPaymentShowcase() {
  document.querySelectorAll("[data-payment-card]").forEach((card) => {
    card.classList.toggle("active", card.dataset.paymentCard === selectedPaymentCard);
  });

  elements.paymentInfoPanel.innerHTML = `
    <div class="payment-info-head">
      <div>
        <p class="eyebrow">Tujuan payment admin</p>
        <h3>${selectedPaymentCard}</h3>
      </div>
      <span class="tag">Klik metode lain untuk ganti</span>
    </div>
    <p>${getPaymentDescription(selectedPaymentCard)}</p>
    <code>${getAdminPaymentDetail(selectedPaymentCard)}</code>
  `;
}

function renderAdminAccess() {
  const isLoggedIn = state.adminSession;
  elements.adminLoginView.classList.toggle("hidden", isLoggedIn);
  elements.adminDashboardView.classList.toggle("hidden", !isLoggedIn);
  if (isLoggedIn) {
    renderAdminDashboard();
  }
}

function renderAdminDashboard() {
  elements.summaryProducts.textContent = state.products.length;
  elements.summaryStocks.textContent = totalStockCount();
  elements.summaryOrders.textContent = state.orders.length;
  elements.summaryBalance.textContent = formatRupiah(state.balance);
  document.getElementById("paymentOwner").value = state.paymentSettings.owner;
  document.getElementById("paymentQris").value = state.paymentSettings.qris;
  document.getElementById("paymentEwallet").value = state.paymentSettings.ewallet;
  document.getElementById("paymentVa").value = state.paymentSettings.va;
  document.getElementById("paymentBank").value = state.paymentSettings.bank;

  const inventoryEntries = state.products.map((product) => {
    const entries = state.inventory[product.id] || [];
    return `
      <div class="inventory-item">
        <div class="inventory-item-top">
          <div>
            <strong>${product.name}</strong>
            <p>${entries.length} stok tersedia</p>
          </div>
        </div>
        ${
          entries.length
            ? entries
                .slice(0, 5)
                .map(
                  (entry) => `
                    <code>${entry.username} | ${entry.secret} | ${entry.duration || entry.note || "-"}</code>
                  `
                )
                .join("")
            : `<p>Belum ada stok aktif untuk produk ini.</p>`
        }
      </div>
    `;
  });

  elements.inventoryList.innerHTML = inventoryEntries.join("");

  if (!state.orders.length) {
    elements.ordersTable.innerHTML = `
      <div class="empty-state">
        <strong>Belum ada pesanan</strong>
        <p>Order pembeli akan muncul di sini setelah checkout berhasil.</p>
      </div>
    `;
  } else {
    elements.ordersTable.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>ID Order</th>
            <th>Pembeli</th>
            <th>Produk</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${state.orders
            .slice()
            .reverse()
            .map(
              (order) => `
                <tr>
                  <td>${order.id}</td>
                  <td>${order.buyer.name}<br /><span>${order.buyer.phone}</span></td>
                  <td>${order.items.map((item) => `${item.name} x${item.quantity}`).join("<br />")}</td>
                  <td>${formatRupiah(order.total)}</td>
                  <td>${order.paymentMethod}</td>
                  <td><span class="status-pill paid">Paid</span></td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  if (!state.withdrawals.length) {
    elements.withdrawList.innerHTML = `
      <div class="empty-state">
        <strong>Belum ada penarikan</strong>
        <p>Penarikan saldo admin akan tercatat di sini.</p>
      </div>
    `;
  } else {
    elements.withdrawList.innerHTML = state.withdrawals
      .slice()
      .reverse()
      .map(
        (item) => `
          <div class="withdraw-item">
            <div class="withdraw-item-top">
              <div>
                <strong>${formatRupiah(item.amount)}</strong>
                <p>${item.method} • ${item.target}</p>
              </div>
              <span class="status-pill withdrawn">Diproses</span>
            </div>
            <p>${item.date}</p>
          </div>
        `
      )
      .join("");
  }
}

function handleAdminLogin(event) {
  event.preventDefault();
  const id = elements.adminId.value.trim();
  const password = elements.adminPassword.value.trim();

  if (id === "01" && password === "01") {
    state.adminSession = true;
    persist();
    renderAdminAccess();
    toast("Login admin berhasil.", "success");
    return;
  }

  toast("ID atau password admin salah.", "error");
}

function logoutAdmin() {
  state.adminSession = false;
  persist();
  renderAdminAccess();
  toast("Anda keluar dari dashboard admin.", "info");
}

function handleAddStock(event) {
  event.preventDefault();
  const productId = document.getElementById("stockProduct").value;
  const username = document.getElementById("stockUsername").value.trim();
  const secret = document.getElementById("stockSecret").value.trim();
  const duration = document.getElementById("stockDuration").value.trim();

  if (!state.inventory[productId]) state.inventory[productId] = [];
  state.inventory[productId].push({ username, secret, duration });

  event.target.reset();
  persist();
  renderAll();
  toast("Stok baru berhasil ditambahkan.", "success");
}

function handleAddProduct(event) {
  event.preventDefault();
  const name = document.getElementById("productName").value.trim();
  const category = document.getElementById("productCategory").value.trim();
  const price = Number(document.getElementById("productPrice").value);
  const description = document.getElementById("productDescription").value.trim();

  const newProduct = {
    id: `p${Date.now()}`,
    name,
    category,
    price,
    description,
    features: ["Produk baru", "Siap diisi stok", "Checkout otomatis"],
    icon: buildIconSeed(name, state.products.length),
  };

  state.products.push(newProduct);
  state.inventory[newProduct.id] = [];
  event.target.reset();
  persist();
  renderAll();
  toast("Produk baru berhasil dibuat.", "success");
}

function handlePaymentSettings(event) {
  event.preventDefault();
  state.paymentSettings = {
    owner: document.getElementById("paymentOwner").value.trim(),
    qris: document.getElementById("paymentQris").value.trim(),
    ewallet: document.getElementById("paymentEwallet").value.trim(),
    va: document.getElementById("paymentVa").value.trim(),
    bank: document.getElementById("paymentBank").value.trim(),
  };
  persist();
  renderPaymentDestination();
  renderPaymentShowcase();
  toast("Tujuan payment admin berhasil disimpan.", "success");
}

function handleWithdraw(event) {
  event.preventDefault();
  const amount = Number(document.getElementById("withdrawAmount").value);
  const method = document.getElementById("withdrawMethod").value;
  const target = document.getElementById("withdrawTarget").value.trim();

  if (amount > state.balance) {
    toast("Saldo tidak cukup untuk penarikan ini.", "error");
    return;
  }

  state.balance -= amount;
  state.withdrawals.push({
    amount,
    method,
    target,
    date: new Date().toLocaleString("id-ID"),
  });

  event.target.reset();
  persist();
  renderAll();
  toast("Penarikan berhasil dicatat.", "success");
}

function addToCart(productId) {
  const available = getStockCount(productId);
  const existing = state.cart.find((item) => item.productId === productId);
  const currentQty = existing ? existing.quantity : 0;

  if (currentQty >= available) {
    toast("Jumlah melebihi stok yang tersedia.", "error");
    return;
  }

  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ productId, quantity: 1 });
  }

  persist();
  renderCart();
  openCart();
  toast("Produk ditambahkan ke keranjang.", "success");
}

function changeQty(productId, delta) {
  const item = state.cart.find((entry) => entry.productId === productId);
  if (!item) return;

  const stock = getStockCount(productId);
  const nextQty = item.quantity + delta;

  if (nextQty <= 0) {
    removeFromCart(productId);
    return;
  }

  if (nextQty > stock) {
    toast("Stok tidak mencukupi.", "error");
    return;
  }

  item.quantity = nextQty;
  persist();
  renderCart();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.productId !== productId);
  persist();
  renderCart();
}

function openCart() {
  elements.cartDrawer.classList.add("open");
  elements.overlay.classList.remove("hidden");
}

function openCheckout() {
  if (!state.cart.length) {
    toast("Keranjang Anda masih kosong.", "error");
    return;
  }
  elements.checkoutModal.classList.remove("hidden");
  elements.overlay.classList.remove("hidden");
}

function closeAllPanels() {
  elements.cartDrawer.classList.remove("open");
  elements.checkoutModal.classList.add("hidden");
  elements.successModal.classList.add("hidden");
  elements.overlay.classList.add("hidden");
}

function handleCheckout(event) {
  event.preventDefault();

  if (!state.cart.length) {
    toast("Keranjang kosong.", "error");
    return;
  }

  for (const item of state.cart) {
    if (item.quantity > getStockCount(item.productId)) {
      toast("Salah satu produk tidak punya stok cukup.", "error");
      return;
    }
  }

  const buyer = {
    name: document.getElementById("buyerName").value.trim(),
    email: document.getElementById("buyerEmail").value.trim(),
    phone: document.getElementById("buyerPhone").value.trim(),
  };
  const paymentMethod = document.getElementById("paymentMethod").value;

  const delivered = [];
  const orderItems = state.cart.map((item) => {
    const product = getProduct(item.productId);
    const deliveredEntries = [];
    for (let i = 0; i < item.quantity; i += 1) {
      const assigned = state.inventory[item.productId].shift();
      deliveredEntries.push(assigned);
      delivered.push({ productName: product.name, ...assigned });
    }
    return {
      productId: item.productId,
      name: product.name,
      quantity: item.quantity,
      price: product.price,
      deliveredEntries,
    };
  });

  const total = getCartTotal();
  const order = {
    id: `ORD-${Date.now().toString().slice(-8)}`,
    buyer,
    paymentMethod,
    total,
    settlementTarget: getAdminPaymentDetail(paymentMethod),
    items: orderItems,
    date: new Date().toLocaleString("id-ID"),
  };

  state.orders.push(order);
  state.balance += total;
  state.cart = [];

  persist();
  renderAll();
  showSuccess(order, delivered);
  document.getElementById("checkoutForm").reset();
  toast("Pembayaran berhasil disimulasikan.", "success");
}

function showSuccess(order, delivered) {
  elements.checkoutModal.classList.add("hidden");
  elements.successModal.classList.remove("hidden");
  elements.overlay.classList.remove("hidden");

  elements.successContent.innerHTML = `
    <div class="success-block">
      <h4>Ringkasan order</h4>
      <div class="checkout-summary-row">
        <span>ID order</span>
        <strong>${order.id}</strong>
      </div>
      <div class="checkout-summary-row">
        <span>Total</span>
        <strong>${formatRupiah(order.total)}</strong>
      </div>
      <div class="checkout-summary-row">
        <span>Metode</span>
        <strong>${order.paymentMethod}</strong>
      </div>
      <div class="checkout-summary-row">
        <span>Status</span>
        <strong>Lunas</strong>
      </div>
      <div class="checkout-summary-row">
        <span>Masuk ke admin</span>
        <strong>${order.settlementTarget}</strong>
      </div>
    </div>

    <div class="success-block">
      <h4>Data akses yang dikirim ke pembeli</h4>
      ${delivered
        .map(
          (item) => `
            <p><strong>${item.productName}</strong></p>
            <code>${item.username} | ${item.secret} | ${item.duration || item.note || "-"}</code>
          `
        )
        .join("")}
    </div>

    <div class="success-block">
      <h4>Catatan</h4>
      <p>Pada demo ini, pembayaran sukses otomatis menambah saldo admin di sistem dan stok yang dimasukkan admin langsung tersimpan permanen di database browser web.</p>
    </div>
  `;
}

function getProduct(productId) {
  return state.products.find((product) => product.id === productId);
}

function getStockCount(productId) {
  return (state.inventory[productId] || []).length;
}

function getAdminPaymentDetail(method) {
  const settings = state.paymentSettings;
  switch (method) {
    case "Transfer Bank":
      return settings.bank;
    case "Virtual Account":
      return `${settings.va} a/n ${settings.owner}`;
    case "E-Wallet":
      return `${settings.ewallet} a/n ${settings.owner}`;
    case "QRIS":
    default:
      return `${settings.qris} a/n ${settings.owner}`;
  }
}

function getPaymentDescription(method) {
  switch (method) {
    case "Transfer Bank":
      return "Setelah tombol ini ditekan, pembeli akan melihat rekening SeaBank admin untuk transfer manual.";
    case "Virtual Account":
      return "Metode ini menampilkan nomor virtual account admin yang bisa langsung dipakai saat checkout.";
    case "E-Wallet":
      return "Metode ini menampilkan nomor payment admin untuk DANA, OVO, GoPay, atau dompet digital lain.";
    case "QRIS":
    default:
      return "Metode ini menampilkan nomor QRIS admin untuk pembayaran cepat.";
  }
}

function getCartTotal() {
  return state.cart.reduce((sum, item) => {
    const product = getProduct(item.productId);
    return sum + product.price * item.quantity;
  }, 0);
}

function totalStockCount() {
  return Object.values(state.inventory).reduce((sum, entries) => sum + entries.length, 0);
}

function formatRupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(number || 0);
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Penyimpanan lokal tidak tersedia.", error);
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneData(defaultState);
    const parsed = JSON.parse(raw);
    const mergedPaymentSettings = {
      ...cloneData(defaultState.paymentSettings),
      ...(parsed.paymentSettings || {}),
    };
    if (parsed.catalogVersion !== CATALOG_VERSION) {
      return {
        ...cloneData(defaultState),
        adminSession: parsed.adminSession ?? false,
        balance: parsed.balance ?? 0,
        paymentSettings: mergedPaymentSettings,
        orders: parsed.orders ?? [],
        withdrawals: parsed.withdrawals ?? [],
        cart: [],
      };
    }
    return {
      ...cloneData(defaultState),
      ...parsed,
      paymentSettings: mergedPaymentSettings,
    };
  } catch (error) {
    return cloneData(defaultState);
  }
}

function resetDemoData() {
  const isConfirmed =
    typeof window.confirm === "function"
      ? window.confirm("Reset semua data demo ke kondisi awal?")
      : true;
  if (!isConfirmed) return;
  state = cloneData(defaultState);
  state.adminSession = true;
  persist();
  renderAll();
  toast("Data demo berhasil direset.", "info");
}

function toast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  const item = document.createElement("div");
  item.className = `toast ${type}`;
  item.textContent = message;
  container.appendChild(item);
  setTimeout(() => item.remove(), 2600);
}

window.addToCart = addToCart;
window.changeQty = changeQty;
window.removeFromCart = removeFromCart;
