document.addEventListener('DOMContentLoaded', async () => {
  const orderSummary = document.getElementById('order-summary');
  const orderTotal = document.getElementById('order-total');
  const shippingForm = document.getElementById('shipping-form');

  await waitForFirebaseAuth();

  window.onAuthStateChanged(window.firebaseAuth, (user) => {
    updateAuthUI(user);
    if (!user) {
      alert('Vui lòng đăng nhập để hoàn tất đơn hàng.');
      window.location.href = './login.html';
    }
  });

  function getCart() {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  }

  function clearCart() {
    localStorage.setItem('cart', JSON.stringify([]));
    const countElement = document.getElementById('cart-count');
    if (countElement) countElement.textContent = '0';
  }

  function formatPrice(value) {
    return value.toLocaleString('vi-VN') + ' VND';
  }

  function renderSummary() {
    const cart = getCart();
    if (!cart.length) {
      orderSummary.innerHTML = '<p>Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.</p>';
      orderTotal.textContent = '0 VND';
      return;
    }

    let total = 0;
    orderSummary.innerHTML = cart.map(item => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      return `
        <div class="order-item mb-3">
          <div class="d-flex justify-content-between">
            <div>${item.name} x ${item.quantity}</div>
            <div>${formatPrice(itemTotal)}</div>
          </div>
        </div>
      `;
    }).join('');
    orderTotal.textContent = formatPrice(total);
  }

  shippingForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fullName = document.getElementById('fullName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();
    const note = document.getElementById('note').value.trim();

    if (!fullName || !phone || !address || !city) {
      alert('Vui lòng điền đầy đủ thông tin giao hàng.');
      return;
    }

    const cart = getCart();
    if (!cart.length) {
      alert('Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.');
      window.location.href = './giohang.html';
      return;
    }

    const user = window.firebaseAuth.currentUser;
    if (!user) {
      alert('Vui lòng đăng nhập để hoàn tất đơn hàng.');
      window.location.href = './login.html';
      return;
    }

    const shippingAddress = {
      fullName,
      phone,
      address,
      city,
      note,
      createdAt: new Date().toISOString()
    };

    try {
      await saveOrderToFirestore(user.uid, user.email, cart, shippingAddress);
      clearCart();
      alert('Đơn hàng của bạn đã được xác nhận và lưu vào hệ thống! Cảm ơn bạn đã mua sắm.');
      window.location.href = './index.html';
    } catch (error) {
      console.error('Lỗi lưu đơn hàng:', error);
      alert('Có lỗi xảy ra khi lưu đơn hàng. Vui lòng thử lại.');
    }
  });

  renderSummary();
});

async function saveOrderToFirestore(uid, email, cart, shippingAddress) {
  if (!window.db || !window.addDoc || !window.collection) {
    throw new Error('Firestore chưa được khởi tạo đúng cách.');
  }

  const order = {
    userId: uid,
    userEmail: email || null,
    status: 'pending',
    createdAt: new Date().toISOString(),
    items: cart.map(item => ({
      productId: item.id,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      total: item.price * item.quantity
    })),
    totalAmount: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    shippingAddress,
  };

  await window.addDoc(window.collection(window.db, 'orders'), order);
}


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

function updateAuthUI(user) {
  const loginLink = document.getElementById('login-link');
  const userInfo = document.getElementById('user-info');
  const adminLink = document.getElementById('admin-link');
  const profileLink = document.getElementById('profile-link');
  const userEmail = document.getElementById('user-email');

  if (user) {
    loginLink.style.display = 'none';
    userInfo.style.display = 'flex';
    userEmail.textContent = user.email;
    profileLink.style.display = 'block';
    checkAdmin(user.uid).then(isAdmin => {
      adminLink.style.display = isAdmin ? 'block' : 'none';
    }).catch(() => {
      adminLink.style.display = 'none';
    });
  } else {
    loginLink.style.display = 'block';
    userInfo.style.display = 'none';
    adminLink.style.display = 'none';
    profileLink.style.display = 'none';
  }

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
}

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
