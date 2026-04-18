document.addEventListener('DOMContentLoaded', async () => {
  const cartContainer = document.getElementById('cart-container');
  const cartTotalElement = document.getElementById('cart-total');
  const checkoutButton = document.getElementById('checkout-button');

  // Wait for Firebase to initialize
  await waitForFirebaseAuth();

  // Authentication state management
  window.onAuthStateChanged(window.firebaseAuth, (user) => {
    updateAuthUI(user);
  });

  // Logout functionality
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    try {
      await window.signOut(window.firebaseAuth);
      alert('Đăng xuất thành công!');
      window.location.reload();
    } catch (error) {
      console.error('Logout error:', error);
      alert('Có lỗi xảy ra khi đăng xuất.');
    }
  });

  function getCart() {
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    // Migrate old cart items without stock
    cart = cart.map(item => ({
      ...item,
      stock: item.stock || 999 // Default high stock for old items
    }));
    return cart;
  }

  function saveCart(cart) {
    // Ensure all items have stock
    cart = cart.map(item => ({
      ...item,
      stock: item.stock || 999
    }));
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
  }

  function updateCartCount() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
      cartCountElement.textContent = totalItems;
    }
  }

  function formatPrice(value) {
    return value.toLocaleString('vi-VN') + ' VND';
  }

  function renderCart() {
    const cart = getCart();

    if (!cart.length) {
      cartContainer.innerHTML = `
        <div class="empty-cart">
          <h2>Giỏ hàng của bạn đang trống</h2>
          <p>Hãy thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm.</p>
          <a href="./index.html" class="btn btn-primary">Tiếp tục mua sắm</a>
        </div>
      `;
      cartTotalElement.textContent = '0 VND';
      checkoutButton.disabled = true;
      return;
    }

    let totalPrice = 0;
    const rows = cart.map(item => {
      const itemTotal = item.price * item.quantity;
      totalPrice += itemTotal;
      const iconClass = item.icon || 'fas fa-box';
      return `
        <tr>
          <td class="cart-product">
            <div class="cart-product-icon"><i class="${iconClass}"></i></div>
            <div>
              <div class="cart-product-name">${item.name}</div>
              <div class="text-muted">Giá: ${formatPrice(item.price)}</div>
            </div>
          </td>
          <td>${formatPrice(item.price)}</td>
          <td>
            <div class="quantity-control">
              <button class="btn-quantity" onclick="changeQuantity('${item.id}', -1)">-</button>
              <span>${item.quantity}</span>
              <button class="btn-quantity" onclick="changeQuantity('${item.id}', 1)">+</button>
            </div>
          </td>
          <td>${formatPrice(itemTotal)}</td>
          <td>
            <button class="btn btn-danger btn-sm" onclick="removeFromCart(${item.id})">
              Xóa
            </button>
          </td>
        </tr>
      `;
    }).join('');

    cartContainer.innerHTML = `
      <div class="cart-table-wrapper">
        <table class="cart-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Giá</th>
              <th>Số lượng</th>
              <th>Tổng</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;

    cartTotalElement.textContent = formatPrice(totalPrice);
    checkoutButton.disabled = false;
  }

  window.changeQuantity = function(productId, delta) {
    const cart = getCart();
    const item = cart.find(i => String(i.id) === String(productId));
    if (!item) return;

    const newQuantity = item.quantity + delta;
    if (newQuantity > item.stock) {
      alert('Không thể tăng số lượng. Đã đạt giới hạn kho.');
      return;
    }
    if (newQuantity < 1) {
      const index = cart.findIndex(i => String(i.id) === String(productId));
      cart.splice(index, 1);
    } else {
      item.quantity = newQuantity;
    }
    saveCart(cart);
    renderCart();
  };

  window.removeFromCart = function(productId) {
    const cart = getCart().filter(item => String(item.id) !== String(productId));
    saveCart(cart);
    renderCart();
  };

  window.clearCart = function() {
    saveCart([]);
    renderCart();
  };

  document.getElementById('clear-cart-button').addEventListener('click', () => {
    if (confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng không?')) {
      window.clearCart();
    }
  });

  document.getElementById('checkout-button').addEventListener('click', () => {
    const user = window.firebaseAuth.currentUser;
    if (!user) {
      alert('Vui lòng đăng nhập để thanh toán!');
      window.location.href = './login.html';
      return;
    }
    window.location.href = './diachi.html';
  });

  renderCart();
  updateCartCount();
});

// Helper function to wait for Firebase Auth to initialize
function waitForFirebaseAuth() {
  return new Promise((resolve) => {
    if (window.firebaseAuth) {
      resolve();
    } else {
      const checkAuth = setInterval(() => {
        if (window.firebaseAuth) {
          clearInterval(checkAuth);
          resolve();
        }
      }, 100);
    }
  });
}

// Update authentication UI
function updateAuthUI(user) {
  const loginLink = document.getElementById('login-link');
  const userInfo = document.getElementById('user-info');
  const adminLink = document.getElementById('admin-link');
  const userEmail = document.getElementById('user-email');

  if (user) {
    // User is signed in
    loginLink.style.display = 'none';
    userInfo.style.display = 'flex';
    userInfo.style.alignItems = 'center';
    userEmail.textContent = user.email;

    // Show profile link for logged-in users
    document.getElementById('profile-link').style.display = 'block';

    // Check if user is admin from Firestore user profile
    checkAdmin(user.uid).then(isAdmin => {
      adminLink.style.display = isAdmin ? 'block' : 'none';
    }).catch(error => {
      console.error('Lỗi kiểm tra admin:', error);
      adminLink.style.display = 'none';
    });
  } else {
    // User is signed out
    loginLink.style.display = 'block';
    userInfo.style.display = 'none';
    adminLink.style.display = 'none';
    document.getElementById('profile-link').style.display = 'none';
  }
}

// Check admin flag in Firestore
async function checkAdmin(uid) {
  try {
    if (!window.db || !window.firestoreDoc || !window.firestoreGetDoc) return false;
    const userDoc = window.firestoreDoc(window.db, 'users', uid);
    const userSnapshot = await window.firestoreGetDoc(userDoc);
    if (!userSnapshot.exists()) return false;
    const data = userSnapshot.data();
    return data.isAdmin === true;
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
}
