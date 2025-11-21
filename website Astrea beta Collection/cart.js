/* ======================================================
   CART.JS PREMIUM — ASTREA BETTA COLLECTION - COMPLETE FIX
   ====================================================== */

console.log("Cart.js loaded!");

/* ---------------------------------------------
   GLOBAL STATE
--------------------------------------------- */
let cart = JSON.parse(localStorage.getItem("cart_v2")) || [];

const TAX_PERCENT = 2;

/* ---------------------------------------------
   INITIALIZATION
--------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  updateCartUI();
  setupEventListeners();
});

/* ---------------------------------------------
   FORMAT RUPIAH
--------------------------------------------- */
function rupiah(num) {
  return "Rp " + num.toLocaleString("id-ID");
}

/* ---------------------------------------------
   SAVE CART
--------------------------------------------- */
function saveCart() {
  localStorage.setItem("cart_v2", JSON.stringify(cart));
  updateCartBadge();
  updateCartUI();
}

/* ---------------------------------------------
   UPDATE BADGE
--------------------------------------------- */
function updateCartBadge() {
  const count = cart.reduce((a, b) => a + b.qty, 0);
  const badge = document.getElementById("cartCount") || document.getElementById("cartBadge");
  if (badge) badge.textContent = count;
}

/* ======================================================
   ADD TO CART
====================================================== */
function addToCart(item, imgElement) {
  const existing = cart.find(cartItem => 
    cartItem.id === item.id && cartItem.variant === item.variant
  );

  if (existing) {
    existing.qty += item.qty;
  } else {
    cart.push({
      id: item.id,
      name: item.name,
      type: item.variant,
      price: item.price,
      qty: item.qty,
      image: item.image,
      stock: item.stock
    });
  }

  saveCart();
  showToast(`${item.name} (${item.variant}) ditambahkan`);
  
  if (imgElement) {
    flyToCart(imgElement);
  }
}

/* ---------------------------------------------
   FLY ANIMATION
--------------------------------------------- */
function flyToCart(imgElement) {
  const flyImg = document.createElement("img");
  flyImg.src = imgElement.src;
  flyImg.style.cssText = `
    position: fixed;
    width: 50px;
    height: 50px;
    border-radius: 8px;
    object-fit: cover;
    z-index: 10000;
    pointer-events: none;
    transition: all 1s ease-in-out;
  `;
  
  const rect = imgElement.getBoundingClientRect();
  flyImg.style.left = rect.left + 'px';
  flyImg.style.top = rect.top + 'px';
  
  document.getElementById("flyImgContainer").appendChild(flyImg);
  
  setTimeout(() => {
    flyImg.style.left = '90%';
    flyImg.style.top = '20px';
    flyImg.style.width = '20px';
    flyImg.style.height = '20px';
    flyImg.style.opacity = '0.5';
  }, 10);
  
  setTimeout(() => {
    flyImg.remove();
  }, 1000);
}

/* ---------------------------------------------
   SHOW TOAST
--------------------------------------------- */
function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");

  setTimeout(() => toast.classList.remove("show"), 2000);
}

/* ======================================================
   CART PAGE RENDERING
====================================================== */
function updateCartUI() {
  const list = document.getElementById("cartItems");
  const empty = document.getElementById("emptyCart");
  const summary = document.getElementById("cartSummary");

  if (!list) return;

  list.innerHTML = "";

  if (cart.length === 0) {
    empty.style.display = "block";
    summary.style.display = "none";
    return;
  }

  empty.style.display = "none";
  summary.style.display = "block";

  let subtotal = 0;

  cart.forEach((item, index) => {
    subtotal += item.price * item.qty;

    const row = document.createElement("div");
    row.className = "cart-item";

    row.innerHTML = `
      <img src="${item.image}" alt="${item.name}" onerror="this.src='img/placeholder.jpg'">

      <div class="cart-info">
        <h4>${item.name}</h4>
        <small>${item.type}</small>

        <div class="qty-box">
          <button class="qty-btn" data-index="${index}" data-action="decrease">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-index="${index}" data-action="increase">+</button>
        </div>
      </div>

      <div class="cart-right">
        <strong>${rupiah(item.price * item.qty)}</strong>
        <button class="btn btn-danger btn-sm remove-btn" data-index="${index}" style="margin-top: 8px; width: 100%;">Hapus</button>
      </div>
    `;

    list.appendChild(row);
  });

  // Perhitungan pajak & ongkir
  const tax = Math.round(subtotal * (TAX_PERCENT / 100));
  let shipping = 0;
  if (subtotal < 50000) shipping = 10000;
  else if (subtotal < 150000) shipping = 5000;
  else shipping = 0;
  const total = subtotal + tax + shipping;

  if (document.getElementById("subtotalTxt")) {
    document.getElementById("subtotalTxt").textContent = rupiah(subtotal);
    document.getElementById("taxTxt").textContent = rupiah(tax);
    document.getElementById("shipTxt").textContent = rupiah(shipping);
    document.getElementById("totalTxt").textContent = rupiah(total);
  }
}

