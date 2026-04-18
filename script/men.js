// Men page functionality
document.addEventListener('DOMContentLoaded', async function() {
    const productsContainer = document.getElementById('men-products');
    const cartCountElement = document.getElementById('cart-count');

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

    // Load men products from Firestore
    async function loadMenProducts() {
        productsContainer.innerHTML = '';

        if (!window.db || !window.collection || !window.query || !window.where || !window.getDocs) {
            productsContainer.innerHTML = '<p class="text-danger">Firebase chưa kết nối. Vui lòng thử lại.</p>';
            return;
        }

        try {
            const menQuery = window.query(
                window.collection(window.db, 'products'),
                window.where('category', '==', 'men')
            );
            const querySnapshot = await window.getDocs(menQuery);

            if (querySnapshot.empty) {
                productsContainer.innerHTML = '<p class="empty">Chưa có sản phẩm nam trong admin.</p>';
                return;
            }

            querySnapshot.forEach(doc => {
                const product = { id: doc.id, ...doc.data() };
                renderProductCard(product);
            });
        } catch (error) {
            console.error('Error loading men products from Firestore:', error);
            productsContainer.innerHTML = '<p class="text-danger">Không tải được sản phẩm từ admin. Vui lòng kiểm tra console.</p>';
        }
    }

    function renderProductCard(product) {
        const productCard = document.createElement('div');
        productCard.className = 'col-md-3 col-sm-6 mb-4';
        productCard.innerHTML = `
            <div class="product-card">
                <div class="product-image">
                    ${product.imageUrl ? `<img src="${product.imageUrl}" alt="${product.name}" style="width:100%;height:180px;object-fit:cover;border-radius:8px;"/>` : `<i class="${product.icon || 'fas fa-tshirt'}" style="font-size:32px;"></i>`}
                </div>
                <div class="product-info">
                    <h5 class="product-title">${product.name}</h5>
                    <p class="text-muted small">${product.description || ''}</p>
                    <div class="product-price">${Number(product.price || 0).toLocaleString('vi-VN')} VND</div>
                    <button class="btn btn-add-to-cart" onclick="addToCart('${product.id}', '${product.name.replace(/'/g, "\\'")}', ${Number(product.price || 0)}, ${Number(product.stock || 0)})">
                        <i class="fas fa-cart-plus"></i> Thêm vào giỏ
                    </button>
                </div>
            </div>
        `;
        productsContainer.appendChild(productCard);
    }

    // Add to cart function
    window.addToCart = function(id, name, price, stock) {
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
            if (existingItem.quantity >= existingItem.stock) {
                alert('Không thể thêm sản phẩm này. Đã đạt số lượng tối đa trong kho.');
                return;
            }
            existingItem.quantity += 1;
        } else {
            if (stock <= 0) {
                alert('Sản phẩm này hiện không có sẵn trong kho.');
                return;
            }
            cart.push({
                id: id,
                name: name,
                price: price,
                stock: stock,
                quantity: 1
            });
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        showNotification(`${name} đã được thêm vào giỏ hàng!`);
    };

    // Update cart count
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
        }
    }

    // Show notification
    function showNotification(message) {
        // Simple alert for now, can be replaced with toast notification
        alert(message);
    }

    // Update authentication UI
    function updateAuthUI(user) {
        const loginLink = document.getElementById('login-link');
        const userInfo = document.getElementById('user-info');
        const adminLink = document.getElementById('admin-link');
        const profileLink = document.getElementById('profile-link');
        const userEmail = document.getElementById('user-email');

        if (user) {
            if (loginLink) loginLink.style.display = 'none';
            if (userInfo) userInfo.style.display = 'block';
            if (userEmail) userEmail.textContent = user.email;

            // Check if user is admin
            if (user.email === 'admin@fashionstore.com') {
                if (adminLink) adminLink.style.display = 'block';
            }
            if (profileLink) profileLink.style.display = 'block';
        } else {
            if (loginLink) loginLink.style.display = 'block';
            if (userInfo) userInfo.style.display = 'none';
            if (adminLink) adminLink.style.display = 'none';
            if (profileLink) profileLink.style.display = 'none';
        }
    }

    // Wait for Firebase Auth to be ready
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

    // Initialize
    await loadMenProducts();
    updateCartCount();
});