/* ---------------------------------------------
   EVENT LISTENERS SETUP - FIXED
--------------------------------------------- */
function setupEventListeners() {
  // Event delegation untuk tombol quantity dan hapus
  document.addEventListener('click', function(e) {
    // Tombol + dan -
    if (e.target.classList.contains('qty-btn')) {
      const index = parseInt(e.target.getAttribute('data-index'));
      const action = e.target.getAttribute('data-action');
      
      if (action === 'increase') {
        changeQty(index, 1);
      } else if (action === 'decrease') {
        changeQty(index, -1);
      }
    }
    
    // Tombol hapus
    if (e.target.classList.contains('remove-btn')) {
      const index = parseInt(e.target.getAttribute('data-index'));
      removeItem(index);
    }
  });

  // Clear all button
  const clearBtn = document.getElementById("clearBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (confirm("Hapus semua isi keranjang?")) {
        cart = [];
        saveCart();
        showToast("Keranjang dikosongkan");
      }
    });
  }

  // Backup & Restore
  const backupBtn = document.getElementById("backupBtn");
  const restoreBtn = document.getElementById("restoreBtn");

  if (backupBtn) {
    backupBtn.addEventListener("click", () => {
      localStorage.setItem("cart_backup", JSON.stringify(cart));
      showToast("✅ Backup keranjang disimpan");
    });
  }

  if (restoreBtn) {
    restoreBtn.addEventListener("click", () => {
      const backupData = localStorage.getItem("cart_backup");
      
      if (!backupData) {
        showToast("❌ Tidak ada data backup yang tersimpan");
        return;
      }

      try {
        const data = JSON.parse(backupData);
        
        if (!Array.isArray(data) || data.length === 0) {
          showToast("❌ Data backup kosong");
          return;
        }

        if (confirm("Restore backup? Data keranjang saat ini akan diganti.")) {
          cart = data;
          saveCart();
          showToast("✅ Backup berhasil dipulihkan");
        }
      } catch (error) {
        console.error("Error restoring backup:", error);
        showToast("❌ Error: Data backup corrupt");
      }
    });
  }

  // Checkout
  const checkoutBtn = document.getElementById("checkoutBtn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", checkout);
  }
}

/* ---------------------------------------------
   QTY CHANGE - FIXED
--------------------------------------------- */
function changeQty(i, delta) {
  if (i >= 0 && i < cart.length) {
    const newQty = cart[i].qty + delta;
    
    // Validasi stok maksimum (jika ada data stok)
    if (cart[i].stock && newQty > cart[i].stock) {
      showToast(`Stok tidak mencukupi. Stok tersisa: ${cart[i].stock}`);
      return;
    }
    
    cart[i].qty = newQty;

    if (cart[i].qty <= 0) {
      if (confirm("Hapus item dari keranjang?")) {
        cart.splice(i, 1);
        showToast("Item dihapus");
      } else {
        cart[i].qty = 1; // Kembalikan ke 1 jika cancel
      }
    }

    saveCart();
  }
}

/* ---------------------------------------------
   REMOVE ITEM
--------------------------------------------- */
function removeItem(i) {
  if (i >= 0 && i < cart.length) {
    if (confirm("Hapus item ini dari keranjang?")) {
      cart.splice(i, 1);
      saveCart();
      showToast("Item dihapus");
    }
  }
}

/* ---------------------------------------------
   CHECKOUT FUNCTION
--------------------------------------------- */
function checkout() {
  if (cart.length === 0) {
    showToast("Keranjang kosong!");
    return;
  }

  let subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  let tax = Math.round(subtotal * (TAX_PERCENT / 100));
  let shipping = subtotal < 50000 ? 10000 : subtotal < 150000 ? 5000 : 0;
  let total = subtotal + tax + shipping;

  let msg = "Halo, saya ingin order:%0A%0A";

  cart.forEach(item => {
    msg += `• ${item.name} (${item.type}) x${item.qty} = ${rupiah(item.price * item.qty)}%0A`;
  });

  msg += `%0ASubtotal: ${rupiah(subtotal)}`;
  msg += `%0APajak (2%): ${rupiah(tax)}`;
  msg += `%0AOngkir: ${rupiah(shipping)}`;
  msg += `%0ATotal: ${rupiah(total)}%0A%0A`;

  msg += "Nama:%0AAlamat:%0ANo HP:%0A";

  const waNumber = "6289653250333";
  window.open(`https://wa.me/${waNumber}?text=${msg}`, "_blank");
}